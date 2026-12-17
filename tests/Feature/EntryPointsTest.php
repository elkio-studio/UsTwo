<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EntryPointsTest extends TestCase
{
    public function test_unknown_html_pages_return_the_custom_404_without_a_database(): void
    {
        $this->withoutVite();

        $this->get('/pagina-inexistente/404')
            ->assertNotFound()
            ->assertHeaderMissing('Location')
            ->assertInertia(fn (Assert $page) => $page->component('Errors/NotFound'));
        $this->head('/pagina-inexistente/404')->assertNotFound()->assertContent('');

        $this->assertSame([], DB::getConnections());
    }

    public function test_json_and_api_errors_keep_their_json_contract(): void
    {
        $this->withoutVite();

        $this->getJson('/pagina-inexistente/404')
            ->assertNotFound()->assertJsonStructure(['message'])->assertJsonMissingPath('component');
        $this->get('/api/pagina-inexistente')
            ->assertNotFound()->assertJsonStructure(['message'])->assertJsonMissingPath('component');

        $this->assertSame([], DB::getConnections());
    }

    public function test_inertia_404_preserves_the_asset_version_and_subsequent_navigation(): void
    {
        $this->withoutVite();
        $page = $this->get('/acceso')->viewData('page');
        $headers = [
            'Accept' => 'text/html, application/xhtml+xml',
            'X-Inertia' => 'true',
            'X-Requested-With' => 'XMLHttpRequest',
            'X-Inertia-Version' => $page['version'] ?? '',
        ];

        $this->get('/pagina-inexistente/404', $headers)
            ->assertNotFound()->assertHeader('X-Inertia', 'true')
            ->assertJsonPath('component', 'Errors/NotFound')
            ->assertJsonPath('version', $page['version']);
        $this->get('/acceso', $headers)->assertOk()->assertJsonPath('component', 'Login/Login');
    }

    public function test_custom_404_does_not_replace_authentication_other_errors_or_mutations(): void
    {
        $this->withoutVite();
        foreach (['/mi/cuenta', '/mi/configuracion', '/creditos', '/ayuda-e-informacion', '/estanteria-privada'] as $url) {
            $this->get($url)->assertRedirect('/acceso');
        }

        Route::get('/__test-errors/{status}', fn (int $status) => abort($status));
        foreach ([401, 403, 405, 500] as $status) {
            $this->get('/__test-errors/'.$status)->assertStatus($status);
        }
        $this->post('/pagina-inexistente/404')->assertNotFound()->assertDontSee('Errors/NotFound');
    }

    public function test_login_page_contains_the_expected_inertia_component(): void
    {
        $this->withoutVite();

        $this->get('/acceso')
            ->assertOk()
            ->assertSee('lang="es"', false)
            ->assertInertia(fn (Assert $page) => $page->component('Login/Login'));

        $this->assertSame([], DB::getConnections());
    }

    public function test_inertia_requests_receive_json_without_opening_database_connections(): void
    {
        $this->withoutVite();
        $initialPage = $this->get('/acceso')->assertOk()->viewData('page');

        $this->get('/acceso', [
            'X-Inertia' => 'true',
            'X-Requested-With' => 'XMLHttpRequest',
            'X-Inertia-Version' => $initialPage['version'] ?? '',
        ])
            ->assertOk()
            ->assertHeader('X-Inertia', 'true')
            ->assertJsonPath('component', 'Login/Login')
            ->assertJsonPath('url', '/acceso');

        $this->assertSame([], DB::getConnections());
    }

    public function test_technical_health_route_works_without_a_database(): void
    {
        $this->get('/up')->assertOk();

        $this->assertSame([], DB::getConnections());
        $this->assertSame('sync', config('queue.default'));
    }
}
