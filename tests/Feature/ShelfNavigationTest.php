<?php

namespace Tests\Feature;

use App\Models\Space;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ShelfNavigationTest extends TestCase
{
    use RefreshDatabase;

    private function account(string $name): User
    {
        return User::create(['name' => $name, 'email' => "$name@example.test", 'username' => $name,
            'username_key' => $name, 'password' => 'example-password']);
    }

    private function shelf(User $user, string $name): Space
    {
        $this->actingAs($user)->post('/espacios', ['name' => $name])->assertRedirect();
        return Space::where('name', $name)->firstOrFail();
    }

    public function test_personal_order_preference_and_fallback_survive_a_new_session(): void
    {
        $this->withoutVite();
        $user = $this->account('owner');
        $first = $this->shelf($user, 'Primera');
        $second = $this->shelf($user, 'Segunda');
        $this->get('/')->assertRedirect('/'.$first->slug);
        $this->putJson('/mi/estanteria-activa', ['space_id' => $second->id])->assertNoContent();
        $this->post('/salir')->assertRedirect('/acceso');
        $this->post('/acceso', ['email' => $user->email, 'password' => 'example-password'])->assertRedirect('/');
        $this->get('/')->assertRedirect('/'.$second->slug);
        $this->putJson('/mi/estanterias/orden', ['ids' => [$second->id, $first->id], 'expected_ids' => [$first->id, $second->id]])->assertNoContent();
        $third = $this->shelf($user, 'Tercera');
        $this->get('/'.$first->slug)->assertInertia(fn (Assert $page) => $page
            ->where('spaces.0.id', $second->id)->where('spaces.1.id', $first->id)->where('spaces.2.id', $third->id));
        $second->delete();
        $this->assertNull($user->fresh()->last_space_id);
        $this->get('/')->assertRedirect('/'.$first->slug);
    }

    public function test_preference_and_order_cannot_access_another_users_shelves(): void
    {
        $this->withoutVite();
        $owner = $this->account('owner');
        $other = $this->account('other');
        $a = $this->shelf($owner, 'Casa');
        $b = $this->shelf($owner, 'Viajes');
        $private = $this->shelf($other, 'Privada');
        $this->actingAs($owner)->putJson('/mi/estanteria-activa', ['space_id' => $private->id])->assertNotFound();
        $this->putJson('/mi/estanterias/orden', ['ids' => [$private->id], 'expected_ids' => [$a->id, $b->id]])->assertUnprocessable();
        $this->putJson('/mi/estanterias/orden', ['ids' => [$a->id, $a->id], 'expected_ids' => [$a->id, $b->id]])->assertUnprocessable();
        $this->putJson('/mi/estanterias/orden', ['ids' => [$b->id, $a->id], 'expected_ids' => [$b->id, $a->id]])->assertConflict();
        $this->assertNull($owner->fresh()->last_space_id);
        $a->members()->attach($other->id, ['position' => 2]);
        $b->members()->attach($other->id, ['position' => 3]);
        $this->putJson('/mi/estanterias/orden', ['ids' => [$b->id, $a->id], 'expected_ids' => [$a->id, $b->id]])->assertNoContent();
        $this->actingAs($other)->get('/'.$a->slug)->assertInertia(fn (Assert $page) => $page
            ->where('spaces.0.id', $private->id)->where('spaces.1.id', $a->id)->where('spaces.2.id', $b->id));
        $this->assertNull($other->fresh()->last_space_id);
    }

    public function test_empty_entry_and_preview_payload_are_authorized_and_minimal(): void
    {
        $this->withoutVite();
        $user = $this->account('empty');
        $this->actingAs($user)->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('activeSpace', null)->has('spaces', 0)->where('pageMeta.title', 'Tus estanterías · UsTwo'));
        $space = $this->shelf($user, 'Casa');
        $this->get('/'.$space->slug)->assertInertia(fn (Assert $page) => $page
            ->where('spaces.0.movie_slot', $space->movie_slot)->missing('spaces.0.owner_id')
            ->missing('spaces.0.movies')->missing('spaces.0.members'));
        DB::table('space_user')->where('user_id', $user->id)->delete();
        $user->forceFill(['last_space_id' => $space->id])->save();
        $this->get('/')->assertOk()->assertDontSee('Casa');
        $this->putJson('/mi/estanteria-activa', ['space_id' => $space->id])->assertNotFound();
    }

    public function test_migration_backfills_order_without_changing_content(): void
    {
        $migration = require database_path('migrations/2026_12_13_000015_add_personal_shelf_preferences.php');
        $migration->down();
        $user = $this->account('legacy');
        $a = Space::create(['name' => 'Primera', 'owner_id' => $user->id]);
        $b = Space::create(['name' => 'Segunda', 'owner_id' => $user->id]);
        $a->members()->attach($user->id);
        $b->members()->attach($user->id);
        $movie = $a->movies()->create(['title' => 'Contenido conservado', 'watched_on' => '2025-01-01']);
        $migration->up();
        $this->assertSame([0, 1], DB::table('space_user')->where('user_id', $user->id)->orderBy('space_id')->pluck('position')->all());
        $this->assertDatabaseHas('movies', ['id' => $movie->id, 'title' => 'Contenido conservado']);
        $this->assertDatabaseCount('spaces', 2);
        $this->assertNull($user->fresh()->last_space_id);
    }

    public function test_preview_list_queries_do_not_grow_per_shelf(): void
    {
        $this->withoutVite();
        $user = $this->account('many');
        $first = $this->shelf($user, 'Base');
        $counts = [];
        foreach ([1, 10, 30] as $count) {
            while ($user->spaces()->count() < $count) {
                $space = Space::create(['name' => 'Otra '.$user->spaces()->count(), 'owner_id' => $user->id]);
                $space->members()->attach($user->id);
            }
            DB::enableQueryLog(); DB::flushQueryLog();
            $response = $this->get('/'.$first->slug)->assertOk();
            $queries = DB::getQueryLog(); DB::disableQueryLog();
            $counts[] = count($queries);
            $response->assertInertia(fn (Assert $page) => $page->has('spaces', $count));
        }
        $this->assertSame([$counts[0], $counts[0], $counts[0]], $counts);
    }

    public function test_deletion_rechecks_memberships_after_acquiring_the_shelf_lock(): void
    {
        $owner = $this->account('owner');
        $member = $this->account('member');
        $space = $this->shelf($owner, 'Casa');
        $injected = false;
        // Intercalado determinista: una membresía aparece después del snapshot
        // inicial y antes de bloquear la estantería. No simula concurrencia real.
        DB::listen(function ($query) use (&$injected, $space, $member) {
            if (! $injected && DB::transactionLevel() > 0 && str_contains($query->sql, 'from "users"')) {
                $injected = true;
                DB::table('space_user')->insert(['space_id' => $space->id, 'user_id' => $member->id, 'position' => 1]);
            }
        });
        $this->deleteJson('/espacios/'.$space->id, ['confirmed' => true])->assertConflict();
        $this->assertTrue($injected);
        $this->assertDatabaseHas('spaces', ['id' => $space->id]);
        $this->assertDatabaseHas('space_user', ['space_id' => $space->id, 'user_id' => $owner->id]);
    }
}
