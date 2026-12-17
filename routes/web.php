<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\MovieController;
use App\Http\Controllers\PlaceController;
use App\Http\Controllers\ReadingController;
use App\Http\Controllers\SeriesController;
use App\Http\Controllers\SessionController;
use App\Http\Controllers\SpaceController;
use App\Http\Controllers\WishController;
use App\Http\Controllers\WishListController;
use App\Http\Middleware\RequireSpaceMembership;
use App\Support\PageMetadata;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('guest')->group(function () {
    Route::get('/acceso', fn () => Inertia::render('Login/Login', [
        'pageMeta' => Inertia::always(PageMetadata::make('login')),
        'registrationMeta' => Inertia::always(PageMetadata::make('register')),
    ]))->name('login');
    Route::post('/acceso', [SessionController::class, 'store'])->middleware('throttle:10,1');
    Route::post('/registro', [SessionController::class, 'register'])->middleware('throttle:10,1');
});

Route::middleware('auth')->group(function () {
    Route::get('/', [SpaceController::class, 'index'])->name('dashboard');
    Route::post('/salir', [SessionController::class, 'destroy']);
    Route::put('/mi/estanteria-activa', [SpaceController::class, 'remember'])->middleware('throttle:60,1');
    Route::put('/mi/estanterias/orden', [SpaceController::class, 'reorder'])->middleware('throttle:60,1');
    Route::get('/mi/cuenta', [AccountController::class, 'show'])->name('account.show');
    Route::get('/mi/configuracion', [AccountController::class, 'settings'])->name('settings.show');
    Route::patch('/mi/cuenta', [AccountController::class, 'update'])->middleware('throttle:10,1');
    Route::get('/creditos', fn () => Inertia::render('Credits/Credits', [
        'pageMeta' => Inertia::always(PageMetadata::make('credits')),
    ]));
    Route::get('/ayuda-e-informacion', fn () => Inertia::render('HelpInformation/HelpInformation', [
        'pageMeta' => Inertia::always(PageMetadata::make('helpInformation')),
    ]));
    Route::get('/peliculas/{legacy?}', [MovieController::class, 'legacy'])->where('legacy', 'nueva|[0-9]+');

    Route::post('/espacios', [SpaceController::class, 'store']);
    Route::patch('/invitaciones/{invitation}', [SpaceController::class, 'respond'])->whereNumber('invitation');

    Route::prefix('/espacios/{space}')->where(['space' => '[0-9]+'])->scopeBindings()->middleware(RequireSpaceMembership::class)->group(function () {
        Route::put('/activo', [SpaceController::class, 'select']);
        Route::put('/cajones/mover', [SpaceController::class, 'moveDrawer']);
        Route::put('/cajones/peliculas', [SpaceController::class, 'placeMovieDrawer']);
        Route::put('/cajones/series', [SpaceController::class, 'placeSeriesDrawer']);
        Route::put('/cajones/sitios', [SpaceController::class, 'placePlacesDrawer']);
        Route::put('/cajones/lecturas', [SpaceController::class, 'placeReadingDrawer']);
        Route::put('/cajones/deseos', [SpaceController::class, 'placeWishDrawer']);
        Route::get('/deseos', [WishController::class, 'index'])->name('wishes.index');
        Route::get('/deseos/nuevo', [WishController::class, 'create'])->name('wishes.create');
        Route::post('/deseos', [WishController::class, 'store']);
        Route::post('/deseos/listas', [WishListController::class, 'store']);
        Route::patch('/deseos/listas/{listId}', [WishListController::class, 'update'])->whereNumber('listId');
        Route::delete('/deseos/listas/{listId}', [WishListController::class, 'destroy'])->whereNumber('listId');
        Route::get('/deseos/{wish}/editar', [WishController::class, 'edit'])->whereNumber('wish')->name('wishes.edit');
        Route::patch('/deseos/{wish}', [WishController::class, 'update'])->whereNumber('wish')->name('wishes.update');
        Route::patch('/deseos/{wish}/estado', [WishController::class, 'status'])->whereNumber('wish');
        Route::delete('/deseos/{wish}', [WishController::class, 'destroy'])->whereNumber('wish')->name('wishes.destroy');
        Route::get('/lecturas', [ReadingController::class, 'index'])->name('readings.index');
        Route::get('/lecturas/nueva/{category}', [ReadingController::class, 'create'])
            ->whereIn('category', \App\Models\Reading::CATEGORIES)->name('readings.create');
        Route::get('/lecturas/{readingId}', [ReadingController::class, 'show'])->whereNumber('readingId')->name('readings.show');
        Route::put('/lecturas/{readingId}/valoracion', [ReadingController::class, 'rating'])->whereNumber('readingId');
        Route::patch('/lecturas/{readingId}', [ReadingController::class, 'update'])->whereNumber('readingId');
        Route::delete('/lecturas/{readingId}', [ReadingController::class, 'destroy'])->whereNumber('readingId');
        Route::post('/lecturas', [ReadingController::class, 'store']);
        Route::middleware('throttle:20,1')->group(function () {
            Route::get('/lecturas/catalogo', [ReadingController::class, 'search']);
            Route::get('/lecturas/catalogo/ficha', [ReadingController::class, 'preview']);
        });
        Route::get('/sitios', [PlaceController::class, 'index'])->name('places.index');
        Route::post('/sitios', [PlaceController::class, 'store']);
        Route::patch('/sitios/{placeId}', [PlaceController::class, 'update'])->whereNumber('placeId');
        Route::delete('/sitios/{placeId}', [PlaceController::class, 'destroy'])->whereNumber('placeId');
        Route::post('/sitios/listas', [PlaceController::class, 'storeList']);
        Route::patch('/sitios/listas/{listId}', [PlaceController::class, 'updateList'])->whereNumber('listId');
        Route::delete('/sitios/listas/{listId}', [PlaceController::class, 'destroyList'])->whereNumber('listId');
        Route::middleware('throttle:20,1')->group(function () {
            Route::get('/sitios/buscar', [PlaceController::class, 'search']);
            Route::get('/sitios/inversa', [PlaceController::class, 'reverse']);
        });
        Route::delete('/pertenencia', [SpaceController::class, 'leave']);
        Route::patch('/', [SpaceController::class, 'rename']);
        Route::delete('/miembros/{member}', [SpaceController::class, 'removeMember'])->whereNumber('member');
        Route::delete('/', [SpaceController::class, 'destroy']);
        Route::post('/invitaciones', [SpaceController::class, 'invite']);
        Route::delete('/invitaciones/{invitation}', [SpaceController::class, 'withdraw'])->whereNumber('invitation');

        Route::get('/peliculas', [MovieController::class, 'index'])->name('movies.index');
        Route::get('/peliculas/nueva', [MovieController::class, 'create'])->name('movies.create');
        Route::get('/peliculas/catalogo', [MovieController::class, 'search'])->middleware('throttle:60,1');
        Route::post('/peliculas', [MovieController::class, 'store']);
        Route::get('/peliculas/{movie}', [MovieController::class, 'show'])->whereNumber('movie')->name('movies.show');
        Route::patch('/peliculas/{movie}', [MovieController::class, 'update'])->whereNumber('movie');
        Route::put('/peliculas/{movie}/valoracion', [MovieController::class, 'rating'])->whereNumber('movie');
        Route::delete('/peliculas/{movie}', [MovieController::class, 'destroy'])->whereNumber('movie');

        Route::get('/series', [SeriesController::class, 'index'])->name('series.index');
        Route::get('/series/nueva', [SeriesController::class, 'create'])->name('series.create');
        Route::get('/series/catalogo', [SeriesController::class, 'search'])->middleware('throttle:60,1');
        Route::post('/series', [SeriesController::class, 'store']);
        Route::get('/series/{entry}', [SeriesController::class, 'show'])->whereNumber('entry')->name('series.show');
        Route::patch('/series/{entry}', [SeriesController::class, 'update'])->whereNumber('entry');
        Route::put('/series/{entry}/valoracion', [SeriesController::class, 'rating'])->whereNumber('entry');
        Route::delete('/series/{entry}', [SeriesController::class, 'destroy'])->whereNumber('entry');
    });

    Route::get('/{shelf}', [SpaceController::class, 'show'])->where('shelf', '[a-z0-9]+(?:-[a-z0-9]+)*')->name('spaces.show');
});
