<?php

namespace Tests\Feature;

use App\Models\Reading;
use App\Models\Space;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReadingsTest extends TestCase
{
    use RefreshDatabase;

    private function account(string $name = 'angel'): User
    {
        return User::create([
            'name' => $name, 'username' => $name, 'username_key' => $name,
            'email' => $name.'@example.test', 'password' => 'test-password',
        ]);
    }

    private function shelf(string $name, User $member): string
    {
        $space = Space::create(['name' => $name, 'owner_id' => $member->id]);
        $space->members()->attach($member);

        return '/espacios/'.$space->id.'/lecturas';
    }

    private function preview(string $url, string $category, string $id)
    {
        return $this->getJson($url.'/catalogo/ficha?'.http_build_query(compact('category', 'id')))->assertOk();
    }

    private function savedReading(User $member, array $fields = []): array
    {
        $url = $this->shelf('Casa', $member);
        $space = $member->spaces()->firstOrFail();
        $reading = $space->readings()->create($fields + [
            'title' => 'Ficha original',
            'title_key' => 'ficha original',
            'category' => 'manga',
        ]);

        return [$reading, $url, $url.'/'.$reading->id];
    }

    public function test_readings_manual_creation_is_independent_of_catalogs_and_titles_warn(): void
    {
        Http::preventStrayRequests();
        $this->withoutVite();
        $member = $this->account();
        $url = $this->shelf('Casa', $member);
        $other = $this->shelf('Otra', $this->account('ale'));
        $this->get($url)->assertRedirect('/acceso');
        $this->actingAs($member)->get($other)->assertNotFound();
        $this->get($other.'/nueva/books')->assertNotFound();
        $this->get($url.'/nueva/invalid')->assertNotFound();
        $this->get($url.'/nueva/books')->assertInertia(fn (Assert $page) => $page
            ->component('Readings/Create')->where('category', 'books'));
        $this->post($other, ['category' => 'books', 'title' => 'Otro'])->assertNotFound();
        $this->getJson($other.'/catalogo?category=books&q=Otro')->assertNotFound();
        $this->getJson($other.'/catalogo/ficha?category=books&id=OL1W')->assertNotFound();
        $this->from($url)->post($url, ['category' => 'books', 'title' => ' '])->assertSessionHasErrors('title');

        foreach (['books' => 'Harry Potter', 'manga' => 'Naruto', 'comics' => 'Batman #4'] as $category => $title) {
            $response = $this->post($url, compact('category', 'title'));
            if ($category === 'books') {
                $created = Reading::where('title', $title)->sole();
                $response->assertRedirect($url.'/'.$created->id);
                $this->get($url.'/'.$created->id)->assertInertia(fn (Assert $page) => $page
                    ->component('Readings/Detail')->where('reading.title', $title));
            } else {
                $response->assertRedirect($url.'?category='.$category);
                $this->get($url.'?category='.$category)->assertInertia(fn (Assert $page) => $page
                    ->component('Readings/Readings')->where('activeCategory', $category)->where('readings.0.title', $title));
            }
        }
        $duplicateTitle = ['category' => 'books', 'title' => 'HARRY   POTTER'];
        $this->from($url)->post($url, $duplicateTitle)->assertSessionHasErrors('confirm_title');
        $this->assertDatabaseCount('readings', 3);
        $response = $this->post($url, $duplicateTitle + ['confirm_title' => true]);
        $response->assertRedirect($url.'/'.Reading::latest('id')->value('id'));
        $this->get($url)->assertInertia(fn (Assert $page) => $page->component('Readings/Readings')
            ->has('readings', 4)
            ->where('readings.1.category', 'comics')->where('readings.1.title', 'Batman #4')
            ->where('readings.2.category', 'manga')->where('readings.2.cover_url', null)
            ->where('readings.3.category', 'books'));
        $reading = Reading::where('title', 'Batman #4')->firstOrFail();
        $this->get($url.'/'.$reading->id)->assertInertia(fn (Assert $page) => $page
            ->component('Readings/Detail')->where('reading.title', 'Batman #4'));
        $this->get($other.'/'.$reading->id)->assertNotFound();
        $memberWithTwoShelves = $this->shelf('Segunda', $member);
        $this->get($memberWithTwoShelves.'/'.$reading->id)->assertNotFound();
        Http::assertNothingSent();
    }

    public function test_book_and_manga_catalogs_return_the_expected_unit_and_metadata(): void
    {
        $this->withoutVite();
        $member = $this->account();
        $url = $this->shelf('Casa', $member);
        $this->actingAs($member);
        Http::preventStrayRequests();
        Http::fake([
            'openlibrary.org/search.json*' => Http::response(['numFound' => 1, 'docs' => [
                ['key' => '/works/OL1W', 'title' => 'Harry Potter', 'author_name' => ['J. K. Rowling'], 'first_publish_year' => 1997],
            ]]),
            'openlibrary.org/works/OL1W.json' => Http::response([
                'title' => 'Harry Potter', 'description' => ['value' => '<p>Una descripción.</p>'], 'covers' => [12],
                'authors' => [['author' => ['key' => '/authors/OL1A']]],
            ]),
            'api.mangaupdates.com/v1/series/search' => Http::response(['total_hits' => 1, 'results' => [
                ['record' => ['series_id' => 284, 'title' => 'Naruto']],
            ]]),
            'api.mangaupdates.com/v1/series/284' => Http::response([
                'title' => 'Naruto', 'year' => '1999', 'authors' => [['type' => 'Author', 'name' => 'Masashi Kishimoto']],
            ]),
        ]);

        $this->getJson($url.'/catalogo?category=books&q=Harry')->assertOk()->assertJsonPath('items.0.id', 'OL1W');
        $book = $this->preview($url, 'books', 'OL1W')->assertJsonPath('reading.description', 'Una descripción.');
        $response = $this->post($url, ['category' => 'books', 'selection' => $book->json('selection')]);
        $savedBook = Reading::where('external_id', 'OL1W')->sole();
        $response->assertRedirect($url.'/'.$savedBook->id);
        $this->get($url.'/'.$savedBook->id)->assertInertia(fn (Assert $page) => $page
            ->component('Readings/Detail')->where('reading.id', $savedBook->id));
        $this->post($url, ['category' => 'books', 'selection' => $book->json('selection')])
            ->assertSessionHasErrors(['selection' => 'Esta ficha del catálogo ya está guardada en la estantería.']);
        $this->assertDatabaseCount('readings', 1);
        $this->assertDatabaseHas('readings', [
            'provider' => 'open_library', 'record_type' => 'work', 'external_id' => 'OL1W',
            'author' => 'J. K. Rowling', 'publication_date' => '1997',
            'cover_url' => 'https://covers.openlibrary.org/b/id/12-M.jpg?default=false',
        ]);

        $this->getJson($url.'/catalogo?category=manga&q=Naruto')->assertOk()->assertJsonPath('items.0.id', '284');
        $manga = $this->preview($url, 'manga', '284')->assertJsonPath('reading.cover_url', null);
        $this->post($url, ['category' => 'manga', 'selection' => $manga->json('selection')])
            ->assertRedirect($url.'/'.Reading::latest('id')->value('id'));
        $this->assertDatabaseHas('readings', [
            'provider' => 'manga_updates', 'record_type' => 'series', 'external_id' => '284',
            'title' => 'Naruto', 'author' => 'Masashi Kishimoto',
        ]);
    }

    public function test_comics_select_an_issue_and_keep_catalog_id_unique_per_shelf(): void
    {
        config(['services.comic_vine.key' => 'test-credential']);
        Http::preventStrayRequests();
        Http::fake([
            'comicvine.gamespot.com/api/volumes/*' => Http::response(['status_code' => 1, 'results' => [
                ['id' => 796, 'name' => 'Batman', 'start_year' => '1940'],
                ['id' => 91273, 'name' => 'Batman', 'start_year' => '2016', 'publisher' => ['name' => 'DC Comics']],
            ]]),
            'comicvine.gamespot.com/api/issues/*' => Http::response(['status_code' => 1, 'results' => [
                ['id' => 542596, 'name' => 'I Am Gotham Part Four', 'issue_number' => '4', 'volume' => ['name' => 'Batman']],
            ]]),
            'comicvine.gamespot.com/api/issue/4000-542596/*' => Http::response(['status_code' => 1, 'results' => [
                'name' => 'I Am Gotham Part Four', 'issue_number' => '4', 'volume' => ['name' => 'Batman'],
                'cover_date' => '2016-10-31', 'image' => ['original_url' => 'https://example.com/batman.jpg'],
            ]]),
            'comicvine.gamespot.com/api/issue/4000-200/*' => Http::response(['status_code' => 1, 'results' => [
                'name' => 'Recopilatorio', 'issue_number' => '1', 'volume' => ['name' => 'Batman'],
            ]]),
        ]);
        $member = $this->account();
        $url = $this->shelf('Casa', $member);
        $other = $this->shelf('Otra', $member);
        $this->actingAs($member);

        $this->getJson($url.'/catalogo?category=comics&q=Batman')->assertOk()
            ->assertJsonPath('items.1.context', '2016 · DC Comics');
        $this->getJson($url.'/catalogo?category=comics&volume=91273&q=4')->assertOk()
            ->assertJsonPath('items.0.id', '542596');
        Http::assertSent(fn ($request) => str_contains(urldecode($request->url()), 'filter=volume:91273'));
        $selection = $this->preview($url, 'comics', '542596')->assertJsonPath('reading.cover_url', 'https://example.com/batman.jpg')->json('selection');
        $input = ['category' => 'comics', 'selection' => $selection];
        $this->post($url, $input)->assertRedirect($url.'/'.Reading::latest('id')->value('id'));
        $this->from($url)->post($url, $input + ['confirm_title' => true])->assertSessionHasErrors('selection');
        $this->from($other)->post($other, $input)->assertSessionHasErrors('selection');
        $input['selection'] = $this->preview($other, 'comics', '542596')->json('selection');
        $this->post($other, $input)->assertRedirect($other.'/'.Reading::latest('id')->value('id'));
        $this->assertDatabaseCount('readings', 2);

        $collection = $this->preview($url, 'comics', '200')->json('selection');
        $this->post($url, ['category' => 'comics', 'selection' => $collection])
            ->assertRedirect($url.'/'.Reading::latest('id')->value('id'));
        $this->assertDatabaseCount('readings', 3);
        $this->assertDatabaseHas('readings', ['provider' => 'comic_vine', 'record_type' => 'issue', 'external_id' => '200']);
    }

    public function test_direct_catalog_creation_preserves_selection_validation_and_title_confirmation(): void
    {
        Http::preventStrayRequests();
        $member = $this->account();
        $url = $this->shelf('Casa', $member);
        $space = $member->spaces()->sole();
        $this->actingAs($member);

        foreach (['manga' => 'manga_updates', 'comics' => 'comic_vine'] as $category => $provider) {
            $title = 'Lectura '.$category;
            $space->readings()->create(['category' => $category, 'title' => $title, 'title_key' => mb_strtolower($title)]);
            $count = Reading::count();
            $selectionData = [
                'space' => $space->id, 'user' => $member->id, 'expires' => now()->addMinutes(10)->timestamp,
                'reading' => [
                    'category' => $category, 'provider' => $provider,
                    'record_type' => $category === 'manga' ? 'series' : 'issue',
                    'external_id' => '123', 'title' => $title, 'description' => 'Del catálogo',
                ],
            ];
            $sign = fn (array $data) => Crypt::encryptString(json_encode($data, JSON_THROW_ON_ERROR));
            $input = ['category' => $category, 'selection' => $sign($selectionData)];
            $expired = $sign(array_replace($selectionData, ['expires' => now()->subSecond()->timestamp]));
            foreach (['invalid', $expired] as $selection) {
                $this->from($url.'/nueva/'.$category)->post($url, ['category' => $category, 'selection' => $selection])
                    ->assertSessionHasErrors('selection');
                $this->assertDatabaseCount('readings', $count);
            }
            $this->post($url, $input)->assertSessionHasErrors('confirm_title');
            $this->assertDatabaseCount('readings', $count);
            $response = $this->post($url, $input + ['confirm_title' => true]);
            $created = Reading::latest('id')->firstOrFail();
            $response->assertRedirect($url.'/'.$created->id);
            $this->assertSame($category, $created->category);
            $this->assertSame($provider, $created->provider);
            $this->assertSame('Del catálogo', $created->description);
            $this->assertSame(0, $created->ratings()->count());
            $this->assertDatabaseCount('readings', $count + 1);
            $this->post($url, $input + ['confirm_title' => true])->assertSessionHasErrors('selection');
            $this->assertDatabaseCount('readings', $count + 1);
        }
        Http::assertNothingSent();
    }

    public function test_manual_reading_content_is_limited_to_50_and_500(): void
    {
        $member = $this->account();
        $url = $this->shelf('Casa', $member);
        $this->actingAs($member);
        foreach (['books', 'manga', 'comics'] as $category) {
            $title = $category[0].str_repeat('a', 49);
            $this->post($url, ['category' => $category, 'title' => $title.'x'])->assertSessionHasErrors('title');
            $this->post($url, ['category' => $category, 'title' => $title, 'description' => str_repeat('a', 501)])->assertSessionHasErrors('description');
            $this->post($url, ['category' => $category, 'title' => $title, 'description' => str_repeat('a', 500)])->assertRedirect();
            $reading = Reading::where('category', $category)->sole();
            $this->patchMetadata($url.'/'.$reading->id, ['title' => $title.'x'])->assertSessionHasErrors('title');
            $this->patchMetadata($url.'/'.$reading->id, ['description' => str_repeat('a', 501)])->assertSessionHasErrors('description');
            $this->assertSame(500, strlen($reading->fresh()->description));
        }
    }

    public function test_short_book_queries_do_not_reach_the_provider(): void
    {
        $member = $this->account();
        $url = $this->shelf('Casa', $member);
        Http::preventStrayRequests();
        $this->actingAs($member)->getJson($url.'/catalogo?category=books&q=ha')
            ->assertUnprocessable()->assertJsonValidationErrors('q');
        Http::assertNothingSent();
    }

    public function test_partial_book_and_comic_titles_use_partial_provider_queries(): void
    {
        config(['services.comic_vine.key' => 'test-credential']);
        $catalog = app(\App\Services\ReadingCatalog::class);
        Http::preventStrayRequests();
        Http::fake([
            'openlibrary.org/search.json*' => Http::response(['docs' => [], 'numFound' => 0]),
            'comicvine.gamespot.com/api/volumes/*' => Http::response(['status_code' => 1, 'results' => []]),
        ]);
        $catalog->search('books', 'har', 1, null);
        Http::assertSent(fn ($r) => str_contains($r->url(), 'openlibrary.org') && $r['q'] === 'title:(har*)' && ! isset($r['title']));
        $catalog->search('comics', 'spide', 2, null);
        Http::assertSent(fn ($r) => str_contains($r->url(), '/volumes/') && $r['filter'] === 'name:spide' && $r['offset'] === 12);
    }

    public function test_comic_issue_prefix_search_scans_all_provider_pages_and_paginates_matches(): void
    {
        config(['services.comic_vine.key' => 'test-credential']);
        Http::preventStrayRequests();
        Http::fake(['comicvine.gamespot.com/api/issues/*' => function ($request) {
            $start = (int) $request['offset'] + 1;
            $end = min($start + 99, 130);
            return Http::response(['status_code' => 1, 'number_of_total_results' => 130,
                'results' => array_map(fn ($n) => ['id' => $n, 'issue_number' => (string) $n, 'volume' => ['name' => 'Prueba']], range($start, $end)),
            ]);
        }]);
        $catalog = app(\App\Services\ReadingCatalog::class);
        $first = $catalog->search('comics', '1', 1, '98765');
        $this->assertCount(12, $first['items']);
        $this->assertSame(['1','10','11','12','13','14','15','16','17','18','19','100'], array_column($first['items'], 'id'));
        $this->assertTrue($first['hasMore']);
        $second = $catalog->search('comics', '1', 2, '98765');
        $this->assertSame('101', $second['items'][0]['id']);
        $last = $catalog->search('comics', '1', 4, '98765');
        $this->assertSame('125', $last['items'][0]['id']);
        $this->assertFalse($last['hasMore']);
        Http::assertSentCount(2);
    }

    public function test_an_empty_catalog_and_rate_limit_keep_manual_entry_available(): void
    {
        $member = $this->account();
        $url = $this->shelf('Casa', $member);
        $this->actingAs($member);
        Http::fake([
            'openlibrary.org/search.json*' => Http::response(['numFound' => 0, 'docs' => []]),
            'api.mangaupdates.com/*' => Http::response([], 429),
        ]);

        $this->getJson($url.'/catalogo?category=books&q=Nada')->assertOk()
            ->assertExactJson(['items' => [], 'hasMore' => false]);
        $this->getJson($url.'/catalogo?category=manga&q=Naruto')->assertUnprocessable()->assertJsonValidationErrors('catalog');
        $this->post($url, ['category' => 'manga', 'title' => 'Naruto'])->assertRedirect($url.'?category=manga');
    }

    public function test_catalog_failures_log_only_safe_diagnostics_and_preserve_the_public_error(): void
    {
        $member = $this->account();
        $url = $this->shelf('Casa', $member);
        $this->actingAs($member);
        $logger = \Mockery::mock(\Psr\Log\LoggerInterface::class);
        Log::shouldReceive('channel')->with('stderr')->andReturn($logger);
        $cases = [
            ['reason' => 'connection', 'details' => ['curl_code' => 28, 'transport' => ['timings_available' => false]]],
            ['reason' => 'http', 'details' => ['status' => 503]],
            ['reason' => 'http', 'details' => ['status' => 302]],
            ['reason' => 'invalid_response', 'details' => ['status' => 200]],
        ];
        Http::fake(['openlibrary.org/*' => Http::sequence()
            ->pushFailedConnection('cURL error 28: private-query-and-key')
            ->push('private-provider-body', 503)
            ->push('', 302, ['Location' => 'https://example.test/private-query-and-key'])
            ->push('private-provider-body', 200),
        ]);
        foreach ($cases as $case) {
            $logger->shouldReceive('warning')->once()->with('Reading catalog request failed', \Mockery::on(function ($context) use ($case) {
                return $context['host'] === 'openlibrary.org'
                    && $context['reason'] === $case['reason']
                    && is_int($context['elapsed_ms']) && $context['elapsed_ms'] >= 0
                    && array_diff_key($context, array_flip(['host', 'reason', 'elapsed_ms', ...array_keys($case['details'])])) === []
                    && array_intersect_key($context, $case['details']) === $case['details'];
            }));
            $this->getJson($url.'/catalogo/ficha?category=books&id=OL1W')->assertUnprocessable()
                ->assertJsonPath('errors.catalog.0', 'El catálogo no está disponible.');
        }
    }

    public function test_connection_diagnostics_capture_only_numeric_transport_milestones(): void
    {
        $member = $this->account();
        $url = $this->shelf('Casa', $member);
        $this->actingAs($member);
        $logger = \Mockery::mock(\Psr\Log\LoggerInterface::class);
        Log::shouldReceive('channel')->with('stderr')->andReturn($logger);
        $cases = [
            ['namelookup_time' => 0.0, 'connect_time' => 0.0, 'appconnect_time' => 0.0],
            ['namelookup_time' => 0.003, 'connect_time' => 0.0, 'appconnect_time' => 0.0],
            ['namelookup_time' => 0.003, 'connect_time' => 0.04, 'appconnect_time' => 0.0],
            ['namelookup_time' => 0.003, 'connect_time' => 0.04, 'appconnect_time' => 0.1],
        ];
        $queue = $cases;
        Http::fake(function ($request, $options) use (&$queue) {
            $stats = array_shift($queue) + [
                'starttransfer_time' => 0.0, 'total_time' => 3.0,
                'url' => 'https://example.test/private-key-and-query',
                'primary_ip' => '192.0.2.1', 'request_header' => 'private-key-and-query',
            ];
            ($options['on_stats'])(new \GuzzleHttp\TransferStats($request->toPsrRequest(), null, 3.0, 28, $stats));

            return Http::failedConnection('cURL error 28: private-key-and-query')($request);
        });
        foreach ($cases as $case) {
            $expected = [
                'timings_available' => true,
                'dns_completed_ms' => round($case['namelookup_time'] * 1000, 3),
                'tcp_connected_ms' => round($case['connect_time'] * 1000, 3),
                'tls_completed_ms' => round($case['appconnect_time'] * 1000, 3),
                'first_byte_ms' => 0.0, 'total_ms' => 3000.0,
            ];
            $logger->shouldReceive('warning')->once()->with('Reading catalog request failed', \Mockery::on(fn ($context) =>
                $context['transport'] === $expected && $context['curl_code'] === 28
                && ! str_contains(json_encode($context), 'private-key-and-query')
                && ! str_contains(json_encode($context), '192.0.2.1')
            ));
            $this->getJson($url.'/catalogo/ficha?category=books&id=OL1W')->assertUnprocessable()
                ->assertJsonPath('errors.catalog.0', 'El catálogo no está disponible.');
        }
    }

    public function test_save_failure_returns_a_form_error_and_keeps_input(): void
    {
        $member = $this->account();
        $url = $this->shelf('Casa', $member);
        Reading::creating(function (): never {
            throw new QueryException('test', 'insert into readings', [], new \RuntimeException('Test failure'));
        });

        $this->actingAs($member)->from($url)->post($url, ['category' => 'books', 'title' => 'Un libro'])
            ->assertRedirect($url)
            ->assertSessionHasErrors('save')
            ->assertSessionHasInput('title', 'Un libro');
        $this->assertDatabaseCount('readings', 0);
    }

    public function test_a_member_can_edit_a_manual_reading_and_invalid_fields_leave_it_intact(): void
    {
        $member = $this->account();
        [$reading, $url, $entry] = $this->savedReading($member);
        $this->withoutVite();
        $this->actingAs($member)->from($entry)->patchMetadata($entry, [
            'title' => ' ', 'description' => 'Cambio que no debe guardarse',
        ])->assertSessionHasErrors('title');
        $this->assertDatabaseHas('readings', ['id' => $reading->id, 'title' => 'Ficha original', 'description' => null]);

        $this->patchMetadata($entry, [
            'title' => 'Nueva   ficha', 'author' => 'Una autora',
            'publication_date' => '2020-09-14', 'description' => 'Sinopsis nueva',
        ])->assertRedirect($entry);
        $this->get($entry)->assertInertia(fn (Assert $page) => $page
            ->where('reading.title', 'Nueva   ficha')->where('reading.author', 'Una autora')
            ->where('reading.publication_date', '2020-09-14')->where('reading.description', 'Sinopsis nueva'));
        $this->get($url.'?category=manga', [
            'X-Inertia' => 'true',
            'X-Inertia-Version' => \Inertia\Inertia::getVersion(),
            'X-Inertia-Partial-Component' => 'Readings/Readings',
            'X-Inertia-Partial-Data' => 'readings,people',
        ])->assertOk()->assertJsonPath('props.readings.0.title', 'Nueva   ficha');
        $this->from($url)->post($url, ['category' => 'books', 'title' => 'NUEVA FICHA'])
            ->assertSessionHasErrors('confirm_title');
    }

    public function test_manual_metadata_can_be_corrected_and_cleared_in_every_reading_category(): void
    {
        $this->withoutVite();
        foreach (['books', 'manga', 'comics'] as $category) {
            $member = $this->account($category);
            [$reading, $url, $entry] = $this->savedReading($member, ['category' => $category]);
            $reading->ratings()->create(['user_id' => $member->id, 'score' => 70, 'note' => 'Personal']);
            $this->actingAs($member)->from($entry)->patchMetadata($entry, [
                'author' => 'Autora', 'publication_date' => '2020-01-02', 'description' => str_repeat('a', 500),
            ])->assertRedirect($entry);
            $this->assertSame(500, strlen($reading->fresh()->description));
            $this->patchMetadata($entry, ['author' => 'No guardar', 'description' => str_repeat('a', 501)])
                ->assertSessionHasErrors('description');
            $this->assertSame('Autora', $reading->fresh()->author);
            $this->patchMetadata($entry, ['author' => '', 'publication_date' => '', 'description' => ''])->assertRedirect($entry);
            $this->assertNull($reading->fresh()->author);
            $this->assertNull($reading->fresh()->publication_date);
            $this->assertNull($reading->fresh()->description);
            $this->assertSame('Ficha original', $reading->fresh()->title);
            $this->assertNull($reading->fresh()->provider);
            $this->assertSame('Personal', $reading->ratings()->sole()->note);
            $this->get($url.'?category='.$category)->assertInertia(fn (Assert $page) => $page
                ->where('activeCategory', $category)->where('readings.0.id', $reading->id));
        }
    }

    public function test_catalog_readings_accept_only_empty_metadata_and_reject_mixed_changes(): void
    {
        $member = $this->account();
        [$reading, , $entry] = $this->savedReading($member, [
            'author' => 'Autoría importada', 'provider' => 'manga_updates', 'external_id' => '27', 'record_type' => 'series',
        ]);
        $this->actingAs($member)->from($entry)->patchMetadata($entry, [
            'author' => 'Otro autor', 'description' => 'Sinopsis no guardada',
        ])->assertSessionHasErrors('save');
        $this->patchMetadata($entry, ['external_id' => '28'])->assertSessionHasErrors('save');
        $this->patchMetadata($entry, ['title' => 'Título distinto'])->assertSessionHasErrors('save');
        $this->assertDatabaseHas('readings', [
            'id' => $reading->id, 'author' => 'Autoría importada', 'description' => null, 'external_id' => '27',
        ]);
        $this->patchMetadata($entry, ['description' => 'Segunda sinopsis', 'publication_date' => '2021-04-21'])
            ->assertRedirect($entry);
        $this->patchMetadata($entry, ['description' => 'Segunda sinopsis'])->assertRedirect($entry);
        $this->assertDatabaseHas('readings', [
            'id' => $reading->id, 'description' => 'Segunda sinopsis', 'publication_date' => '2021-04-21',
            'provider' => 'manga_updates', 'record_type' => 'series', 'external_id' => '27',
        ]);
    }

    public function test_a_reading_without_external_id_keeps_its_catalog_origin_and_edit_rules(): void
    {
        $this->withoutVite();
        $member = $this->account();
        [$reading, , $entry] = $this->savedReading($member, [
            'provider' => 'open_library', 'record_type' => 'work', 'author' => 'Autoría importada',
        ]);

        $this->actingAs($member)->get($entry)->assertInertia(fn (Assert $page) => $page
            ->component('Readings/Detail')
            ->where('reading.provider', 'open_library')->where('reading.external_id', null));
        $this->from($entry)->patchMetadata($entry, ['author' => 'Cambio', 'description' => 'No se guarda'])
            ->assertSessionHasErrors('save');
        $this->assertDatabaseHas('readings', ['id' => $reading->id, 'author' => 'Autoría importada', 'description' => null]);
        $this->patchMetadata($entry, ['description' => 'Sinopsis añadida'])->assertRedirect($entry);
        $this->assertDatabaseHas('readings', [
            'id' => $reading->id, 'provider' => 'open_library', 'record_type' => 'work',
            'external_id' => null, 'description' => 'Sinopsis añadida',
        ]);
        $other = $this->shelf('Otra', $member).'/'.$reading->id;
        $this->get($other)->assertNotFound();
        $this->patchMetadata($other, ['description' => 'Otro cambio'])->assertNotFound();
    }

    public function test_filling_catalog_fields_rejects_a_conflicting_write_without_partial_changes(): void
    {
        $member = $this->account();
        [$reading, , $entry] = $this->savedReading($member, ['provider' => 'manga_updates']);
        $interleaved = false;
        DB::connection()->beforeExecuting(function ($sql) use (&$interleaved, $reading): void {
            if (! $interleaved && str_starts_with($sql, 'update "readings"')) {
                $interleaved = true;
                Reading::whereKey($reading->id)->update(['author' => 'Otra persona', 'metadata_version' => 1]);
            }
        });

        $this->actingAs($member)->from($entry)->patchMetadata($entry, [
            'author' => 'Mi autor', 'description' => 'Sinopsis no guardada',
        ])->assertSessionHasErrors('save');
        $this->assertTrue($interleaved);
        $this->assertDatabaseHas('readings', ['id' => $reading->id, 'author' => 'Otra persona', 'description' => null]);
    }

    public function test_deletion_requires_confirmation_and_both_mutations_are_shelf_scoped(): void
    {
        $member = $this->account();
        [$reading, $url, $entry] = $this->savedReading($member, ['category' => 'comics']);
        $other = $this->shelf('Otra', $member).'/'.$reading->id;
        $this->patchMetadata($entry, ['title' => 'Otro'])->assertRedirect('/acceso');
        $this->delete($entry, ['confirmed' => true])->assertRedirect('/acceso');
        $this->actingAs($this->account('ale'))->patchMetadata($entry, ['title' => 'Otro'])->assertNotFound();
        $this->delete($entry, ['confirmed' => true])->assertNotFound();
        $this->actingAs($member)->patchMetadata($other, ['title' => 'Otro'])->assertNotFound();
        $this->delete($other, ['confirmed' => true])->assertNotFound();
        $this->from($entry)->delete($entry, ['confirmed' => false])->assertSessionHasErrors('confirmed');
        $this->assertDatabaseHas('readings', ['id' => $reading->id, 'title' => 'Ficha original']);

        $this->withoutVite();
        $this->delete($entry, ['confirmed' => true])->assertRedirect($url.'?category=comics');
        $this->get($url.'?category=comics')->assertInertia(fn (Assert $page) => $page
            ->where('activeCategory', 'comics')->has('readings', 0));
        $this->get($entry)->assertNotFound();
    }

    public function test_database_errors_preserve_the_reading_and_return_form_errors(): void
    {
        $member = $this->account();
        [$reading, , $entry] = $this->savedReading($member);
        DB::connection()->beforeExecuting(function ($sql): void {
            if (str_starts_with($sql, 'update "readings"') || str_starts_with($sql, 'delete from "readings"')) {
                throw new QueryException('test', $sql, [], new \RuntimeException('Test failure'));
            }
        });

        $this->actingAs($member)->from($entry)->patchMetadata($entry, ['title' => 'Cambio'])
            ->assertRedirect($entry)->assertSessionHasErrors('save')->assertSessionHasInput('title', 'Cambio');
        $this->delete($entry, ['confirmed' => true])->assertRedirect($entry)->assertSessionHasErrors('delete');
        $this->assertDatabaseHas('readings', ['id' => $reading->id, 'title' => 'Ficha original']);
    }

    public function test_reading_ratings_are_personal_and_visible_to_current_members(): void
    {
        $this->withoutVite();
        $owner = $this->account();
        [$reading, $url, $entry] = $this->savedReading($owner);
        $member = $this->account('ale');
        $space = $owner->spaces()->firstOrFail();
        $space->members()->attach($member);
        $other = $space->readings()->create(['category' => 'manga', 'title' => 'Otra', 'title_key' => 'otra']);
        $ratingUrl = $entry.'/valoracion';

        $this->actingAs($owner)->put($ratingUrl, ['score' => 100, 'note' => 'Primera'])->assertRedirect($url.'?category=manga');
        $this->actingAs($member)->put($ratingUrl, ['score' => 0, 'note' => 'Nota de Ale'])->assertRedirect($url.'?category=manga');
        $this->actingAs($owner)->put($ratingUrl, ['score' => 86, 'note' => 'Nota actualizada'])->assertRedirect($url.'?category=manga');
        $this->assertDatabaseCount('reading_ratings', 2);
        $this->assertDatabaseMissing('reading_ratings', ['reading_id' => $other->id]);

        foreach ([$owner, $member] as $viewer) {
            $this->actingAs($viewer)->get($entry)->assertInertia(fn (Assert $page) => $page
                ->where('viewerId', $viewer->id)->has('reading.ratings', 2)
                ->where('reading.ratings', fn ($ratings) => $ratings->keyBy('user_id')[$owner->id]['note'] === 'Nota actualizada'
                    && $ratings->keyBy('user_id')[$member->id]['note'] === 'Nota de Ale'));
        }
        $this->get($url.'?category=manga', [
            'X-Inertia' => 'true',
            'X-Inertia-Version' => \Inertia\Inertia::getVersion(),
            'X-Inertia-Partial-Component' => 'Readings/Readings',
            'X-Inertia-Partial-Data' => 'readings,people',
        ])->assertOk()->assertJsonPath('props.readings.0.ratings', [])
            ->assertJsonFragment(['reading_id' => $reading->id, 'user_id' => $member->id, 'score' => 0])
            ->assertJsonMissingPath('props.readings.1.ratings.0.note');

        $space->members()->detach($member);
        $this->get($entry)->assertNotFound();
        $this->actingAs($owner)->get($entry)->assertInertia(fn (Assert $page) => $page
            ->has('reading.ratings', 1)->where('reading.ratings.0.user_id', $owner->id));
        $this->get($url)->assertInertia(fn (Assert $page) => $page
            ->has('readings.1.ratings', 1)->where('readings.1.ratings.0.user_id', $owner->id));
        $this->delete($entry, ['confirmed' => true])->assertRedirect($url.'?category=manga');
        $this->assertDatabaseCount('reading_ratings', 0);
    }

    public function test_reading_rating_validation_and_permissions_keep_existing_values(): void
    {
        $owner = $this->account();
        [$reading, $url, $entry] = $this->savedReading($owner, ['category' => 'books']);
        $stranger = $this->account('ale');
        $ratingUrl = $entry.'/valoracion';
        $other = $this->shelf('Otra', $owner).'/'.$reading->id.'/valoracion';
        $input = ['score' => 42, 'note' => str_repeat('a', 500)];

        $this->put($ratingUrl, $input)->assertRedirect('/acceso');
        $this->actingAs($stranger)->put($ratingUrl, $input)->assertNotFound();
        $this->actingAs($owner)->put($other, $input)->assertNotFound();
        $this->from($entry)->put($ratingUrl, $input)->assertRedirect($url.'?category=books');
        $this->put($ratingUrl, $input + ['user_id' => $stranger->id])->assertSessionHasErrors('user_id');
        foreach ([-1, 101, 4.5] as $score) {
            $this->put($ratingUrl, ['score' => $score, 'note' => null])->assertSessionHasErrors('score');
        }
        $this->put($ratingUrl, ['score' => null, 'note' => str_repeat('a', 501)])->assertSessionHasErrors('note');
        $this->assertDatabaseHas('reading_ratings', ['reading_id' => $reading->id, 'user_id' => $owner->id] + $input);
        $legacy = str_repeat('l', 3000);
        $reading->ratings()->where('user_id', $owner->id)->update(['note' => $legacy]);
        $this->get($entry)->assertInertia(fn (Assert $page) => $page->where('reading.ratings.0.note', $legacy));
        $this->put($ratingUrl, ['score' => 80, 'note' => $legacy])
            ->assertSessionHasErrors('note')->assertSessionHasInput('note', $legacy);
        $this->assertDatabaseHas('reading_ratings', ['reading_id' => $reading->id, 'score' => 42, 'note' => $legacy]);
        $this->put($ratingUrl, ['score' => null, 'note' => null])->assertRedirect($url.'?category=books');
        $this->assertDatabaseHas('reading_ratings', ['reading_id' => $reading->id, 'user_id' => $owner->id, 'score' => null, 'note' => null]);

        $comic = $owner->spaces()->whereKey($reading->space_id)->firstOrFail()->readings()
            ->create(['category' => 'comics', 'title' => 'Cómic de prueba', 'title_key' => 'cómic de prueba']);
        $this->put($url.'/'.$comic->id.'/valoracion', ['score' => 75, 'note' => null])
            ->assertRedirect($url.'?category=comics');
    }

    public function test_every_reading_category_preserves_both_authors_when_metadata_requests_include_personal_fields(): void
    {
        $this->withoutVite();
        foreach (['books', 'manga', 'comics'] as $category) {
            foreach ([false, true] as $catalog) {
                $suffix = $category.($catalog ? 'catalog' : 'manual');
                $owner = $this->account($suffix);
                $member = $this->account($suffix.'other');
                [$reading, $url, $entry] = $this->savedReading($owner, [
                    'category' => $category, 'provider' => $catalog ? 'open_library' : null,
                ]);
                $space = $owner->spaces()->firstOrFail();
                $space->members()->attach($member);
                foreach ([$owner, $member] as $author) {
                    $this->actingAs($author)->put($entry.'/valoracion', ['score' => 75, 'note' => $author->name])
                        ->assertRedirect($url.'?category='.$category);
                }
                $expected = $reading->ratings()->orderBy('user_id')->get(['user_id', 'score', 'note'])->toArray();
                $this->patchMetadata($entry, ['author' => 'Autoría', 'score' => 1, 'note' => 'Manipulada', 'user_id' => $owner->id])
                    ->assertSessionHasErrors('save');
                $this->assertNull($reading->fresh()->author);
                $this->patchMetadata($entry, ['author' => 'Autoría'])->assertRedirect($entry);
                $this->assertSame($expected, $reading->ratings()->orderBy('user_id')->get(['user_id', 'score', 'note'])->toArray());
                $this->put($entry.'/valoracion', ['score' => 10, 'note' => 'Manipulada', 'user_id' => $owner->id])
                    ->assertSessionHasErrors('user_id');
                $this->put($entry.'/valoracion', ['score' => 80, 'note' => 'Propia', 'id' => $reading->ratings()->where('user_id', $owner->id)->value('id')])
                    ->assertRedirect($url.'?category='.$category);
                $this->assertSame(2, $reading->ratings()->count());
                $this->assertSame($owner->name, $reading->ratings()->where('user_id', $owner->id)->sole()->note);
                $this->assertSame('Propia', $reading->ratings()->where('user_id', $member->id)->sole()->note);
                $this->get($entry)->assertInertia(fn (Assert $page) => $page
                    ->where('viewerId', $member->id)->has('reading.ratings', 2));
                $crossed = $this->shelf('Otra', $owner).'/'.$reading->id.'/valoracion';
                $this->actingAs($owner)->put($crossed, ['score' => 1, 'note' => 'Ajena'])->assertNotFound();
                $this->assertSame($owner->name, $reading->ratings()->where('user_id', $owner->id)->sole()->note);
            }
        }
    }

    public function test_reading_rating_write_failure_keeps_the_previous_rating_and_input(): void
    {
        $owner = $this->account();
        [$reading, , $entry] = $this->savedReading($owner);
        $reading->ratings()->create(['user_id' => $owner->id, 'score' => 65, 'note' => 'Anterior']);
        DB::connection()->beforeExecuting(function ($sql): void {
            if (str_starts_with($sql, 'insert into "reading_ratings"')) {
                throw new QueryException('test', $sql, [], new \RuntimeException('Test failure'));
            }
        });

        $this->actingAs($owner)->from($entry)
            ->put($entry.'/valoracion', ['score' => 80, 'note' => 'Borrador'])
            ->assertRedirect($entry)->assertSessionHasErrors('save')->assertSessionHasInput('note', 'Borrador');
        $this->assertDatabaseHas('reading_ratings', ['reading_id' => $reading->id, 'score' => 65, 'note' => 'Anterior']);
    }
}
