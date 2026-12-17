<?php

namespace App\Support;

use InvalidArgumentException;
use LogicException;

final class PageMetadata
{
    private const PAGES = [
        'login' => [
            'title' => 'Iniciar sesión · UsTwo',
            'description' => 'Accede a tu cuenta para volver a tus estanterías y a las colecciones que compartes en UsTwo.',
        ],
        'register' => [
            'title' => 'Crear cuenta · UsTwo',
            'description' => 'Crea tu cuenta en UsTwo para organizar colecciones y compartir estanterías.',
        ],
        'home' => [
            'title' => 'Tus estanterías · UsTwo',
            'description' => 'Reúne tus películas, series, lecturas, sitios y deseos en estanterías compartidas y elige cuál quieres abrir.',
        ],
        'shelf' => [
            'title' => '{estantería} · UsTwo',
            'description' => 'Abre los cajones de {estantería} para consultar películas, series, lecturas, sitios y deseos de este espacio.',
        ],
        'account' => [
            'title' => 'Mi cuenta · UsTwo',
            'description' => 'Gestiona los datos de tu cuenta y tu participación en las estanterías compartidas de UsTwo.',
        ],
        'settings' => [
            'title' => 'Configuración · UsTwo',
            'description' => 'Gestiona tus estanterías propias y compartidas en UsTwo.',
        ],
        'credits' => [
            'title' => 'Créditos · UsTwo',
            'description' => 'Consulta la atribución a TMDB y la información sobre el catálogo de películas y series utilizado por UsTwo.',
        ],
        'helpInformation' => [
            'title' => 'Ayuda e información · UsTwo',
            'description' => 'Página de ayuda e información de UsTwo, actualmente en preparación.',
        ],
        'movies' => [
            'title' => 'Películas · UsTwo',
            'description' => 'Consulta las películas de {estantería}, sus portadas y las puntuaciones de quienes comparten la colección.',
        ],
        'movieCreate' => [
            'title' => 'Añadir película · UsTwo',
            'description' => 'Busca una película en el catálogo o añádela manualmente a {estantería} para guardar cuándo la viste.',
        ],
        'movie' => [
            'title' => '{película} · Película · UsTwo',
            'description' => 'Consulta la ficha de {película}, su sinopsis, la fecha de visionado y las valoraciones de esta colección.',
        ],
        'series' => [
            'title' => 'Series · UsTwo',
            'description' => 'Revisa las series guardadas en {estantería}, sus fichas y las puntuaciones de las personas del espacio.',
        ],
        'seriesCreate' => [
            'title' => 'Añadir serie · UsTwo',
            'description' => 'Encuentra una serie o introdúcela manualmente en {estantería} para incorporarla a vuestra colección.',
        ],
        'seriesEntry' => [
            'title' => '{serie} · Serie · UsTwo',
            'description' => 'Revisa la sinopsis de {serie}, sus datos de estreno y las valoraciones guardadas en la estantería.',
        ],
        'readings' => [
            'title' => 'Lecturas · UsTwo',
            'description' => 'Explora los libros, manga y cómics de {estantería}, con sus portadas, fichas y puntuaciones compartidas.',
        ],
        'bookCreate' => [
            'title' => 'Añadir libro · UsTwo',
            'description' => 'Busca un libro por su título o completa sus datos manualmente para añadirlo a las lecturas de {estantería}.',
        ],
        'mangaCreate' => [
            'title' => 'Añadir manga · UsTwo',
            'description' => 'Encuentra un manga en el catálogo o crea su ficha manual para guardarlo en las lecturas de {estantería}.',
        ],
        'comicCreate' => [
            'title' => 'Añadir cómic · UsTwo',
            'description' => 'Localiza una colección de cómics y su número o registra un cómic manualmente en {estantería}.',
        ],
        'book' => [
            'title' => '{libro} · Libro · UsTwo',
            'description' => 'Consulta {libro}, su autor, fecha de publicación, descripción y las puntuaciones de quienes comparten la lectura.',
        ],
        'manga' => [
            'title' => '{manga} · Manga · UsTwo',
            'description' => 'Revisa la portada y los datos de {manga}, junto con las valoraciones y notas guardadas en vuestra colección.',
        ],
        'comic' => [
            'title' => '{cómic} · Cómic · UsTwo',
            'description' => 'Encuentra la información de {cómic}, su publicación y las valoraciones compartidas sobre este número.',
        ],
        'places' => [
            'title' => 'Sitios · UsTwo',
            'description' => 'Explora en el mapa los sitios de {estantería} y organiza los lugares que queréis recordar en vuestras listas.',
        ],
        'wishes' => [
            'title' => 'Deseos · UsTwo',
            'description' => 'Organiza los deseos de {estantería} en listas con enlaces, precios y estados para seguir lo que queréis conseguir.',
        ],
        'wishCreate' => [
            'title' => 'Añadir deseo · UsTwo',
            'description' => 'Guarda un nuevo deseo en {estantería} con su nombre, enlace, precio y la lista en la que quieres incluirlo.',
        ],
        'wishEdit' => [
            'title' => 'Editar {deseo} · UsTwo',
            'description' => 'Actualiza el nombre, enlace, precio y lista de {deseo}, conservando su autoría dentro de la estantería.',
        ],
        'notFound' => [
            'title' => 'Página no encontrada · UsTwo',
            'description' => 'No encontramos la página que buscas; puedes volver al inicio o acceder a tu cuenta y a los créditos de UsTwo.',
        ],
    ];

