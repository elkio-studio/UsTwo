<?php

namespace Tests\Feature;

use App\Models\Space;
use App\Models\SpaceInvitation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SharedSpacesTest extends TestCase
{
    use RefreshDatabase;

    public function test_help_information_is_available_without_shelves_and_does_not_change_account_or_credits(): void
    {
        $this->withoutVite();
        $user = $this->account('help-reader');

        $this->actingAs($user)->get('/ayuda-e-informacion')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('HelpInformation/HelpInformation')
                ->where('sessionUsername', 'help-reader')
                ->where('pageMeta.title', 'Ayuda e información · UsTwo')
                ->where('pageMeta.description', 'Página de ayuda e información de UsTwo, actualmente en preparación.')
            );
        $this->get('/mi/cuenta')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Account/Account')->where('pageMeta.title', 'Mi cuenta · UsTwo'));
        $this->get('/creditos')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Credits/Credits')->where('pageMeta.title', 'Créditos · UsTwo'));
        $this->assertDatabaseCount('spaces', 0);
        $this->assertDatabaseCount('space_user', 0);
        $this->assertDatabaseCount('users', 1);
    }

    public function test_shelf_deletion_requires_confirmation_and_reports_ephemeral_result(): void
    {
        $this->withoutVite();
        $owner = $this->account('owner');
        $member = $this->account('member');
        $stranger = $this->account('stranger');
        $space = $this->space($owner, 'Casa');
        $space->members()->attach($member);
        $url = '/espacios/'.$space->id;
        $this->actingAs($member)->delete($url, ['confirmed' => true])->assertForbidden()
            ->assertInertiaFlashMissing('actionResult');
        $this->actingAs($stranger)->delete($url, ['confirmed' => true])->assertNotFound()
            ->assertInertiaFlashMissing('actionResult');
        $this->actingAs($owner)->delete($url)->assertSessionHasErrors('confirmed')
            ->assertInertiaFlashMissing('actionResult');
        $this->assertDatabaseHas('spaces', ['id' => $space->id]);
        $this->delete($url, ['confirmed' => true])->assertRedirect('/')
            ->assertInertiaFlash('actionResult.action', 'deleted')
            ->assertInertiaFlash('actionResult.scope.spaceId', $space->id)
            ->assertInertiaFlash('actionResult.label', 'Casa')
            ->assertInertiaFlash('actionResult.outcome', 'completed');
        $this->assertDatabaseMissing('spaces', ['id' => $space->id]);
        $this->assertDatabaseMissing('space_user', ['space_id' => $space->id]);
        $this->get('/')->assertInertia(fn (Assert $page) => $page->hasFlash('actionResult.id'));
        $this->get('/')->assertInertia(fn (Assert $page) => $page->missingFlash('actionResult'));
        $this->delete($url, ['confirmed' => true])->assertNotFound()
            ->assertInertiaFlashMissing('actionResult');
    }

    public function test_leaving_preserves_content_and_existing_destinations_and_permissions(): void
    {
        $this->withoutVite();
        $owner = $this->account('owner');
        $member = $this->account('member');
        $space = $this->space($owner, 'Casa');
        $space->members()->attach($member);
        $url = '/espacios/'.$space->id.'/pertenencia';
        $this->actingAs($owner)->delete($url)->assertForbidden()->assertInertiaFlashMissing('actionResult');
        $this->actingAs($member)->withSession(['active_space' => $space->id])->delete($url)
            ->assertRedirect('/')->assertSessionMissing('active_space')
            ->assertInertiaFlash('actionResult.action', 'left');
        $this->assertDatabaseHas('spaces', ['id' => $space->id]);
        $this->assertDatabaseHas('space_user', ['space_id' => $space->id, 'user_id' => $owner->id]);
        $this->assertDatabaseMissing('space_user', ['space_id' => $space->id, 'user_id' => $member->id]);
        $this->get('/');
        $this->delete($url)->assertNotFound()->assertInertiaFlashMissing('actionResult');
        $space->members()->attach($member);
        $this->delete($url, ['from_account' => true])->assertRedirect('/mi/cuenta')
            ->assertInertiaFlash('actionResult.label', 'Casa');
    }

    public function test_removing_access_reports_absence_without_disclosing_unrelated_users(): void
    {
        $this->withoutVite();
        $owner = $this->account('owner');
        $member = $this->account('member');
        $stranger = $this->account('stranger');
        $space = $this->space($owner, 'Casa');
        $space->members()->attach($member);
        $url = '/espacios/'.$space->id.'/miembros/';
        $this->actingAs($member)->delete($url.$stranger->id)->assertForbidden()->assertInertiaFlashMissing('actionResult');
        $this->actingAs($owner)->delete($url.$owner->id)->assertForbidden()->assertInertiaFlashMissing('actionResult');
        $this->delete($url.$member->id)->assertRedirect('/casa')
            ->assertInertiaFlash('actionResult.label', 'member')
                        ->assertInertiaFlash('actionResult.outcome', 'completed');
        $this->get('/casa');
        $this->delete($url.$member->id)->assertInertiaFlash('actionResult.outcome', 'already_absent')
            ->assertInertiaFlash('actionResult.label', 'Casa');
        $this->get('/casa');
        $this->delete($url.$stranger->id)->assertInertiaFlash('actionResult.outcome', 'already_absent')
            ->assertInertiaFlash('actionResult.label', 'Casa');
        $this->assertDatabaseHas('spaces', ['id' => $space->id]);
        $this->assertDatabaseHas('space_user', ['space_id' => $space->id, 'user_id' => $owner->id]);
    }

    public function test_expired_inertia_session_response_is_limited_to_approved_deletes(): void
    {
        $this->withoutVite();
        foreach (['/espacios/1', '/espacios/1/pertenencia', '/espacios/1/miembros/2'] as $url) {
            $this->withHeader('X-Inertia', 'true')->delete($url)->assertUnauthorized()
                ->assertJsonPath('message', 'Tu sesión ha caducado. Vuelve a iniciar sesión antes de continuar.')
                ->assertInertiaFlashMissing('actionResult');
        }
        $this->delete('/espacios/1/invitaciones/2')->assertUnauthorized();
        $this->get('/mi/cuenta')->assertRedirect('/acceso');
    }

    public function test_shelf_names_accept_50_and_reject_51_without_truncating_legacy(): void
    {
        $this->withoutVite();
        $owner = $this->account('owner');
        $space = $this->space($owner, 'Casa');
        $this->actingAs($owner)->post('/espacios', ['name' => str_repeat('a', 51)])->assertSessionHasErrors('name');
        $this->post('/espacios', ['name' => str_repeat('a', 50)])->assertRedirect();
        $this->patch('/espacios/'.$space->id, ['name' => str_repeat('b', 50)])->assertRedirect();
        $this->patch('/espacios/'.$space->id, ['name' => str_repeat('b', 51)])->assertSessionHasErrors('name');
        $this->assertSame(str_repeat('b', 50), $space->fresh()->name);
        $space->update(['name' => str_repeat('l', 80)]);
        $this->get('/'.$space->fresh()->slug)->assertOk();
        $this->assertSame(80, strlen($space->fresh()->name));
    }

    public function test_invitation_results_distinguish_creation_and_pending_without_duplicates(): void
    {
        $this->withoutVite();
        $owner = $this->account('owner');
        $guest = $this->account('guest');
        $space = $this->space($owner, 'Casa');
        $url = '/espacios/'.$space->id.'/invitaciones';
        $this->actingAs($owner)->from('/casa')->post($url, ['username' => 'GUEST'])
            ->assertRedirect('/casa')->assertInertiaFlash('actionResult.action', 'sent')
            ->assertInertiaFlash('actionResult.label', $guest->username)
            ->assertInertiaFlash('actionResult.scope.spaceId', $space->id)
            ->assertInertiaFlash('actionResult.outcome', 'completed');
        $this->get('/casa')->assertInertia(fn (Assert $page) => $page
            ->has('outgoing', 1));
        $first = SpaceInvitation::sole()->id;
        $this->from('/casa')->post($url, ['username' => 'guest'])
            ->assertInertiaFlash('actionResult.outcome', 'already_pending');
        $this->assertDatabaseCount('space_invitations', 1);
        $this->assertSame($first, SpaceInvitation::sole()->id);
        $this->get('/casa');
        $this->get('/casa')->assertInertia(fn (Assert $page) => $page->missingFlash('actionResult'));
        $this->post($url, ['username' => 'missing'])->assertSessionHasErrors('username')
            ->assertInertiaFlashMissing('actionResult');
        $this->post($url, ['username' => 'owner'])->assertSessionHasErrors('username')
            ->assertInertiaFlashMissing('actionResult');
        $this->actingAs($guest)->post($url, ['username' => 'owner'])->assertNotFound()
            ->assertInertiaFlashMissing('actionResult');
        $space->members()->attach($guest);
        $this->actingAs($owner)->post($url, ['username' => 'guest'])
            ->assertSessionHasErrors(['username' => 'Ese usuario ya está invitado y forma parte de esta estantería.']);
        $this->actingAs($guest);
        $this->post($url, ['username' => 'owner'])->assertForbidden()
            ->assertInertiaFlashMissing('actionResult');
        $this->post('/salir');
        $this->withHeader('X-Inertia', 'true')->post($url, ['username' => 'guest'])
            ->assertUnauthorized()->assertJsonPath('message', 'Tu sesión ha caducado. Vuelve a iniciar sesión antes de continuar.')
            ->assertInertiaFlashMissing('actionResult');
    }

    public function test_registration_starts_a_session_without_granting_membership(): void
    {
        $this->withoutVite();
        $account = ['name' => 'María', 'email' => 'maria@example.test', 'username' => 'Maria_1', 'password' => 'local-test-fixture'];
        $this->post('/registro', array_replace($account, ['username' => 'María!']))->assertSessionHasErrors('username');
        $this->assertDatabaseCount('users', 0);

        $this->post('/registro', $account)->assertRedirect('/');
        $member = User::where('email', $account['email'])->firstOrFail();
        $this->assertAuthenticatedAs($member);
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('activeSpace', null)->has('spaces', 0));
        $this->post('/salir');

        $this->post('/registro', array_replace($account, ['email' => 'MARIA@example.test', 'username' => 'maria_1']))
            ->assertSessionHasErrors(['email', 'username']);
        $this->assertDatabaseCount('users', 1);
    }

    public function test_invitations_are_private_persistent_and_only_pending_ones_grant_access(): void
    {
        $this->withoutVite();
        $owner = $this->account('owner');
        $guest = $this->account('guest');
        $stranger = $this->account('stranger');
        $this->actingAs($owner)->post('/espacios', ['name' => 'Casa'])->assertRedirect('/casa');
        $space = Space::sole();
        $url = '/espacios/'.$space->id;
        $this->assertSame($owner->id, $space->owner_id);

        $this->post($url.'/invitaciones', ['username' => 'GUEST'])->assertRedirect();
        $first = SpaceInvitation::sole();
        $this->actingAs($stranger)->patch('/invitaciones/'.$first->id, ['response' => 'accepted'])->assertSessionHasErrors('invitation');
        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('invitations', 0));
        $this->actingAs($guest)->get($url.'/peliculas')->assertNotFound();
        $this->post('/salir');
        $this->post('/acceso', ['email' => $guest->email, 'password' => 'local-test-fixture'])->assertRedirect('/');
        $this->travel(120)->days();
        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->has('invitations', 1)->where('invitations.0.id', $first->id)
            ->where('invitations.0.inviter', $owner->username)->where('sessionUsername', $guest->username));
        $this->patch('/invitaciones/'.$first->id, ['response' => 'rejected'])->assertRedirect();
        $this->patch('/invitaciones/'.$first->id, ['response' => 'accepted'])->assertSessionHasErrors('invitation');
        $this->assertDatabaseMissing('space_user', ['space_id' => $space->id, 'user_id' => $guest->id]);

        $this->actingAs($owner)->post($url.'/invitaciones', ['username' => 'guest']);
        $withdrawn = SpaceInvitation::sole();
        $this->delete($url.'/invitaciones/'.$withdrawn->id)->assertRedirect();
        $this->actingAs($guest)->patch('/invitaciones/'.$withdrawn->id, ['response' => 'accepted'])->assertSessionHasErrors('invitation');
        $this->assertDatabaseMissing('space_user', ['space_id' => $space->id, 'user_id' => $guest->id]);

        $this->actingAs($owner)->post($url.'/invitaciones', ['username' => 'guest']);
        $latest = SpaceInvitation::sole();
        $this->actingAs($guest)->patch('/invitaciones/'.$withdrawn->id, ['response' => 'accepted'])->assertSessionHasErrors('invitation');
        $this->patch('/invitaciones/'.$latest->id, ['response' => 'accepted'])->assertRedirect();
        $this->patch('/invitaciones/'.$latest->id, ['response' => 'accepted'])->assertRedirect();
        $this->assertDatabaseCount('space_user', 2);
        $this->get($url.'/peliculas')->assertOk();
        $this->post($url.'/invitaciones', ['username' => 'stranger'])->assertForbidden();
        $this->delete($url.'/invitaciones/'.$latest->id)->assertForbidden();
        $this->delete($url, ['confirmed' => true])->assertForbidden();
        $this->get('/casa')->assertOk();
        $this->delete($url.'/pertenencia')->assertRedirect('/')->assertSessionMissing('active_space');
        $this->get($url.'/peliculas')->assertNotFound();
        $this->get('/casa')->assertNotFound();
        $this->patch('/invitaciones/'.$latest->id, ['response' => 'accepted'])->assertRedirect();
        $this->assertDatabaseMissing('space_user', ['space_id' => $space->id, 'user_id' => $guest->id]);
        $this->actingAs($owner)->delete($url.'/pertenencia')->assertForbidden();
        $this->post($url.'/invitaciones', ['username' => 'guest'])->assertRedirect();
        $this->assertDatabaseHas('space_invitations', ['space_id' => $space->id, 'user_id' => $guest->id, 'status' => 'pending']);
        $pending = SpaceInvitation::where('status', 'pending')->sole();
        $this->actingAs($guest)->patch('/invitaciones/'.$pending->id, ['response' => 'accepted'])->assertRedirect();
        $this->patch($url, ['name' => 'Sala de cine'])->assertForbidden();
        $this->delete($url.'/miembros/'.$owner->id)->assertForbidden();
        $this->actingAs($owner)->patch($url, ['name' => 'Sala de cine'])->assertRedirect('/sala-de-cine');
        $this->get('/sala-de-cine')->assertInertia(fn (Assert $page) => $page->where('members.0.username', $guest->username));
        $this->delete($url.'/miembros/'.$owner->id)->assertForbidden();
        $this->delete($url.'/miembros/'.$guest->id)->assertRedirect('/sala-de-cine');
        $this->actingAs($guest)->get('/sala-de-cine')->assertNotFound();
        $this->get($url.'/peliculas')->assertNotFound();
    }

    public function test_space_scoping_controls_direct_requests_selection_and_cascade_deletion(): void
    {
        $this->withoutVite();
        $owner = $this->account('owner');
        $other = $this->account('other');
        $first = $this->space($owner, 'Casa');
        $second = $this->space($owner, 'Piso');
        $private = $this->space($other, 'Privado');
        $film = ['title' => 'Alien', 'watched_on' => '2024-01-01', 'tmdb_id' => 42];
        $movie = $first->movies()->create($film);
        $privateMovie = $private->movies()->create($film);
        $movie->ratings()->create(['user_id' => $owner->id, 'score' => 91]);
        $privateMovie->ratings()->create(['user_id' => $other->id, 'score' => 75]);

        $firstUrl = '/espacios/'.$first->id;
        $secondUrl = '/espacios/'.$second->id;
        $privateUrl = '/espacios/'.$private->id;
        $this->post('/acceso', ['email' => $owner->email, 'password' => 'local-test-fixture'])->assertRedirect('/');
        $this->get('/')->assertRedirect('/'.$first->slug);
        $this->get('/'.$first->slug)->assertInertia(fn (Assert $page) => $page
            ->where('activeSpace.id', $first->id)->has('spaces', 2)
            ->where('spaces.0.id', $first->id)->where('spaces.1.id', $second->id));
        $this->put($secondUrl.'/activo')->assertRedirect('/piso');
        $this->get('/piso')->assertInertia(fn (Assert $page) => $page
            ->where('activeSpace.id', $second->id)->has('spaces', 2));
        $this->get('/')->assertRedirect('/'.$first->slug);
        $this->get('/privado')->assertNotFound();
        $this->assertSame('casa-2', $this->space($other, 'Cása')->slug);
        $this->assertSame('acceso-2', $this->space($other, 'Acceso')->slug);
        $this->get('/peliculas')->assertRedirect($secondUrl.'/peliculas');
        $this->get('/peliculas/'.$privateMovie->id)->assertNotFound();
        $this->put($privateUrl.'/activo')->assertNotFound();
        $this->get($privateUrl.'/peliculas')->assertNotFound();
        $this->get($privateUrl.'/peliculas/nueva')->assertNotFound();
        $this->getJson($privateUrl.'/peliculas/catalogo?q=Alien')->assertNotFound();
        $this->get($privateUrl.'/peliculas/'.$privateMovie->id)->assertNotFound();
        $this->post($privateUrl.'/peliculas', $film)->assertNotFound();
        $foreignUrl = $firstUrl.'/peliculas/'.$privateMovie->id;
        $this->get($foreignUrl)->assertNotFound();
        $this->patch($foreignUrl, ['title' => 'Cambio'])->assertNotFound();
        $this->put($foreignUrl.'/valoracion', ['score' => 0, 'note' => null])->assertNotFound();
        $this->delete($foreignUrl, ['confirmed' => true])->assertNotFound();
        $this->from($firstUrl.'/peliculas/nueva')
            ->post($firstUrl.'/peliculas', ['title' => 'Alien', 'release_year' => 1979, 'watched_on' => '2024-01-01', 'candidate_id' => $privateMovie->id])
            ->assertSessionHasErrors('match');
        $this->post($firstUrl.'/peliculas', ['title' => 'Solaris', 'watched_on' => '2024-01-01'])->assertRedirect();
        $this->assertDatabaseHas('movies', ['title' => 'Solaris', 'space_id' => $first->id]);
        $this->get($secondUrl.'/peliculas')->assertInertia(fn (Assert $page) => $page->has('movies', 0));

        $this->delete($firstUrl)->assertSessionHasErrors('confirmed');
        $this->assertDatabaseHas('movies', ['id' => $movie->id]);
        $this->delete($firstUrl, ['confirmed' => true])->assertRedirect('/');
        $this->assertDatabaseMissing('movies', ['id' => $movie->id]);
        $this->assertDatabaseMissing('movie_ratings', ['movie_id' => $movie->id]);
        $this->assertDatabaseHas('movie_ratings', ['movie_id' => $privateMovie->id]);
        $this->assertDatabaseCount('users', 2);
    }

    public function test_drawer_placement_requires_membership_and_accepts_only_valid_slots(): void
    {
        $this->withoutVite();
        $owner = $this->account('owner');
        $member = $this->account('member');
        $space = $this->space($owner, 'Casa');
        $url = '/espacios/'.$space->id.'/cajones/peliculas';

        $this->actingAs($member)->put($url, ['slot' => 4])->assertNotFound();
        $space->members()->attach($member->id);
        $this->put($url, ['slot' => 9])->assertSessionHasErrors('slot');
        $this->put($url, ['slot' => 4])->assertRedirect('/casa');
        $this->get('/casa')->assertInertia(fn (Assert $page) => $page->where('activeSpace.movie_slot', 4));
        $this->put($url, ['slot' => 7])->assertRedirect('/casa');
        $this->assertDatabaseHas('spaces', ['id' => $space->id, 'movie_slot' => 7]);
    }

    public function test_account_settings_require_current_password_and_keep_username_unique(): void
    {
        $this->withoutVite();
        $owner = $this->account('owner');
        $member = $this->account('member');
        $space = $this->space($owner, 'Casa');
        $space->members()->attach($member->id);
        $this->get('/mi/cuenta')->assertRedirect('/acceso');
        $this->actingAs($member)->get('/mi/cuenta')->assertInertia(fn (Assert $page) => $page
            ->component('Account/Account')->missing('spaces'));
        $this->patch('/mi/cuenta', ['username' => 'Nuevo', 'current_password' => 'incorrecta'])
            ->assertSessionHasErrors('current_password');
        $this->patch('/mi/cuenta', ['username' => 'OWNER', 'current_password' => 'local-test-fixture'])
            ->assertSessionHasErrors('username_key');
        $this->patch('/mi/cuenta', [
            'username' => 'Nuevo', 'current_password' => 'local-test-fixture',
            'password' => 'new-test-fixture', 'password_confirmation' => 'new-test-fixture',
        ])->assertRedirect('/mi/cuenta');
        $this->get('/mi/cuenta')->assertInertia(fn (Assert $page) => $page->where('sessionUsername', 'Nuevo'));
        $this->post('/salir');
        $this->post('/acceso', ['email' => $member->email, 'password' => 'new-test-fixture'])->assertRedirect('/');
        $this->delete('/espacios/'.$space->id.'/pertenencia', ['from_account' => true])->assertRedirect('/mi/cuenta');
    }

    public function test_settings_lists_owned_and_shared_shelves_and_returns_after_leaving(): void
    {
        $this->withoutVite();
        $user = $this->account('reader');
        $other = $this->account('other');
        $empty = $this->account('empty');
        $owned = $this->space($user, 'A propia');
        $shared = $this->space($other, 'B compartida');
        $this->space($other, 'C ajena');
        $shared->members()->attach($user);

        $this->actingAs($empty)->get('/mi/configuracion')->assertOk()
            ->assertInertia(fn (Assert $page) => $page->has('spaces', 0));
        $this->actingAs($user)->get('/mi/configuracion')->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Account/ShelfSettings/ShelfSettings')
                ->where('pageMeta.title', 'Configuración · UsTwo')
                ->has('spaces', 2)
                ->where('spaces.0.id', $owned->id)
                ->where('spaces.0.isOwner', true)
                ->where('spaces.1.id', $shared->id)
                ->where('spaces.1.isOwner', false));

        $this->delete('/espacios/'.$owned->id.'/pertenencia', ['from_settings' => true])
            ->assertForbidden()->assertInertiaFlashMissing('actionResult');
        $this->withSession(['active_space' => $shared->id])
            ->delete('/espacios/'.$shared->id.'/pertenencia', ['from_settings' => true])
            ->assertRedirect('/mi/configuracion')
            ->assertSessionMissing('active_space')
            ->assertInertiaFlash('actionResult.action', 'left')
            ->assertInertiaFlash('actionResult.label', 'B compartida');
        $this->get('/mi/configuracion')->assertInertia(fn (Assert $page) => $page
            ->has('spaces', 1)->where('spaces.0.id', $owned->id)
            ->hasFlash('actionResult.id'));
    }

    private function account(string $username): User
    {
        return User::create([
            'name' => $username, 'username' => $username, 'username_key' => $username,
            'email' => $username.'@example.test', 'password' => 'local-test-fixture',
        ]);
    }

    private function space(User $owner, string $name): Space
    {
        $space = Space::create(['name' => $name, 'owner_id' => $owner->id]);
        $space->members()->attach($owner->id);

        return $space;
    }
}
