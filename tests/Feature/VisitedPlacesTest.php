<?php

namespace Tests\Feature;

use App\Models\Place;
use App\Models\Space;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VisitedPlacesTest extends TestCase
{
    use RefreshDatabase;

    private Space $space;
    private Space $other;
    private string $url;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $user = User::create([
            'name' => 'Member', 'username' => 'member', 'username_key' => 'member',
            'email' => 'member@example.test', 'password' => 'test-password',
        ]);
        $this->space = Space::create(['name' => 'Casa', 'owner_id' => $user->id]);
        $this->other = Space::create(['name' => 'Otra', 'owner_id' => $user->id]);
        $this->space->members()->attach($user);
        $this->url = '/espacios/'.$this->space->id.'/sitios';
        $this->actingAs($user);
        Http::preventStrayRequests();
    }

    public function test_suggested_place_names_prefer_establishments_then_street_and_number(): void
    {
        config(['services.geoapify.search_key' => 'test-credential']);
        $results = [
            ['street' => 'Calle Tomás Iglesias Pérez', 'housenumber' => 1, 'name' => ' Hotel Sevilla ',
                'formatted' => 'Calle Tomás Iglesias Pérez, 1, 41018 Sevilla, España', 'lat' => 37.38, 'lon' => -5.97],
            ['street' => 'Calle Cero', 'housenumber' => 0, 'formatted' => 'Calle Cero, 0, Ciudad, País', 'lat' => 38, 'lon' => -5],
            ['name' => '   ', 'street' => 'Calle sin número', 'formatted' => 'Calle sin número, Ciudad, País', 'lat' => 39, 'lon' => -4],
            ['name' => 'Museo', 'formatted' => 'Museo, Ciudad, País', 'lat' => 40, 'lon' => -3],
            ['address_line1' => 'Parque', 'formatted' => 'Parque, Ciudad, País', 'lat' => 41, 'lon' => -2],
        ];
        Http::fake(['api.geoapify.com/v1/geocode/*' => Http::response(['results' => $results])]);
        $route = $this->url.'/buscar?q='.urlencode('Calle Tomás Iglesias Pérez 1 Sevilla');
        $this->getJson($route)->assertOk()->assertJsonCount(5)
            ->assertJsonPath('0.name', 'Hotel Sevilla')
            ->assertJsonPath('0.address', $results[0]['formatted'])
            ->assertJsonPath('0.latitude', 37.38)->assertJsonPath('0.longitude', -5.97)
            ->assertJsonPath('1.name', 'Calle Cero, 0')->assertJsonPath('2.name', 'Calle sin número')
            ->assertJsonPath('3.name', 'Museo')->assertJsonPath('4.name', 'Parque');
        $this->getJson($route)->assertOk()->assertJsonPath('0.name', 'Hotel Sevilla');
        Http::assertSentCount(1);
        $this->getJson($this->url.'/inversa?latitude=37.38&longitude=-5.97')->assertOk()
            ->assertJsonPath('0.name', 'Hotel Sevilla')
            ->assertJsonPath('0.address', $results[0]['formatted']);
        Http::assertSentCount(2);

        $this->post($this->url, ['name' => 'Mi nombre manual, Sevilla', 'mode' => 'manual',
            'latitude' => 37.38, 'longitude' => -5.97, 'list_name' => 'Viajes'])->assertRedirect($this->url);
        $this->assertDatabaseHas('places', ['name' => 'Mi nombre manual, Sevilla']);
    }

    public function test_missing_provider_name_does_not_copy_postcode_city_or_country_into_the_name(): void
    {
        config(['services.geoapify.search_key' => 'test-credential']);
        Http::fake(['api.geoapify.com/v1/geocode/*' => Http::response(['results' => [
            ['formatted' => '41018 Sevilla, España', 'lat' => 37.38, 'lon' => -5.97],
        ]])]);
        $this->getJson($this->url.'/inversa?latitude=37.38&longitude=-5.97')->assertOk()
            ->assertJsonPath('0.name', '')->assertJsonPath('0.address', '41018 Sevilla, España');
    }

    public function test_first_save_creates_a_list_and_visited_place_and_later_lists_can_be_empty(): void
    {
        $this->post($this->url.'/listas', ['name' => 'Vacía'])->assertSessionHasErrors('name');
        $data = ['name' => 'Museo', 'latitude' => 37.88123456, 'longitude' => -4.77, 'mode' => 'manual',
            'list_name' => 'Viajes', 'list_emoji' => '🏛️', 'note' => 'Volver', 'status' => 'pending'];
        $this->post($this->url, $data)->assertRedirect($this->url);
        $this->post($this->url, $data)->assertSessionHasErrors('list_id');
        $this->post($this->url.'/listas', ['name' => 'Cafés'])->assertRedirect($this->url);
        $empty = $this->space->placeLists()->where('name', 'Cafés')->sole();
        $this->get($this->url)->assertInertia(fn (Assert $page) => $page->component('Places/Places')
            ->where('lists.0.name', 'Cafés')->has('lists.0.places', 0)
            ->where('lists.1.name', 'Viajes')->where('lists.1.emoji', '🏛️')
            ->where('lists.1.places.0.status', 'visited')
            ->where('lists.1.places.0.note', 'Volver')->where('lists.1.places.0.latitude', 37.88123456));
        $this->post($this->url, ['mode' => 'map', 'latitude' => 38, 'longitude' => -5, 'list_id' => $empty->id])
            ->assertRedirect($this->url);
        $this->assertDatabaseHas('places', ['place_list_id' => $empty->id, 'name' => '38, -5', 'status' => 'visited']);
    }

    public function test_saved_places_and_optional_notes_are_read_from_the_current_space(): void
    {
        $local = $this->space->placeLists()->create(['name' => 'Viajes']);
        $foreign = $this->other->placeLists()->create(['name' => 'Otra lista']);
        $position = ['latitude' => 38.25, 'longitude' => -5.5, 'status' => 'visited'];
        $local->places()->create($position + ['name' => 'Museo', 'note' => "Primera línea\n<b>Segunda línea</b>"]);
        $local->places()->create(array_replace($position, ['name' => 'Parque', 'latitude' => 39.25]));
        $foreign->places()->create($position + ['name' => 'Otro sitio']);
        $otherUrl = '/espacios/'.$this->other->id.'/sitios';

        $this->get($otherUrl)->assertNotFound();
        $this->other->members()->attach($this->space->owner_id);
        $this->get($this->url)->assertInertia(fn (Assert $page) => $page->has('lists.0.places', 2));
        $this->get($otherUrl)->assertInertia(fn (Assert $page) => $page
            ->has('lists', 1)->has('lists.0.places', 1)->where('lists.0.places.0.name', 'Otro sitio'));
        $this->get($this->url)->assertInertia(fn (Assert $page) => $page
            ->has('lists', 1)->has('lists.0.places', 2)
            ->where('lists.0.places.0.name', 'Parque')
            ->where('lists.0.places.0.note', null)
            ->where('lists.0.places.0.latitude', 39.25)
            ->where('lists.0.places.1.name', 'Museo')
            ->where('lists.0.places.1.note', "Primera línea\n<b>Segunda línea</b>")
            ->where('lists.0.places.1.latitude', 38.25)
            ->where('lists.0.places.1.longitude', -5.5));
    }

    public function test_a_member_can_correct_and_remove_a_saved_place(): void
    {
        $list = $this->space->placeLists()->create(['name' => 'Viajes']);
        $place = $list->places()->create([
            'name' => 'Museo', 'latitude' => 38, 'longitude' => -5,
            'note' => 'Volver', 'status' => 'visited',
        ]);
        $url = $this->url.'/'.$place->id;
        $this->patch($url, ['name' => '', 'latitude' => '1e999', 'longitude' => 181, 'note' => 'Conservar'])
            ->assertSessionHasErrors(['name', 'latitude', 'longitude'])->assertSessionHasInput('note', 'Conservar');
        $this->assertDatabaseHas('places', ['id' => $place->id, 'name' => 'Museo', 'note' => 'Volver']);

        $this->patch($url, ['name' => 'Museo nuevo', 'latitude' => 39, 'longitude' => -6, 'note' => '',
            'status' => 'pending', 'place_list_id' => 999])->assertRedirect($this->url);
        $this->get($this->url)->assertInertia(fn (Assert $page) => $page
            ->where('lists.0.places.0.name', 'Museo nuevo')->where('lists.0.places.0.latitude', 39)
            ->where('lists.0.places.0.longitude', -6)->where('lists.0.places.0.note', null)
            ->where('lists.0.places.0.status', 'visited'));

        $this->delete($url)->assertRedirect($this->url);
        $this->assertModelMissing($place);
        $this->assertModelExists($list);
        $this->get($this->url)->assertInertia(fn (Assert $page) => $page->has('lists.0.places', 0));
    }

    public function test_place_mutations_reject_cross_space_ids_and_accounts_without_membership(): void
    {
        $place = $this->other->placeLists()->create(['name' => 'Otra lista'])->places()->create([
            'name' => 'Otro sitio', 'latitude' => 38, 'longitude' => -5, 'status' => 'visited',
        ]);
        $ownRoute = $this->url.'/'.$place->id;
        $otherRoute = '/espacios/'.$this->other->id.'/sitios/'.$place->id;
        foreach ([$ownRoute, $otherRoute] as $url) {
            $this->patch($url, [])->assertNotFound();
            $this->delete($url)->assertNotFound();
        }
        $this->actingAsGuest();
        $this->patch($otherRoute, [])->assertRedirect('/acceso');
        $this->delete($otherRoute)->assertRedirect('/acceso');
        $this->assertDatabaseHas('places', ['id' => $place->id, 'name' => 'Otro sitio']);
    }

    public function test_a_member_can_edit_and_delete_lists_with_the_confirmed_count(): void
    {
        $member = User::create([
            'name' => 'Guest', 'username' => 'guest', 'username_key' => 'guest',
            'email' => 'guest@example.test', 'password' => 'test-password',
        ]);
        $this->space->members()->attach($member);
        $this->actingAs($member);
        $list = $this->space->placeLists()->create(['name' => 'Viajes']);
        $empty = $this->space->placeLists()->create(['name' => 'Vacía']);
        $place = $list->places()->create([
            'name' => 'Museo', 'latitude' => 38, 'longitude' => -5, 'status' => 'visited',
        ]);
        $url = $this->url.'/listas/'.$list->id;
        $this->patch($url, ['name' => '', 'emoji' => str_repeat('x', 33)])
            ->assertSessionHasErrors(['name', 'emoji']);
        $this->patch($url, ['name' => 'Museos', 'emoji' => '🏛️'])->assertRedirect($this->url);
        $this->get($this->url)->assertInertia(fn (Assert $page) => $page
            ->where('lists.0.name', 'Vacía')
            ->where('lists.1.name', 'Museos')->where('lists.1.emoji', '🏛️')
            ->where('lists.1.places.0.id', $place->id));

        $this->delete($url)->assertSessionHasErrors('confirmed_count');
        $this->delete($url, ['confirmed_count' => 0])->assertSessionHasErrors('confirmed_count');
        $this->assertModelExists($list);
        $this->assertModelExists($place);
        $this->delete($this->url.'/listas/'.$empty->id, ['confirmed_count' => 0])->assertRedirect($this->url);
        $this->assertModelMissing($empty);

        $kept = $this->space->placeLists()->create(['name' => 'Se conserva']);
        $this->delete($url, ['confirmed_count' => 1])->assertRedirect($this->url);
        $this->assertModelMissing($list);
        $this->assertModelMissing($place);
        $this->assertModelExists($kept);
    }

    public function test_list_mutations_reject_cross_space_ids_and_accounts_without_membership(): void
    {
        $foreign = $this->other->placeLists()->create(['name' => 'Privada']);
        $ownRoute = $this->url.'/listas/'.$foreign->id;
        $otherRoute = '/espacios/'.$this->other->id.'/sitios/listas/'.$foreign->id;
        foreach ([$ownRoute, $otherRoute] as $url) {
            $this->patch($url, ['name' => 'Intrusa'])->assertNotFound();
            $this->delete($url, ['confirmed_count' => 0])->assertNotFound();
        }
        $this->actingAsGuest();
        $this->patch($otherRoute, [])->assertRedirect('/acceso');
        $this->delete($otherRoute)->assertRedirect('/acceso');
        $this->assertDatabaseHas('place_lists', ['id' => $foreign->id, 'name' => 'Privada']);
    }

    public function test_failed_delete_keeps_the_place_and_reports_the_error(): void
    {
        $place = $this->space->placeLists()->create(['name' => 'Viajes'])->places()->create([
            'name' => 'Museo', 'latitude' => 38, 'longitude' => -5, 'status' => 'visited',
        ]);
        Place::deleting(function () {
            throw new QueryException('test', 'delete from places', [], new \RuntimeException('Borrado fallido'));
        });

        $this->delete($this->url.'/'.$place->id)
            ->assertSessionHasErrors(['save' => 'No se pudo eliminar el sitio. Inténtalo de nuevo.']);
        $this->assertModelExists($place);
    }

    public function test_invalid_coordinates_and_foreign_lists_cannot_create_places(): void
    {
        $foreign = $this->other->placeLists()->create(['name' => 'Privada']);
        $otherUrl = '/espacios/'.$this->other->id.'/sitios';
        $this->get($otherUrl)->assertNotFound();
        $this->getJson($otherUrl.'/buscar?q=Museo')->assertNotFound();
        $this->post($otherUrl.'/listas', ['name' => 'Intrusa'])->assertNotFound();
        $this->post($otherUrl, [])->assertNotFound();

        $data = ['mode' => 'manual', 'latitude' => 38, 'longitude' => -5, 'name' => 'Sitio'];
        $this->post($this->url, $data + ['list_id' => $foreign->id])->assertSessionHasErrors('list_id');
        $this->post($this->url, $data)->assertSessionHasErrors('list_name');
        $this->post($this->url, array_replace($data, ['latitude' => '1e999', 'longitude' => 181, 'name' => '', 'list_name' => 'Primera']))
            ->assertSessionHasErrors(['latitude', 'longitude', 'name']);
        $this->get($this->url)->assertInertia(fn (Assert $page) => $page->has('lists', 0));
        $this->other->members()->attach($this->space->owner_id);
        $this->get($otherUrl)->assertInertia(fn (Assert $page) => $page
            ->has('lists', 1)->where('lists.0.name', 'Privada'));
        $this->get($this->url)->assertInertia(fn (Assert $page) => $page->has('lists', 0));
        $this->assertDatabaseCount('places', 0);
        $this->assertDatabaseCount('place_lists', 1);
    }

    public function test_failed_first_place_write_rolls_back_the_list_and_reports_the_error(): void
    {
        Place::creating(function () {
            throw new QueryException('test', 'insert into places', [], new \RuntimeException('Escritura fallida'));
        });

        $this->post($this->url, [
            'mode' => 'manual', 'name' => 'Museo', 'latitude' => 38,
            'longitude' => -5, 'list_name' => 'Primera', 'note' => 'Conservar',
        ])->assertSessionHasErrors('save')->assertSessionHasInput('note', 'Conservar');

        $this->assertDatabaseCount('place_lists', 0);
        $this->assertDatabaseCount('places', 0);
    }

    public function test_place_notes_accept_500_reject_501_and_preserve_legacy_notes(): void
    {
        $base = ['name' => 'Museo', 'latitude' => 38, 'longitude' => -5, 'mode' => 'manual', 'list_name' => 'Visitas'];
        $this->post($this->url, $base + ['note' => str_repeat('a', 501)])
            ->assertSessionHasErrors('note')->assertSessionHasInput('note', str_repeat('a', 501));
        $this->assertDatabaseCount('places', 0);
        $this->post($this->url, $base + ['note' => str_repeat('a', 500)])->assertRedirect($this->url);
        $place = Place::sole();
        $route = $this->url.'/'.$place->id;
        $update = ['name' => 'Museo', 'latitude' => 38, 'longitude' => -5];
        $this->patch($route, $update + ['note' => str_repeat('b', 500)])->assertRedirect($this->url);
        $this->patch($route, $update + ['note' => str_repeat('b', 501)])->assertSessionHasErrors('note');
        $this->assertSame(str_repeat('b', 500), $place->fresh()->note);
        $legacy = str_repeat('l', 700);
        $place->update(['note' => $legacy]);
        $this->get($this->url)->assertInertia(fn (Assert $page) => $page->where('lists.0.places.0.note', $legacy));
        $this->patch($route, $update + ['note' => $legacy])
            ->assertSessionHasErrors('note')->assertSessionHasInput('note', $legacy);
        $this->assertSame($legacy, $place->fresh()->note);
    }

    public function test_place_and_list_names_accept_50_and_reject_51(): void
    {
        $base = ['name' => str_repeat('a', 50), 'latitude' => 38, 'longitude' => -5, 'mode' => 'manual', 'list_name' => str_repeat('l', 50)];
        $this->post($this->url, array_replace($base, ['name' => str_repeat('a', 51)]))->assertSessionHasErrors('name');
        $this->post($this->url, array_replace($base, ['list_name' => str_repeat('l', 51)]))->assertSessionHasErrors('list_name');
        $this->post($this->url, $base)->assertRedirect();
        $place = Place::sole();
        $this->patch($this->url.'/'.$place->id, ['name' => str_repeat('b', 51), 'latitude' => 38, 'longitude' => -5])->assertSessionHasErrors('name');
        $this->post($this->url.'/listas', ['name' => str_repeat('n', 51)])->assertSessionHasErrors('name');
        $this->post($this->url.'/listas', ['name' => str_repeat('n', 50)])->assertRedirect();
    }

    public function test_street_search_does_not_ignore_the_requested_postcode(): void
    {
        config(['services.geoapify.search_key' => 'fake-key']);
        Http::fake(['api.geoapify.com/*' => Http::response([
            'query' => ['parsed' => ['street' => 'calle isla tabarca', 'postcode' => '14011']],
            'results' => [
                ['street' => 'Calle Isla Tabarca', 'postcode' => '28035', 'formatted' => 'Calle Isla Tabarca, Madrid', 'lat' => 40, 'lon' => -3],
                ['street' => 'Calle Isla Tabarca', 'postcode' => '14011', 'formatted' => 'Calle Isla Tabarca, Córdoba', 'lat' => 37, 'lon' => -4],
            ],
        ])]);
        $this->getJson($this->url.'/buscar?q='.urlencode('calle isla tabarca, 14011'))
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.address', 'Calle Isla Tabarca, Córdoba');
    }

    public function test_street_search_discards_cities_and_other_streets_without_country_bias(): void
    {
        config(['services.geoapify.search_key' => 'fake-key']);
        $street = ['name' => 'Isla Tabarca', 'street' => 'Calle Isla Tabarca', 'formatted' => 'Calle Isla Tabarca, Córdoba, España', 'lat' => 37.88, 'lon' => -4.8];
        Http::fake(['api.geoapify.com/*' => Http::response([
            'query' => ['parsed' => ['street' => 'calle isla de tabarca']],
            'results' => [
                ['formatted' => 'Córdoba, Colombia', 'lat' => 1, 'lon' => -77],
                $street,
                [...$street, 'street' => 'Calle Isla Mallorca', 'formatted' => 'Calle Isla Mallorca, Córdoba'],
            ],
        ])]);
        $this->getJson($this->url.'/buscar?q='.urlencode('calle isla de tabarca, 14011 Córdoba'))
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.address', $street['formatted']);
        Http::assertSent(fn ($request) => ! isset($request['bias']) && ! isset($request['filter']));
    }

    public function test_search_returns_existing_matches_without_autocomplete_and_caches_them(): void
    {
        config(['services.geoapify.search_key' => 'fake-key']);
        Http::fake(['api.geoapify.com/v1/geocode/search*' => Http::response(['results' => [
            ['formatted' => 'Calle única', 'lat' => 37, 'lon' => -4],
        ]])]);
        $this->getJson($this->url.'/buscar?q=Calle+única')->assertOk()->assertJsonCount(1);
        $this->getJson($this->url.'/buscar?q=Calle+única')->assertOk()->assertJsonCount(1);
        Http::assertSentCount(1);
    }

    public function test_search_provider_errors_are_not_cached(): void
    {
        config(['services.geoapify.search_key' => 'fake-key']);
        Http::fake(['api.geoapify.com/v1/geocode/search*' => Http::sequence()->pushStatus(429)
            ->push(['results' => [['formatted' => 'Reintento', 'lat' => 37, 'lon' => -4]]])]);
        $this->getJson($this->url.'/buscar?q=Reintento')->assertUnprocessable();
        $this->getJson($this->url.'/buscar?q=Reintento')->assertOk()->assertJsonCount(1);
        Http::assertSentCount(2);
    }

    public function test_search_connection_failure_can_be_retried_without_changing_the_address(): void
    {
        config(['services.geoapify.search_key' => 'fake-key']);
        Http::fake(['api.geoapify.com/v1/geocode/search*' => Http::sequence()->pushFailedConnection()
            ->push(['query' => ['parsed' => ['street' => 'grupo naciones', 'postcode' => '41008']],
                'results' => [['street' => 'Grupo Naciones', 'postcode' => '41008', 'formatted' => 'Grupo Naciones, 41, 41008 Sevilla, España', 'lat' => 37.4, 'lon' => -5.96]],
            ])]);
        $route = $this->url.'/buscar?q='.urlencode('grupo Naciones, 41, 41008 Sevilla');
        $this->getJson($route)->assertUnprocessable()->assertJsonValidationErrors('search');
        $this->getJson($route)->assertOk()->assertJsonPath('0.address', 'Grupo Naciones, 41, 41008 Sevilla, España');
        Http::assertSentCount(2);
    }

    public function test_spanish_length_errors_are_readable_for_legacy_notes(): void
    {
        $this->app->setLocale('es');
        $this->post($this->url, ['mode' => 'manual', 'latitude' => 37, 'longitude' => -4, 'name' => 'Prueba', 'list_name' => 'Lista', 'note' => str_repeat('a', 501)])
            ->assertSessionHasErrors(['note' => 'El campo nota no puede superar 500 caracteres.']);
    }

    public function test_search_and_reverse_handle_results_empty_responses_and_provider_errors(): void
    {
        config(['services.geoapify.search_key' => 'fake-key']);
        $result = ['name' => 'Museo', 'formatted' => 'Museo, Córdoba', 'lat' => 37.88, 'lon' => -4.77];
        Http::fake([
            'api.geoapify.com/v1/geocode/search*' => Http::sequence()
                ->push(['results' => [$result]])->push(['results' => []])->push(['results' => []])->pushStatus(429)->pushStatus(503),
            'api.geoapify.com/v1/geocode/autocomplete*' => Http::sequence()
                ->push(['results' => [$result]])->push(['results' => []]),
            'api.geoapify.com/v1/geocode/reverse*' => Http::response(['results' => [$result]]),
        ]);
        $this->getJson($this->url.'/buscar?q=Museo')->assertOk()
            ->assertJsonCount(1)->assertJsonPath('0.name', 'Museo');
        $this->getJson($this->url.'/buscar?q=Muse')->assertOk()->assertJsonPath('0.name', 'Museo');
        $this->getJson($this->url.'/buscar?q=Calle+de+prueba')->assertOk()->assertExactJson([]);
        $this->getJson($this->url.'/buscar?q=Fallo429')->assertUnprocessable()->assertJsonValidationErrors('search');
        $this->getJson($this->url.'/buscar?q=Fallo503')->assertUnprocessable()->assertJsonValidationErrors('search');
        $this->getJson($this->url.'/inversa?latitude=37.88&longitude=-4.77')
            ->assertOk()->assertJsonPath('0.address', 'Museo, Córdoba');
        $this->getJson($this->url.'/inversa?latitude=91&longitude=-4.77')->assertUnprocessable();
    }
}
