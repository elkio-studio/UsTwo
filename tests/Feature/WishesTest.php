<?php

namespace Tests\Feature;

use App\Models\Space;
use App\Models\User;
use App\Models\Wish;
use App\Models\WishList;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class WishesTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;
    private Space $space;
    private string $base;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->owner = $this->account('owner');
        $this->space = Space::create(['name' => 'Casa', 'owner_id' => $this->owner->id]);
        $this->space->members()->attach($this->owner);
        $this->base = '/espacios/'.$this->space->id.'/deseos';
    }

    public function test_members_can_change_wish_status_reversibly_without_changing_other_fields(): void
    {
        $list = $this->space->wishLists()->create(['name' => 'Regalos']);
        $otherList = $this->space->wishLists()->create(['name' => 'Otra']);
        $wish = $list->wishes()->make(['title' => 'Libro', 'url' => 'https://example.test/libro']);
        $wish->author_id = $this->owner->id;
        $wish->status = 'pending';
        $wish->save();
        $member = $this->account('member');
        $this->space->members()->attach($member);
        $this->actingAs($member);

        foreach (['purchased', 'purchased', 'pending'] as $status) {
            $this->patch($this->base.'/'.$wish->id.'/estado', [
                'status' => $status, 'title' => 'No modificar', 'author_id' => $member->id, 'list_id' => $otherList->id,
            ])->assertRedirect($this->base.'?list='.$list->id)
                ->assertInertiaFlash('actionResult.action', 'updated')
                ->assertInertiaFlash('actionResult.scope.type', 'wish');
            $this->assertDatabaseHas('wishes', [
                'id' => $wish->id, 'status' => $status, 'title' => 'Libro',
                'author_id' => $this->owner->id, 'wish_list_id' => $list->id,
            ]);
            $this->get($this->base.'?list='.$list->id)->assertInertia(fn (Assert $page) => $page
                ->where('selectedListId', $list->id)->where('lists.0.wishes.0.status', $status));
        }
    }

    public function test_wish_status_rejects_invalid_values_foreign_wishes_and_revoked_membership(): void
    {
        $list = $this->space->wishLists()->create(['name' => 'Regalos']);
        $wish = $list->wishes()->make(['title' => 'Libro', 'url' => 'https://example.test/libro']);
        $wish->author_id = $this->owner->id;
        $wish->status = 'pending';
        $wish->save();
        $url = $this->base.'/'.$wish->id.'/estado';

        $this->patchJson($url, ['status' => 'purchased'])->assertUnauthorized();
        $this->actingAs($this->owner);
        foreach (['bought', '', null, [], 'invalid'] as $status) {
            $this->patchJson($url, ['status' => $status])->assertUnprocessable()->assertJsonValidationErrors('status');
            $this->assertSame('pending', $wish->fresh()->status);
        }
        $this->patchJson($url, [])->assertUnprocessable()->assertJsonValidationErrors('status');

        $foreign = Space::create(['name' => 'Otra casa', 'owner_id' => $this->owner->id]);
        $foreign->members()->attach($this->owner);
        $this->patchJson('/espacios/'.$foreign->id.'/deseos/'.$wish->id.'/estado', ['status' => 'purchased'])
            ->assertNotFound();
        $this->assertSame('pending', $wish->fresh()->status);
        $this->space->members()->detach($this->owner);
        $this->patchJson($url, ['status' => 'purchased'])->assertNotFound();
        $this->assertSame('pending', $wish->fresh()->status);
    }

    public function test_failed_wish_status_write_keeps_previous_state_and_does_not_report_success(): void
    {
        $list = $this->space->wishLists()->create(['name' => 'Regalos']);
        $wish = $list->wishes()->make(['title' => 'Libro', 'url' => 'https://example.test/libro']);
        $wish->author_id = $this->owner->id;
        $wish->status = 'pending';
        $wish->save();
        Wish::updating(function () {
            throw new QueryException('test', 'update wishes', [], new \RuntimeException('Fallo simulado'));
        });
        $this->actingAs($this->owner)->patch($this->base.'/'.$wish->id.'/estado', ['status' => 'purchased'])
            ->assertSessionHasErrors('save')->assertInertiaFlashMissing('actionResult');
        $this->assertSame('pending', $wish->fresh()->status);
    }

    public function test_manual_creation_lists_authorship_and_reload_never_use_the_network(): void
    {
        Http::preventStrayRequests();
        $this->actingAs($this->owner)->get($this->base.'/nuevo')->assertInertia(fn (Assert $page) => $page
            ->component('Wishes/Create')->has('lists', 0));
        $this->assertDatabaseCount('wish_lists', 0);
        $id = $this->postJson($this->base.'/listas', ['name' => 'Cumpleaños'])->assertCreated()->json('id');
        $this->assertDatabaseCount('wishes', 0);
        $this->post($this->base, ['list_id' => $id, 'url' => 'https://example.com/item', 'title' => 'Mi deseo',
            'author_id' => 999, 'space_id' => 999, 'status' => 'bought',
        ])->assertRedirect($this->base.'?list='.$id);
        $this->assertDatabaseHas('wishes', ['wish_list_id' => $id, 'author_id' => $this->owner->id,
            'status' => 'pending', 'price_minor' => null, 'currency' => null]);
        $this->get($this->base.'?list='.$id)->assertInertia(fn (Assert $page) => $page
            ->component('Wishes/Wishes')->where('selectedListId', $id)->has('lists', 1)
            ->where('lists.0.wishes.0.title', 'Mi deseo')->where('lists.0.wishes.0.author', 'owner')
            ->where('lists.0.wishes.0.price', null));
        $this->post($this->base, ['list_id' => $id, 'url' => 'https://example.com/item', 'title' => 'Cero', 'price' => '0', 'currency' => 'EUR'])->assertRedirect();
        $this->post($this->base, ['list_id' => $id, 'url' => 'https://example.com/item', 'title' => 'Precio', 'price' => '19,99'])->assertRedirect();
        $this->get($this->base)->assertInertia(fn (Assert $page) => $page
            ->where('lists.0.wishes.0.price', '19.99')->where('lists.0.wishes.1.price', '0.00'));
        $this->assertDatabaseHas('wishes', ['title' => 'Precio', 'price_minor' => 1999, 'currency' => 'EUR']);
    }

    public function test_validation_preserves_input_and_rejects_other_lists_and_currency_errors(): void
    {
        $other = Space::create(['name' => 'Otra', 'owner_id' => $this->owner->id]);
        $list = $other->wishLists()->create(['name' => 'Privada']);
        $this->actingAs($this->owner)->from($this->base.'/nuevo')->post($this->base, [
            'list_id' => $list->id, 'url' => 'https://example.com/item', 'title' => 'Conservar',
        ])->assertSessionHasErrors('list_id')->assertSessionHasInput('title', 'Conservar');
        $own = $this->space->wishLists()->create(['name' => 'Mía']);
        foreach (['javascript:alert(1)', 'data:text/html,mal', '//example.com', 'https://user:pass@example.com', 'https://127.1', 'https://0x7f000001', 'https://example.com\\@localhost'] as $url) {
            $this->post($this->base, ['list_id' => $own->id, 'url' => $url, 'title' => 'Conservar'])->assertSessionHasErrors('url');
        }
        $valid = ['list_id' => $own->id, 'url' => 'https://example.com', 'title' => 'Conservar'];
        foreach ([['price' => '-1', 'currency' => 'EUR'], ['price' => '1.234', 'currency' => 'EUR'],
            ['price' => '100000000', 'currency' => 'EUR'], ['price' => '1e3', 'currency' => 'EUR'],
            ['price' => '2', 'currency' => 'USD'], ['currency' => 'EUR'], ['price' => '2', 'currency' => 'GBP']] as $invalid) {
            $this->post($this->base, $valid + $invalid)->assertSessionHasErrors();
        }
        $this->post($this->base, $valid + ['price' => '99999999.99'])->assertRedirect();
        $this->assertDatabaseCount('wishes', 1);
        $this->get($this->base.'?list='.$list->id)->assertNotFound();
    }

    public function test_all_routes_require_membership_and_manual_creation_works_without_network(): void
    {
        Http::preventStrayRequests();
        $list = $this->space->wishLists()->create(['name' => 'Mía']);
        foreach (['', '/nuevo'] as $suffix) $this->get($this->base.$suffix)->assertRedirect('/acceso');
        $outsider = $this->account('outsider');
        $this->actingAs($outsider);
        $this->get($this->base)->assertNotFound();
        $this->get($this->base.'/nuevo')->assertNotFound();
        foreach (['', '/listas'] as $suffix) $this->postJson($this->base.$suffix, ['url' => 'https://example.com'])->assertNotFound();
        $this->actingAs($this->owner);
        $this->post($this->base, ['list_id' => $list->id, 'url' => 'https://example.com', 'title' => 'Manual'])->assertRedirect();
        $this->space->members()->detach($this->owner);
        $this->post($this->base, ['list_id' => $list->id, 'url' => 'https://example.com', 'title' => 'Prohibido'])->assertNotFound();
        $this->assertDatabaseCount('wishes', 1);
    }
    public function test_failed_storage_preserves_input_and_creates_no_partial_wish(): void
    {
        $list = $this->space->wishLists()->create(['name' => 'Mía']);
        Wish::creating(function () { throw new QueryException('testing', 'insert wishes', [], new \Exception('failure')); });
        try {
            $this->actingAs($this->owner)->from($this->base.'/nuevo')->post($this->base, [
                'list_id' => $list->id, 'url' => 'https://example.com', 'title' => 'Conservar',
            ])->assertSessionHasErrors('save')->assertSessionHasInput('title', 'Conservar');
            $this->assertDatabaseCount('wishes', 0);
            $this->assertDatabaseCount('wish_lists', 1);
        } finally { Wish::flushEventListeners(); }
    }

    public function test_database_price_constraints_reject_incomplete_pairs(): void
    {
        $list = $this->space->wishLists()->create(['name' => 'Mía']);
        foreach ([['price_minor' => 1], ['currency' => 'EUR'], ['price_minor' => -1, 'currency' => 'EUR'], ['price_minor' => 1, 'currency' => 'JPY'], ['price_minor' => 1, 'currency' => 'USD'], ['price_minor' => 1, 'currency' => 'GBP']] as $invalid) {
            try {
                DB::transaction(fn () => DB::table('wishes')->insert($invalid + [
                    'wish_list_id' => $list->id, 'author_id' => $this->owner->id, 'url' => 'https://example.com', 'title' => 'Error',
                ]));
                $this->fail('Se permitió un precio inválido.');
            } catch (QueryException $error) { $this->assertMatchesRegularExpression('/wishes_(valid_price|eur_only)/', $error->getMessage()); }
        }
    }

    public function test_no_extraction_endpoint_is_exposed(): void
    {
        $this->actingAs($this->owner)->postJson($this->base.'/metadatos', ['url' => 'https://example.com'])->assertNotFound();
        $this->assertDatabaseCount('wish_lists', 0);
        $this->assertDatabaseCount('wishes', 0);
    }
    public function test_additive_migration_keeps_all_previous_tables_and_creates_no_defaults(): void
    {
        $connection = DB::connection();
        $sqlite = $connection->getDriverName() === 'sqlite' && $connection->getDatabaseName() === ':memory:';
        $postgres = $connection->getDriverName() === 'pgsql' && $connection->getDatabaseName() === 'ustwo_ci'
            && $connection->getConfig('host') === '127.0.0.1' && (int) $connection->getConfig('port') === 55432
            && $connection->getConfig('username') === 'ustwo_ci';
        $this->assertTrue(app()->environment('testing') && ($sqlite || $postgres), 'Solo base aislada para pruebas de migración.');
        Space::whereKey($this->space->id)->update(['wish_slot' => 7]);
        $migration = require database_path('migrations/2026_11_23_000013_create_wish_lists_and_wishes.php');
        $migration->down();
        $before = [];
        try {
            foreach (\Illuminate\Support\Facades\Schema::getTableListing(schemaQualified: false) as $table) {
                if ($table === 'migrations') continue;
                $before[$table] = DB::table($table)->get()->map(fn ($row) => (array) $row)->all();
            }
        } finally {
            $migration->up();
            (require database_path('migrations/2026_11_23_000014_restrict_wishes_to_euros.php'))->up();
        }
        foreach ($before as $table => $rows) $this->assertSame($rows, DB::table($table)->get()->map(fn ($row) => (array) $row)->all());
        $this->assertSame(7, $this->space->fresh()->wish_slot);
        $this->assertDatabaseCount('wish_lists', 0);
        $this->assertDatabaseCount('wishes', 0);
    }

    public function test_members_edit_move_and_clear_optional_fields_without_changing_authorship(): void
    {
        Http::preventStrayRequests();
        $list = $this->space->wishLists()->create(['name' => 'Origen']);
        $destination = $this->space->wishLists()->create(['name' => 'Destino']);
        $wish = $this->wish($list->id);
        $member = $this->account('member');
        $this->space->members()->attach($member);
        $url = $this->base.'/'.$wish->id;
        $this->actingAs($member)->get($url.'/editar')->assertInertia(fn (Assert $page) => $page
            ->component('Wishes/Edit')->has('lists', 2)->where('wish.id', $wish->id)
            ->where('wish.list_id', $list->id)->where('wish.price', '12.34')
            ->where('wish.description', 'Original'));
        $data = ['list_id' => $destination->id, 'url' => 'https://example.com/changed',
            'title' => '  Corregido  ', 'description' => 'Nueva nota', 'price' => '19,99',
            'author_id' => $member->id, 'status' => 'bought', 'space_id' => 999, 'id' => 999];
        $this->patch($url, $data)->assertRedirect($this->base.'?list='.$destination->id);
        $this->assertDatabaseHas('wishes', ['id' => $wish->id, 'wish_list_id' => $destination->id,
            'author_id' => $this->owner->id, 'status' => 'pending', 'title' => 'Corregido',
            'url' => $data['url'], 'description' => 'Nueva nota', 'price_minor' => 1999, 'currency' => 'EUR']);
        $this->assertDatabaseCount('wishes', 1);
        $this->assertDatabaseCount('wish_lists', 2);
        $this->get($this->base.'?list='.$list->id)->assertInertia(fn (Assert $page) => $page->has('lists.0.wishes', 0));
        foreach (['0', '99999999.99', ''] as $price) {
            $this->patch($url, array_replace($data, ['price' => $price, 'description' => '']))->assertRedirect();
            $this->assertSame(\App\Support\WishPrice::minor($price), $wish->fresh()->price_minor);
        }
        $this->assertNull($wish->fresh()->description);
        $this->assertNull($wish->fresh()->currency);
        foreach (range(1, 2) as $attempt) {
            $this->get($this->base.'?list='.$destination->id)->assertInertia(fn (Assert $page) => $page
                ->where('selectedListId', $destination->id)->where('lists.1.wishes.0.title', 'Corregido')
                ->where('lists.1.wishes.0.price', null));
        }
        Http::assertNothingSent();
    }

    public function test_wish_titles_lists_and_descriptions_use_the_content_limits(): void
    {
        $this->actingAs($this->owner);
        $this->postJson($this->base.'/listas', ['name' => str_repeat('a', 51)])->assertUnprocessable()->assertJsonValidationErrors('name');
        $this->postJson($this->base.'/listas', ['name' => str_repeat('a', 50)])->assertCreated();
        $list = $this->space->wishLists()->sole();
        $input = ['list_id' => $list->id, 'url' => 'https://example.com', 'title' => str_repeat('a', 50), 'description' => str_repeat('a', 500)];
        $this->post($this->base, $input)->assertRedirect();
        $wish = Wish::sole();
        $this->patch($this->base.'/'.$wish->id, array_replace($input, ['title' => str_repeat('a', 51)]))->assertSessionHasErrors('title');
        $this->patch($this->base.'/'.$wish->id, array_replace($input, ['description' => str_repeat('a', 501)]))->assertSessionHasErrors('description');
        $this->assertSame(500, strlen($wish->fresh()->description));
        $wish->update(['title' => str_repeat('l', 80), 'description' => str_repeat('l', 700)]);
        $this->patch($this->base.'/'.$wish->id, array_replace($input, ['title' => $wish->title, 'description' => $wish->description]))->assertSessionHasErrors(['title', 'description']);
        $this->assertSame(700, strlen($wish->fresh()->description));
    }

    public function test_edit_validation_keeps_every_previous_value_and_input(): void
    {
        Http::preventStrayRequests();
        $list = $this->space->wishLists()->create(['name' => 'Propia']);
        $wish = $this->wish($list->id);
        $before = $wish->fresh()->getAttributes();
        $url = $this->base.'/'.$wish->id;
        $valid = ['list_id' => $list->id, 'url' => 'https://example.com', 'title' => 'Conservar input'];
        $cases = [
            ['title' => '   '], ['title' => str_repeat('x', 51)], ['description' => str_repeat('x', 501)],
            ['url' => 'javascript:alert(1)'], ['url' => 'https://user:pass@example.com'],
            ['url' => 'https://127.1'], ['url' => 'https://example.com\\@localhost'],
            ['price' => '-1'], ['price' => '1.234'], ['price' => '100000000'], ['price' => '1e3'],
            ['price' => '2', 'currency' => 'USD'], ['currency' => 'EUR'], ['list_id' => 999999],
        ];
        $this->actingAs($this->owner);
        foreach ($cases as $invalid) {
            $this->from($url.'/editar')->patch($url, array_replace($valid, $invalid))
                ->assertSessionHasErrors()->assertSessionHasInput('url', $invalid['url'] ?? $valid['url']);
            $this->assertSame($before, $wish->fresh()->getAttributes());
        }
        Http::assertNothingSent();
    }

    public function test_edit_and_delete_are_scoped_even_when_member_belongs_to_both_spaces(): void
    {
        $list = $this->space->wishLists()->create(['name' => 'Propia']);
        $wish = $this->wish($list->id);
        $other = Space::create(['name' => 'Otra', 'owner_id' => $this->owner->id]);
        $other->members()->attach($this->owner);
        $foreignList = $other->wishLists()->create(['name' => 'Ajena']);
        $foreign = $this->wish($foreignList->id);
        $data = ['list_id' => $foreignList->id, 'url' => 'https://example.com', 'title' => 'No cambiar'];
        $url = $this->base.'/'.$wish->id;
        $this->actingAs($this->owner)->patch($url, $data)->assertSessionHasErrors('list_id');
        foreach ([$foreign->id, 999999] as $id) {
            $this->get($this->base.'/'.$id.'/editar')->assertNotFound();
            $this->patch($this->base.'/'.$id, $data)->assertNotFound();
            $this->delete($this->base.'/'.$id, ['confirmed' => true])->assertNotFound();
        }
        $this->actingAs($this->account('outsider'));
        $this->get($url.'/editar')->assertNotFound();
        $this->patch($url, $data)->assertNotFound();
        $this->delete($url, ['confirmed' => true])->assertNotFound();
        $this->actingAs($this->owner);
        $this->space->members()->detach($this->owner);
        $this->get($url.'/editar')->assertNotFound();
        $this->patch($url, $data)->assertNotFound();
        $this->delete($url, ['confirmed' => true])->assertNotFound();
        $this->app['auth']->guard()->logout();
        $this->get($url.'/editar')->assertRedirect('/acceso');
        $this->patch($url, $data)->assertRedirect('/acceso');
        $this->delete($url, ['confirmed' => true])->assertRedirect('/acceso');
        $this->assertDatabaseCount('wishes', 2);
        $this->assertSame($list->id, $wish->fresh()->wish_list_id);
        $this->assertSame('Original', $wish->fresh()->title);
    }

    public function test_deletion_requires_confirmation_and_keeps_empty_list_and_other_wishes(): void
    {
        Http::preventStrayRequests();
        $list = $this->space->wishLists()->create(['name' => 'Conservar vacía']);
        $other = $this->space->wishLists()->create(['name' => 'Otro']);
        $wish = $this->wish($list->id);
        $kept = $this->wish($other->id);
        $member = $this->account('deleter');
        $this->space->members()->attach($member);
        $url = $this->base.'/'.$wish->id;
        $this->actingAs($member);
        foreach ([[], ['confirmed' => false], ['confirmed' => 'no']] as $data) {
            $this->delete($url, $data)->assertSessionHasErrors('confirmed');
            $this->assertDatabaseCount('wishes', 2);
        }
        $this->delete($url, ['confirmed' => true])->assertRedirect($this->base.'?list='.$list->id);
        $this->assertDatabaseMissing('wishes', ['id' => $wish->id]);
        $this->assertDatabaseHas('wishes', ['id' => $kept->id]);
        $this->assertDatabaseHas('wish_lists', ['id' => $list->id]);
        foreach (range(1, 2) as $attempt) {
            $this->get($this->base.'?list='.$list->id)->assertInertia(fn (Assert $page) => $page
                ->where('selectedListId', $list->id)->has('lists.0.wishes', 0)->has('lists.1.wishes', 1));
        }
        Http::assertNothingSent();
    }

    public function test_sql_failures_roll_back_updates_and_deletions(): void
    {
        $list = $this->space->wishLists()->create(['name' => 'Origen']);
        $destination = $this->space->wishLists()->create(['name' => 'Destino']);
        $wish = $this->wish($list->id);
        $before = $wish->fresh()->getAttributes();
        $url = $this->base.'/'.$wish->id;
        $this->actingAs($this->owner);
        // Fallar después del SQL acredita el rollback, no solo un rechazo previo.
        Wish::updated(function () { throw new QueryException('testing', 'update wishes', [], new \Exception('failure')); });
        try {
            $this->from($url.'/editar')->patch($url, ['list_id' => $destination->id,
                'url' => 'https://example.com/changed', 'title' => 'Conservar', 'price' => '25'])
                ->assertSessionHasErrors('save')->assertSessionHasInput('title', 'Conservar');
            $this->assertSame($before, $wish->fresh()->getAttributes());
        } finally { Wish::flushEventListeners(); }
        Wish::deleted(function () { throw new QueryException('testing', 'delete wishes', [], new \Exception('failure')); });
        try {
            $this->from($this->base.'?list='.$list->id)->delete($url, ['confirmed' => true])
                ->assertSessionHasErrors('delete');
            $this->assertSame($before, $wish->fresh()->getAttributes());
            $this->assertDatabaseCount('wish_lists', 2);
        } finally { Wish::flushEventListeners(); }
    }

    public function test_any_member_can_rename_a_list_without_changing_its_wishes(): void
    {
        Http::preventStrayRequests();
        $one = $this->space->wishLists()->create(['name' => 'Primera']);
        $two = $this->space->wishLists()->create(['name' => 'Seleccionada']);
        $wish = $this->wish($one->id);
        $before = $wish->fresh()->getAttributes();
        $member = $this->account('listmember');
        $this->space->members()->attach($member);
        $url = $this->base.'/listas/'.$one->id;
        $this->actingAs($member)->patch($url, ['name' => '  Renombrada  ', 'selected_list_id' => $two->id,
            'space_id' => 999999, 'id' => 999999])->assertRedirect($this->base.'?list='.$two->id);
        $this->assertDatabaseHas('wish_lists', ['id' => $one->id, 'name' => 'Renombrada', 'space_id' => $this->space->id]);
        $this->assertSame($before, $wish->fresh()->getAttributes());
        foreach (['   ', str_repeat('x', 51)] as $name) {
            $this->from($this->base)->patch($url, ['name' => $name])->assertSessionHasErrors('name');
            $this->assertSame('Renombrada', $one->fresh()->name);
            $this->assertSame($before, $wish->fresh()->getAttributes());
        }
        $this->get($this->base.'?list='.$two->id)->assertInertia(fn (Assert $page) => $page
            ->where('lists.0.name', 'Renombrada')->where('selectedListId', $two->id));
        Http::assertNothingSent();
    }

    public function test_list_management_is_scoped_to_the_route_and_current_membership(): void
    {
        $own = $this->space->wishLists()->create(['name' => 'Propia']);
        $otherSpace = Space::create(['name' => 'Otra', 'owner_id' => $this->owner->id]);
        $otherSpace->members()->attach($this->owner);
        $foreign = $otherSpace->wishLists()->create(['name' => 'Ajena']);
        $url = $this->base.'/listas/'.$own->id;
        $this->patch($url, ['name' => 'No'])->assertRedirect('/acceso');
        $this->delete($url, ['confirmed' => true, 'confirmed_count' => 0])->assertRedirect('/acceso');
        $this->actingAs($this->owner);
        foreach ([$foreign->id, 999999] as $id) {
            $this->patch($this->base.'/listas/'.$id, ['name' => 'No'])->assertNotFound();
            $this->delete($this->base.'/listas/'.$id, ['confirmed' => true, 'confirmed_count' => 0])->assertNotFound();
        }
        $this->patch($url, ['name' => 'Propia', 'selected_list_id' => $foreign->id])
            ->assertRedirect($this->base.'?list='.$own->id);
        $this->actingAs($this->account('listoutsider'));
        $this->patch($url, ['name' => 'No'])->assertNotFound();
        $this->delete($url, ['confirmed' => true, 'confirmed_count' => 0])->assertNotFound();
        $this->actingAs($this->owner);
        $this->space->members()->detach($this->owner);
        $this->patch($url, ['name' => 'No'])->assertNotFound();
        $this->delete($url, ['confirmed' => true, 'confirmed_count' => 0])->assertNotFound();
        $this->assertDatabaseHas('wish_lists', ['id' => $own->id, 'name' => 'Propia']);
        $this->assertDatabaseHas('wish_lists', ['id' => $foreign->id, 'name' => 'Ajena']);
    }

    public function test_deleting_lists_requires_confirmation_and_a_current_count(): void
    {
        Http::preventStrayRequests();
        $list = $this->space->wishLists()->create(['name' => 'Objetivo']);
        $url = $this->base.'/listas/'.$list->id;
        $this->actingAs($this->owner);
        foreach ([[], ['confirmed' => false, 'confirmed_count' => 0], ['confirmed' => true],
            ['confirmed' => true, 'confirmed_count' => -1], ['confirmed' => true, 'confirmed_count' => []]] as $invalid) {
            $this->delete($url, $invalid)->assertSessionHasErrors();
            $this->assertDatabaseHas('wish_lists', ['id' => $list->id]);
        }
        // Una lista vacía al abrir la confirmación recibe un deseo antes del envío.
        $wish = $this->wish($list->id);
        $this->from($this->base)->delete($url, ['confirmed' => true, 'confirmed_count' => 0])
            ->assertSessionHasErrors('confirmed_count');
        $this->assertDatabaseHas('wish_lists', ['id' => $list->id]);
        $this->assertDatabaseHas('wishes', ['id' => $wish->id]);
        $this->get($this->base)->assertInertia(fn (Assert $page) => $page->has('lists.0.wishes', 1));
        // Solo una confirmación nueva con el recuento actual permite borrar.
        $this->delete($url, ['confirmed' => true, 'confirmed_count' => 1])->assertRedirect($this->base);
        $this->assertDatabaseCount('wish_lists', 0);
        $this->assertDatabaseCount('wishes', 0);
        $this->get($this->base)->assertInertia(fn (Assert $page) => $page
            ->has('lists', 0)->where('selectedListId', null));
        Http::assertNothingSent();
    }

    public function test_list_deletion_cascades_only_its_wishes_and_preserves_a_valid_selection(): void
    {
        $one = $this->space->wishLists()->create(['name' => 'Primera']);
        $target = $this->space->wishLists()->create(['name' => 'Borrar']);
        $selected = $this->space->wishLists()->create(['name' => 'Seleccionada']);
        $keep = $this->wish($one->id);
        $removed = $this->wish($target->id);
        $this->wish($target->id);
        $before = $keep->fresh()->getAttributes();
        $member = $this->account('listdeleter');
        $this->space->members()->attach($member);
        $this->actingAs($member)->delete($this->base.'/listas/'.$target->id, [
            'confirmed' => true, 'confirmed_count' => 2, 'selected_list_id' => $selected->id,
        ])->assertRedirect($this->base.'?list='.$selected->id);
        $this->assertDatabaseMissing('wish_lists', ['id' => $target->id]);
        $this->assertDatabaseMissing('wishes', ['id' => $removed->id]);
        $this->assertDatabaseCount('wishes', 1);
        $this->assertSame($before, $keep->fresh()->getAttributes());
        $this->delete($this->base.'/listas/'.$selected->id, [
            'confirmed' => true, 'confirmed_count' => 0, 'selected_list_id' => $selected->id,
        ])->assertRedirect($this->base.'?list='.$one->id);
        $this->get($this->base.'?list='.$one->id)->assertInertia(fn (Assert $page) => $page
            ->where('selectedListId', $one->id)->has('lists', 1)->has('lists.0.wishes', 1));
    }

    public function test_failed_list_rename_or_delete_rolls_back_list_and_cascaded_wishes(): void
    {
        $list = $this->space->wishLists()->create(['name' => 'Conservar']);
        $this->wish($list->id);
        $snapshot = fn () => [DB::table('wish_lists')->orderBy('id')->get()->toArray(),
            DB::table('wishes')->orderBy('id')->get()->toArray()];
        $before = $snapshot();
        $url = $this->base.'/listas/'.$list->id;
        $this->actingAs($this->owner);
        WishList::updated(function () { throw new QueryException('testing', 'update wish_lists', [], new \Exception('failure')); });
        try {
            $this->from($this->base)->patch($url, ['name' => 'Input conservado'])
                ->assertSessionHasErrors('save')->assertSessionHasInput('name', 'Input conservado');
            $this->assertEquals($before, $snapshot());
        } finally { WishList::flushEventListeners(); }
        WishList::deleted(function () { throw new QueryException('testing', 'delete wish_lists', [], new \Exception('failure')); });
        try {
            $this->from($this->base)->delete($url, ['confirmed' => true, 'confirmed_count' => 1])
                ->assertSessionHasErrors('delete');
            $this->assertEquals($before, $snapshot());
        } finally { WishList::flushEventListeners(); }
    }

    private function wish(int $listId): Wish
    {
        $wish = new Wish(['url' => 'https://example.com/item', 'title' => 'Original',
            'description' => 'Original', 'price_minor' => 1234, 'currency' => 'EUR']);
        $wish->wish_list_id = $listId;
        $wish->author_id = $this->owner->id;
        $wish->status = 'pending';
        $wish->save();

        return $wish;
    }

    private function account(string $username): User
    {
        return User::create(['name' => $username, 'username' => $username, 'username_key' => $username,
            'email' => $username.'@example.test', 'password' => 'test-password']);
    }

    public function test_euro_restriction_refuses_existing_foreign_amounts_without_converting_or_deleting(): void
    {
        $migration = require database_path('migrations/2026_11_23_000014_restrict_wishes_to_euros.php');
        $migration->down();
        DB::beginTransaction();
        try {
            $list = $this->space->wishLists()->create(['name' => 'Anterior']);
            $id = DB::table('wishes')->insertGetId([
                'wish_list_id' => $list->id, 'author_id' => $this->owner->id,
                'url' => 'https://example.com', 'title' => 'No convertir', 'price_minor' => 1000, 'currency' => 'USD',
            ]);
            try {
                $migration->up();
                $this->fail('La migración debe detenerse ante importes en otra moneda.');
            } catch (\RuntimeException $error) {
                $this->assertStringContainsString('no se convierten ni borran', $error->getMessage());
            }
            $this->assertDatabaseHas('wishes', ['id' => $id, 'price_minor' => 1000, 'currency' => 'USD']);
        } finally {
            DB::rollBack();
            $migration->up();
        }
    }
}
