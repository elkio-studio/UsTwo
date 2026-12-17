<?php

namespace Tests\Feature;

use App\Support\PageMetadata;
use DOMDocument;
use DOMXPath;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PageMetadataTest extends TestCase
{
    private function context(int $id = 1, string $text = 'Alien'): array
    {
        return ['space' => ['id' => $id, 'name' => $text], 'entry' => ['id' => $id, 'title' => $text]];
    }

    public static function pages(): array
    {
        return [
            'login' => ['login', 'Iniciar sesión · UsTwo', 'Accede a tu cuenta para volver a tus estanterías y a las colecciones que compartes en UsTwo.'],
            'register' => ['register', 'Crear cuenta · UsTwo', 'Crea tu cuenta en UsTwo para organizar colecciones y compartir estanterías.'],
            'home' => ['home', 'Tus estanterías · UsTwo', 'Reúne tus películas, series, lecturas, sitios y deseos en estanterías compartidas y elige cuál quieres abrir.'],
            'shelf' => ['shelf', 'Casa · UsTwo', 'Abre los cajones de Casa para consultar películas, series, lecturas, sitios y deseos de este espacio.'],
            'account' => ['account', 'Mi cuenta · UsTwo', 'Gestiona los datos de tu cuenta y tu participación en las estanterías compartidas de UsTwo.'],
            'credits' => ['credits', 'Créditos · UsTwo', 'Consulta la atribución a TMDB y la información sobre el catálogo de películas y series utilizado por UsTwo.'],
            'helpInformation' => ['helpInformation', 'Ayuda e información · UsTwo', 'Página de ayuda e información de UsTwo, actualmente en preparación.'],
            'settings' => ['settings', 'Configuración · UsTwo', 'Gestiona tus estanterías propias y compartidas en UsTwo.'],
            'movies' => ['movies', 'Películas · UsTwo', 'Consulta las películas de Casa, sus portadas y las puntuaciones de quienes comparten la colección.'],
            'movieCreate' => ['movieCreate', 'Añadir película · UsTwo', 'Busca una película en el catálogo o añádela manualmente a Casa para guardar cuándo la viste.'],
            'movie' => ['movie', 'Alien · Película · UsTwo', 'Consulta la ficha de Alien, su sinopsis, la fecha de visionado y las valoraciones de esta colección.'],
            'series' => ['series', 'Series · UsTwo', 'Revisa las series guardadas en Casa, sus fichas y las puntuaciones de las personas del espacio.'],
            'seriesCreate' => ['seriesCreate', 'Añadir serie · UsTwo', 'Encuentra una serie o introdúcela manualmente en Casa para incorporarla a vuestra colección.'],
            'seriesEntry' => ['seriesEntry', 'Alien · Serie · UsTwo', 'Revisa la sinopsis de Alien, sus datos de estreno y las valoraciones guardadas en la estantería.'],
            'readings' => ['readings', 'Lecturas · UsTwo', 'Explora los libros, manga y cómics de Casa, con sus portadas, fichas y puntuaciones compartidas.'],
            'bookCreate' => ['bookCreate', 'Añadir libro · UsTwo', 'Busca un libro por su título o completa sus datos manualmente para añadirlo a las lecturas de Casa.'],
            'mangaCreate' => ['mangaCreate', 'Añadir manga · UsTwo', 'Encuentra un manga en el catálogo o crea su ficha manual para guardarlo en las lecturas de Casa.'],
            'comicCreate' => ['comicCreate', 'Añadir cómic · UsTwo', 'Localiza una colección de cómics y su número o registra un cómic manualmente en Casa.'],
            'book' => ['book', 'Alien · Libro · UsTwo', 'Consulta Alien, su autor, fecha de publicación, descripción y las puntuaciones de quienes comparten la lectura.'],
            'manga' => ['manga', 'Alien · Manga · UsTwo', 'Revisa la portada y los datos de Alien, junto con las valoraciones y notas guardadas en vuestra colección.'],
            'comic' => ['comic', 'Alien · Cómic · UsTwo', 'Encuentra la información de Alien, su publicación y las valoraciones compartidas sobre este número.'],
            'places' => ['places', 'Sitios · UsTwo', 'Explora en el mapa los sitios de Casa y organiza los lugares que queréis recordar en vuestras listas.'],
            'wishes' => ['wishes', 'Deseos · UsTwo', 'Organiza los deseos de Casa en listas con enlaces, precios y estados para seguir lo que queréis conseguir.'],
            'wishCreate' => ['wishCreate', 'Añadir deseo · UsTwo', 'Guarda un nuevo deseo en Casa con su nombre, enlace, precio y la lista en la que quieres incluirlo.'],
            'wishEdit' => ['wishEdit', 'Editar Alien · UsTwo', 'Actualiza el nombre, enlace, precio y lista de Alien, conservando su autoría dentro de la estantería.'],
            'notFound' => ['notFound', 'Página no encontrada · UsTwo', 'No encontramos la página que buscas; puedes volver al inicio o acceder a tu cuenta y a los créditos de UsTwo.'],
        ];
    }

    #[DataProvider('pages')]
    public function test_the_approved_table_is_resolved(string $key, string $title, string $description): void
    {
        $meta = PageMetadata::make($key, ['space' => ['id' => 1, 'name' => 'Casa'], 'entry' => ['id' => 1, 'title' => 'Alien']]);
        $this->assertSame($title, $meta['title']);
        $this->assertSame($description, $meta['description']);
        $this->assertLessThanOrEqual(60, mb_strlen($meta['title']));
        $this->assertLessThanOrEqual(155, mb_strlen($meta['description']));
    }

    public function test_long_and_repeated_names_stay_bounded_without_generated_codes(): void
    {
        foreach (array_keys(self::pages()) as $key) {
            foreach (['', str_repeat('Un nombre largo ', 80), str_repeat("👩‍👩‍👧‍👦é漢字", 90)] as $text) {
                $meta = PageMetadata::make($key, $this->context(1, $text));
                $this->assertLessThanOrEqual(60, mb_strlen($meta['title']), $key);
                $this->assertLessThanOrEqual(155, mb_strlen($meta['description']), $key);
                $this->assertTrue(mb_check_encoding($meta['title'], 'UTF-8'));
                $this->assertStringEndsWith(' · UsTwo', $meta['title']);
                $this->assertSame($meta, PageMetadata::make($key, $this->context(PHP_INT_MAX, $text)));
            }
        }
        $this->assertSame('Series · UsTwo', PageMetadata::make('series', $this->context(1, 'Casa'))['title']);
        $this->assertSame('Series · UsTwo', PageMetadata::make('series', $this->context(2, 'Otra estantería'))['title']);
        $this->assertSame('Series · UsTwo', PageMetadata::make('series')['title']);
        $this->assertSame(
            'Revisa las series guardadas en Casa, sus fichas y las puntuaciones de las personas del espacio.',
            PageMetadata::make('series', $this->context(1, 'Casa'))['description'],
        );
    }

    public function test_truncation_ends_at_a_grapheme_boundary(): void
    {
        $text = str_repeat("👩‍👩‍👧‍👦é漢", 60);
        $title = PageMetadata::make('shelf', $this->context(1, $text))['title'];
        $shown = mb_substr($title, 0, -mb_strlen(' · UsTwo'));
        $this->assertStringEndsWith('…', $shown);
        $shown = mb_substr($shown, 0, -1);
        preg_match_all('/\\X/u', $text, $matches);
        $prefixes = [''];
        $prefix = '';
        foreach ($matches[0] as $grapheme) {
            $prefix .= $grapheme;
            $prefixes[] = $prefix;
        }
        $this->assertContains($shown, $prefixes);
    }

    public function test_zero_is_a_valid_name_and_not_a_missing_value(): void
    {
        $this->assertSame('0 · UsTwo', PageMetadata::make('shelf', $this->context(1, '0'))['title']);
        $this->assertSame('0 · Película · UsTwo', PageMetadata::make('movie', $this->context(1, '0'))['title']);
    }

    public function test_public_html_and_inertia_share_one_escaped_metadata_pair_without_database_queries(): void
    {
        $this->withoutVite();
        foreach (['/acceso' => 200, '/pagina-inexistente/404' => 404] as $url => $status) {
            $response = $this->get($url)->assertStatus($status);
            $page = $response->viewData('page');
            $html = new DOMDocument;
            @$html->loadHTML($response->getContent());
            $xpath = new DOMXPath($html);
            $this->assertSame(1, $xpath->query('//title')->length);
            $this->assertSame(1, $xpath->query('//meta[@name="description"]')->length);
            $this->assertSame($page['props']['pageMeta']['title'], $xpath->query('//title')->item(0)->textContent);
            $this->assertSame($page['props']['pageMeta']['description'], $xpath->query('//meta[@name="description"]')->item(0)->getAttribute('content'));
            $this->get($url, ['Accept' => 'text/html', 'X-Inertia' => 'true', 'X-Requested-With' => 'XMLHttpRequest', 'X-Inertia-Version' => $page['version'] ?? ''])
                ->assertStatus($status)->assertJsonPath('props.pageMeta', $page['props']['pageMeta']);
        }
        $this->get('/acceso')->assertInertia(fn ($page) => $page->where('registrationMeta', PageMetadata::make('register')));
        $this->assertSame([], DB::getConnections());
    }
}
