<?php

namespace Tests\Feature;

use App\Models\Space;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class ActionFeedbackTest extends TestCase
{
    use RefreshDatabase;

    private Space $space;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Http::preventStrayRequests();
        $owner = User::create(['name' => 'Owner', 'username' => 'owner', 'username_key' => 'owner',
            'email' => 'owner@example.test', 'password' => 'local-test-fixture']);
        $this->space = Space::create(['name' => 'Casa', 'owner_id' => $owner->id]);
        $this->space->members()->attach($owner);
        $this->actingAs($owner);
    }

    private function assertDeliveredResult(TestResponse $response, string $type, string $action): void
    {
        $response->assertRedirect()->assertInertiaFlash('actionResult.scope.type', $type)
            ->assertInertiaFlash('actionResult.scope.spaceId', $this->space->id)
            ->assertInertiaFlash('actionResult.action', $action)
            ->assertInertiaFlash('actionResult.outcome', 'completed');
        $this->get($response->headers->get('Location'));
    }

    public function test_movies_series_and_readings_deliver_authoritative_results_without_native_side_effects(): void
    {
        $base = '/espacios/'.$this->space->id;
        foreach (['peliculas' => 'movie', 'series' => 'series'] as $path => $type) {
            $this->assertDeliveredResult($this->post($base.'/'.$path, ['title' => 'Manual', 'release_year' => 2020, 'watched_on' => '2026-01-01']), $type, 'saved');
            $entry = $path === 'peliculas' ? $this->space->movies()->sole() : $this->space->series()->sole();
            $url = $base.'/'.$path.'/'.$entry->id;
            $this->assertDeliveredResult($this->put($url.'/valoracion', ['score' => 80, 'note' => 'Bien']), 'rating', 'saved');
            $this->delete($url)->assertSessionHasErrors('confirmed')->assertInertiaFlashMissing('actionResult');
            $this->assertDeliveredResult($this->delete($url, ['confirmed' => true]), $type, 'deleted');
            $this->assertDatabaseMissing($path === 'peliculas' ? 'movies' : 'series', ['id' => $entry->id]);
        }
        $this->assertDeliveredResult($this->post($base.'/lecturas', ['category' => 'books', 'title' => 'Lectura manual']), 'reading', 'created');
        $reading = $this->space->readings()->sole();
        $this->assertDeliveredResult($this->delete($base.'/lecturas/'.$reading->id, ['confirmed' => true]), 'reading', 'deleted');
        $this->assertDatabaseMissing('readings', ['id' => $reading->id]);
    }

    public function test_json_list_result_preserves_resource_and_failed_list_count_never_emits_success(): void
    {
        $base = '/espacios/'.$this->space->id.'/deseos';
        $created = $this->postJson($base.'/listas', ['name' => 'Regalos'])->assertCreated()
            ->assertJsonPath('name', 'Regalos')->assertJsonPath('actionResult.action', 'created')
            ->assertJsonPath('actionResult.scope.type', 'wish_list');
        $id = $created->json('id');
        $this->assertSame('Regalos', $this->space->wishLists()->findOrFail($id)->name);
        $this->assertDeliveredResult($this->post($base, ['list_id' => $id, 'title' => 'Libro', 'url' => 'https://example.test/libro']), 'wish', 'created');
        $this->delete($base.'/listas/'.$id, ['confirmed' => true, 'confirmed_count' => 0])
            ->assertSessionHasErrors('confirmed_count')->assertInertiaFlashMissing('actionResult');
        $this->assertDatabaseHas('wish_lists', ['id' => $id]);
        $this->assertDatabaseCount('wishes', 1);
        $this->assertDeliveredResult($this->delete($base.'/listas/'.$id, ['confirmed' => true, 'confirmed_count' => 1]), 'wish_list', 'deleted');
        $this->assertDatabaseCount('wishes', 0);
    }

    public function test_places_and_lists_report_results_after_persistence_and_count_checks(): void
    {
        $base = '/espacios/'.$this->space->id.'/sitios';
        $this->assertDeliveredResult($this->post($base, ['name' => 'Museo', 'latitude' => 40, 'longitude' => -3,
            'mode' => 'manual', 'list_name' => 'Viajes']), 'place', 'created');
        $list = $this->space->placeLists()->sole();
        $place = $list->places()->sole();
        $this->assertDeliveredResult($this->patch($base.'/'.$place->id, ['name' => 'Museo nuevo', 'latitude' => 41, 'longitude' => -3]), 'place', 'updated');
        $this->assertDatabaseHas('places', ['id' => $place->id, 'name' => 'Museo nuevo']);
        $this->delete($base.'/listas/'.$list->id, ['confirmed_count' => 0])
            ->assertSessionHasErrors('confirmed_count')->assertInertiaFlashMissing('actionResult');
        $this->assertDeliveredResult($this->delete($base.'/listas/'.$list->id, ['confirmed_count' => 1]), 'place_list', 'deleted');
        $this->assertDatabaseMissing('places', ['id' => $place->id]);
    }

    public function test_session_response_is_scoped_and_public_authentication_remains_excluded(): void
    {
        $this->post('/salir');
        foreach (['/espacios', '/espacios/1/deseos', '/espacios/1/sitios/listas'] as $url) {
            $this->withHeader('X-Inertia', 'true')->post($url)->assertUnauthorized()
                ->assertInertiaFlashMissing('actionResult');
        }
        $this->withHeader('X-Inertia', 'true')->get('/mi/cuenta')->assertRedirect('/acceso');
        $this->post('/acceso', [])->assertSessionHasErrors(['email', 'password'])
            ->assertInertiaFlashMissing('actionResult');
    }

    public function test_shelf_drawers_and_account_use_the_same_contract_with_stable_actor_identity(): void
    {
        $base = '/espacios/'.$this->space->id;
        $this->assertDeliveredResult($this->patch($base, ['name' => 'Casa nueva']), 'space', 'updated');
        $drawers = ['peliculas', 'series', 'sitios', 'lecturas', 'deseos'];
        foreach ($drawers as $index => $drawer) {
            $this->assertDeliveredResult($this->put($base.'/cajones/'.$drawer, ['slot' => $index + 1]), 'drawer', 'placed');
        }
        $expected = $this->space->fresh()->only(['movie_slot', 'series_slot', 'places_slot', 'reading_slot', 'wish_slot']);
        $this->assertDeliveredResult($this->put($base.'/cajones/mover', ['drawer' => 'peliculas', 'slot' => 6, 'expected_positions' => $expected]), 'drawer', 'moved');
        $actor = $this->space->owner_id;
        $response = $this->patch('/mi/cuenta', ['username' => 'OwnerNuevo', 'current_password' => 'local-test-fixture']);
        $response->assertInertiaFlash('actionResult.scope.type', 'account')->assertInertiaFlash('actionResult.action', 'updated');
        $this->get('/mi/cuenta')->assertInertia(fn (\Inertia\Testing\AssertableInertia $page) => $page
            ->where('sessionUserId', $actor)->where('sessionUsername', 'OwnerNuevo'));
    }

    public function test_withdraw_accept_and_reject_have_distinct_results_and_preserve_membership_rules(): void
    {
        $owner = User::findOrFail($this->space->owner_id);
        $guest = User::create(['name' => 'Guest', 'username' => 'guest', 'username_key' => 'guest',
            'email' => 'guest@example.test', 'password' => 'local-test-fixture']);
        $base = '/espacios/'.$this->space->id.'/invitaciones';
        $this->assertDeliveredResult($this->post($base, ['username' => 'guest']), 'invitation', 'sent');
        $invitation = $this->space->invitations()->sole();
        $this->assertDeliveredResult($this->delete($base.'/'.$invitation->id), 'invitation', 'withdrawn');
        $this->assertDatabaseHas('space_invitations', ['id' => $invitation->id, 'status' => 'withdrawn']);
        $this->post($base, ['username' => 'guest']);
        $this->get('/');
        $invitation = $this->space->invitations()->sole();
        $this->actingAs($guest);
        $this->assertDeliveredResult($this->patch('/invitaciones/'.$invitation->id, ['response' => 'rejected']), 'invitation', 'rejected');
        $this->assertDatabaseMissing('space_user', ['space_id' => $this->space->id, 'user_id' => $guest->id]);
        $this->actingAs($owner)->post($base, ['username' => 'guest']);
        $this->get('/');
        $invitation = $this->space->invitations()->sole();
        $this->actingAs($guest);
        $this->assertDeliveredResult($this->patch('/invitaciones/'.$invitation->id, ['response' => 'accepted']), 'invitation', 'accepted');
        $this->assertDatabaseHas('space_user', ['space_id' => $this->space->id, 'user_id' => $guest->id]);
    }

    public function test_a_candidate_review_response_is_not_a_successful_save(): void
    {
        $url = '/espacios/'.$this->space->id.'/peliculas';
        $data = ['title' => 'Mismo título', 'release_year' => 2020, 'watched_on' => '2026-01-01'];
        $this->assertDeliveredResult($this->post($url, $data), 'movie', 'saved');
        $this->post($url, $data)->assertSessionHasErrors('match')->assertInertiaFlashMissing('actionResult');
        $this->assertDatabaseCount('movies', 1);
    }
}
