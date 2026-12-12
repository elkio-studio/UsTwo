<?php

namespace Tests\Feature;

use Tests\TestCase;

class CrawlerPolicyTest extends TestCase
{
    private const PUBLIC_PATHS = [
        '/acceso', '/acceso?registro=1', '/build/assets/app-example.js',
        '/favicon.svg', '/favicon.ico', '/apple-touch-icon.png',
        '/og-image.jpg', '/tmdb.svg', '/robots.txt', '/sitemap.xml',
    ];

    private const PRIVATE_PATHS = [
        '/', '/mi/cuenta', '/creditos', '/espacios/1/peliculas',
        '/nuestra-estanteria', '/api/ejemplo', '/acceso/privado',
        '/registro', '/invitaciones/1', '/up', '/index.php', '/hot',
    ];

    public function test_search_and_user_agents_can_only_crawl_public_paths(): void
    {
        foreach (['Googlebot', 'bingbot', 'OAI-SearchBot', 'Claude-SearchBot',
            'ChatGPT-User', 'Claude-User', 'OtherBot'] as $agent) {
            foreach (self::PUBLIC_PATHS as $path) {
                $this->assertTrue($this->isAllowed($agent, $path), "$agent $path");
            }
            foreach (self::PRIVATE_PATHS as $path) {
                $this->assertFalse($this->isAllowed($agent, $path), "$agent $path");
                $this->assertFalse($this->isAllowed($agent, $path.'?test=1'), "$agent $path query");
            }
        }
    }

    public function test_training_agents_cannot_crawl_even_public_resources(): void
    {
        foreach (['GPTBot', 'ClaudeBot'] as $agent) {
            foreach (array_merge(self::PUBLIC_PATHS, self::PRIVATE_PATHS) as $path) {
                $this->assertFalse($this->isAllowed($agent, $path), "$agent $path");
            }
        }
    }

    public function test_sitemap_only_announces_the_public_canonical_login_page(): void
    {
        $robots = file_get_contents(public_path('robots.txt'));
        preg_match_all('/^Sitemap:\h*(\S+)\r?$/m', $robots, $matches);
        $this->assertSame(['https://ustwo-46og.onrender.com/sitemap.xml'], $matches[1]);

        $xml = simplexml_load_file(public_path('sitemap.xml'));
        $this->assertNotFalse($xml);
        $this->assertSame('urlset', $xml->getName());
        $xml->registerXPathNamespace('s', 'http://www.sitemaps.org/schemas/sitemap/0.9');
        $this->assertSame(['https://ustwo-46og.onrender.com/acceso'],
            array_map(fn ($loc) => (string) $loc, $xml->xpath('/s:urlset/s:url/s:loc')));
        $this->assertCount(1, $xml->xpath('/s:urlset/s:url'));
    }

    public function test_individual_public_resource_exceptions_exist(): void
    {
        foreach (['favicon.svg', 'favicon.ico', 'apple-touch-icon.png',
            'og-image.jpg', 'tmdb.svg', 'robots.txt', 'sitemap.xml'] as $file) {
            $this->assertFileExists(public_path($file));
            $this->assertFalse($this->isAllowed('Googlebot', '/'.$file.'/private'));
        }
    }

    public function test_private_pages_still_require_authentication(): void
    {
        foreach (['/', '/mi/cuenta', '/creditos', '/nuestra-estanteria',
            '/espacios/1/peliculas'] as $path) {
            $this->get($path)->assertRedirect('/acceso');
        }
    }

    /** Evaluate only the directive syntax used by this project's static file. */
    private function isAllowed(string $agent, string $path): bool
    {
        $groups = [];
        $agents = [];
        $rules = [];
        foreach (file(public_path('robots.txt'), FILE_IGNORE_NEW_LINES) as $line) {
            $line = trim($line);
            if ($line === '') {
                if ($agents !== []) {
                    $groups[] = ['agents' => $agents, 'rules' => $rules];
                }
                $agents = $rules = [];
                continue;
            }
            [$directive, $value] = array_map('trim', explode(':', $line, 2));
            if (strtolower($directive) === 'user-agent') {
                $agents[] = strtolower($value);
            } elseif (in_array(strtolower($directive), ['allow', 'disallow'], true)) {
                $rules[] = ['allow' => strtolower($directive) === 'allow', 'path' => $value];
            }
        }
        if ($agents !== []) {
            $groups[] = ['agents' => $agents, 'rules' => $rules];
        }
        $specific = array_filter($groups,
            fn ($group) => in_array(strtolower($agent), $group['agents'], true));
        $selected = $specific ?: array_filter($groups,
            fn ($group) => in_array('*', $group['agents'], true));
        $allowed = true;
        $longest = -1;
        foreach ($selected as $group) {
            foreach ($group['rules'] as $rule) {
                $exact = str_ends_with($rule['path'], '$');
                $pattern = $exact ? substr($rule['path'], 0, -1) : $rule['path'];
                $matches = $exact ? $path === $pattern : str_starts_with($path, $pattern);
                $length = strlen($pattern);
                if ($matches && ($length > $longest || ($length === $longest && $rule['allow']))) {
                    $longest = $length;
                    $allowed = $rule['allow'];
                }
            }
        }

        return $allowed;
    }
}