    public static function make(string $page, array $context = []): array
    {
        $template = self::PAGES[$page] ?? throw new InvalidArgumentException('Página de metadatos desconocida.');
        $name = self::normalize($context['space']['name'] ?? '');
        if ($name === '') {
            $name = 'Estantería';
        }
        $entry = self::normalize($context['entry']['title'] ?? '');
        $values = ['estantería' => $name];
        foreach (['película', 'serie', 'libro', 'manga', 'cómic', 'deseo'] as $field) {
            $values[$field] = $entry !== '' ? $entry : mb_ucfirst($field);
        }

        $titleSuffix = ' · UsTwo';
        $descriptionSuffix = '.';
        $titleTemplate = preg_replace('/ · UsTwo$/u', '', $template['title']);

        return [
            'title' => self::render($titleTemplate, $values, 60 - mb_strlen($titleSuffix)).$titleSuffix,
            'description' => self::render(rtrim($template['description'], '.'), $values, 155 - mb_strlen($descriptionSuffix)).$descriptionSuffix,
        ];
    }

    private static function normalize(string $text): string
    {
        return trim(preg_replace('/[\p{Z}\s]+/u', ' ', $text));
    }

    private static function render(string $template, array $values, int $budget): string
    {
        preg_match_all('/\{([^}]+)\}/u', $template, $matches);
        $fixed = preg_replace('/\{[^}]+\}/u', '', $template);
        $remaining = $budget - mb_strlen($fixed);
        if ($remaining < 0) {
            throw new LogicException('El texto fijo supera el presupuesto de metadatos.');
        }

        $count = count($matches[1]);
        $replacements = [];
        foreach (array_count_values($matches[1]) as $field => $occurrences) {
            $value = self::shorten($values[$field], intdiv($remaining, $count));
            $replacements['{'.$field.'}'] = $value;
            $remaining -= mb_strlen($value) * $occurrences;
            $count -= $occurrences;
        }

        return self::normalize(strtr($template, $replacements));
    }

    private static function shorten(string $text, int $limit): string
    {
        if (mb_strlen($text) <= $limit) {
            return $text;
        }
        if ($limit < 1) {
            return '';
        }

        preg_match_all('/\X/u', $text, $matches);
        $result = '';
        foreach ($matches[0] as $grapheme) {
            if (mb_strlen($result) + mb_strlen($grapheme) > $limit - 1) {
                break;
            }
            $result .= $grapheme;
        }

        return rtrim($result).'…';
    }

}
