<!DOCTYPE html>
<html lang="es">
    <head>
        @php
            $publicOrigin = 'https://ustwo-46og.onrender.com';
            $shareDescription = 'Tus películas, series, lecturas, sitios y deseos, en una estantería compartida.';
            $shareImage = $publicOrigin.'/og-image.jpg';
            $pageMeta = $page['props']['pageMeta'];
        @endphp
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        @if (($page['component'] ?? null) === 'Dashboard/Dashboard' && !empty($page['props']['activeSpace']))
            <link rel="preload" as="image" type="image/avif" media="(orientation: portrait)" fetchpriority="high" href="{{ Vite::asset('resources/images/estanteria/escena/escena-vertical.avif') }}">
            <link rel="preload" as="image" type="image/avif" media="(orientation: landscape)" fetchpriority="high" href="{{ Vite::asset('resources/images/estanteria/escena/escena-horizontal.avif') }}">
        @endif
        <title data-inertia>{{ $pageMeta['title'] }}</title>
        <meta data-inertia="description" name="description" content="{{ $pageMeta['description'] }}">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="UsTwo">
        <meta property="og:locale" content="es_ES">
        <meta property="og:title" content="UsTwo · Lo que guardamos juntos">
        <meta property="og:description" content="{{ $shareDescription }}">
        <meta property="og:url" content="{{ $publicOrigin.request()->getPathInfo() }}">
        <meta property="og:image" content="{{ $shareImage }}">
        <meta property="og:image:type" content="image/jpeg">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:image:alt" content="La luna de UsTwo junto al nombre de la aplicación y su lema: Lo que guardamos juntos.">
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="UsTwo · Lo que guardamos juntos">
        <meta name="twitter:description" content="{{ $shareDescription }}">
        <meta name="twitter:image" content="{{ $shareImage }}">
        <meta name="twitter:image:alt" content="La luna de UsTwo junto al nombre de la aplicación y su lema: Lo que guardamos juntos.">
        <link rel="icon" type="image/x-icon" sizes="16x16 32x32 48x48" href="{{ asset('favicon.ico') }}">
        <link rel="icon" type="image/svg+xml" sizes="any" href="{{ asset('favicon.svg') }}">
        <link rel="apple-touch-icon" sizes="180x180" href="{{ asset('apple-touch-icon.png') }}">
        @viteReactRefresh
        @vite('resources/js/app.jsx')
        <x-inertia::head />
    </head>
    <body>
        <x-inertia::app />
    </body>
</html>
