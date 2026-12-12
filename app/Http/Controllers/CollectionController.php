<?php

namespace App\Http\Controllers;

use App\Models\Space;
use App\Services\Tmdb;
use App\Support\PageMetadata;
use Illuminate\Database\QueryException;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

abstract class CollectionController extends Controller
{
    protected const SERIES = false;
    protected const ROUTE = 'movies';
    protected const CANDIDATES = 'movie_candidates';
    protected const FOREIGN_KEY = 'movie_id';

    private function entries(Space $space)
    {
        return static::SERIES ? $space->series() : $space->movies();
    }

    public function index(Request $request, Space $space)
    {
        $perPage = $request->query('per_page') === '15' ? 15 : 14;
        $movies = $this->entries($space)->with('ratings:id,'.static::FOREIGN_KEY.',user_id,score')
            ->orderByDesc('watched_on')->orderByDesc('id')->paginate($perPage, ['id', 'title', 'poster_path'])
            ->appends(['per_page' => $perPage]);

        if ($movies->currentPage() > $movies->lastPage()) {
            return redirect($movies->url($movies->lastPage()));
        }

        return Inertia::render('Movies/Movies', [
            'pageMeta' => Inertia::always(PageMetadata::make(static::SERIES ? 'series' : 'movies', ['space' => $space->only(['id', 'name'])])),
            'series' => static::SERIES, 'spaceId' => $space->id,
            'spaceSlug' => $space->slug,
            'movies' => $movies->items(),
            'pagination' => [
                'perPage' => $perPage,
                'page' => $movies->currentPage(),
                'last' => $movies->lastPage(),
                'previous' => $movies->previousPageUrl(),
                'next' => $movies->nextPageUrl(),
            ],
            'people' => $space->members()->orderBy('users.id')->get(['users.id', 'name'])->map->only(['id', 'name']),
        ]);
    }

    public function create(Request $request, Space $space)
    {
        return Inertia::render('MovieCreate/MovieCreate', [
            'pageMeta' => Inertia::always(PageMetadata::make(static::SERIES ? 'seriesCreate' : 'movieCreate', ['space' => $space->only(['id', 'name'])])),
            'series' => static::SERIES, 'spaceId' => $space->id,
            'candidates' => $request->session()->get(static::CANDIDATES.'.'.$space->id, []),
        ]);
    }

    public function search(Request $request, Space $space, Tmdb $tmdb)
    {
        $query = $request->validate(['q' => 'required|string|max:255']);

        return response()->json(['movies' => $tmdb->search($query['q'], static::SERIES)]);
    }

    public function show(Request $request, Space $space, int $entry)
    {
        $movie = $this->entries($space)->findOrFail($entry);

        return Inertia::render('MovieDetail/MovieDetail', [
            'pageMeta' => Inertia::always(PageMetadata::make(static::SERIES ? 'seriesEntry' : 'movie', ['entry' => $movie->only(['id', 'title'])])),
            'series' => static::SERIES, 'spaceId' => $space->id,
            'movie' => $movie->load('ratings'),
            'editableMetadata' => $movie->editableMetadata(),
            'people' => $space->members()->orderBy('users.id')->get(['users.id', 'name'])->map->only(['id', 'name']),
            'viewerId' => $request->user()->id,
        ]);
    }

    public function store(Request $request, Space $space, Tmdb $tmdb)
    {
        $input = $request->validate([
            'tmdb_id' => 'nullable|integer|min:1',
            'candidate_id' => 'nullable|integer|min:1',
            'distinct' => 'sometimes|boolean',
            'candidate_ids' => 'sometimes|array',
            'candidate_ids.*' => 'integer|min:1',
        ]);
        $tmdbId = $input['tmdb_id'] ?? null;

        if ($tmdbId && ($existing = $this->entries($space)->where('tmdb_id', $tmdbId)->first())) {
            \App\Support\ActionResult::flash(static::SERIES ? 'series' : 'movie', 'saved', $existing->title, $space->id, 'unchanged');
            return to_route(static::ROUTE.'.show', [$space, $existing]);
        }

        $observedCandidate = ! empty($input['candidate_id']) && $tmdbId
            ? $this->entries($space)->findOrFail($input['candidate_id']) : null;
        $metadata = $tmdbId
            ? $tmdb->find($tmdbId, static::SERIES)
            : $request->validate([
                'title' => 'required|string|max:50',
                'release_year' => 'nullable|integer|between:1000,9999',
            ]);
        $year = $metadata['release_year'] ?? null;
        $reviewRequired = false;

        try {
            $response = DB::transaction(function () use ($request, $space, $input, $tmdbId, $metadata, $year, $observedCandidate, &$reviewRequired) {
                $sameTitle = $this->entries($space)->when($tmdbId, fn ($query) => $query->whereNull('tmdb_id'))
                    ->orderBy('id')->get(['id', 'title', 'release_year', 'watched_on'])
                    ->filter(fn ($movie) => mb_strtolower($movie->title) === mb_strtolower($metadata['title']));

                if (! $tmdbId && $year === null && $sameTitle->isNotEmpty()) {
                    throw ValidationException::withMessages(['release_year' => 'Indica el año de estreno para distinguir títulos iguales.']);
                }

                $candidates = $sameTitle->filter(fn ($movie) => $year === null
                    || $movie->release_year === null || (int) $movie->release_year === (int) $year)->values();

                if ($candidateId = $input['candidate_id'] ?? null) {
                    $candidate = $candidates->firstWhere('id', $candidateId);
                    if ($candidate) {
                        if ($tmdbId) {
                            $fields = $observedCandidate::presentCatalogFields($metadata);
                            $changes = array_intersect_key($metadata, array_flip($fields));
                            $changes['tmdb_id'] = $tmdbId;
                            $changes['catalog_fields'] = json_encode($fields, JSON_THROW_ON_ERROR);
                            $changes['metadata_version'] = $observedCandidate->metadata_version + 1;
                            $updated = $this->entries($space)->whereKey($candidateId)->whereNull('tmdb_id')
                                ->where('metadata_version', $observedCandidate->metadata_version)->update($changes);
                            if ($updated === 0) {
                                throw ValidationException::withMessages(['match' => 'La ficha ha cambiado. Recárgala antes de vincular.']);
                            }
                        }

                        return to_route(static::ROUTE.'.show', [$space, $candidate]);
                    }
                }

                $reviewedIds = collect($input['candidate_ids'] ?? [])->map(fn ($id) => (int) $id)->sort()->values()->all();
                if ($candidates->isNotEmpty() && (! ($input['distinct'] ?? false)
                    || $reviewedIds !== $candidates->pluck('id')->sort()->values()->all())) {
                    $reviewRequired = true;
                    return back()->with(static::CANDIDATES.'.'.$space->id, $candidates)
                        ->withErrors(['match' => 'Confirma si corresponde a la misma ficha.']);
                }

                if (! empty($input['candidate_id'])) {
                    throw ValidationException::withMessages(['match' => 'La entrada elegida ya no está disponible. Revisa la selección.']);
                }

                $date = $request->validate([
                    'watched_on' => ($tmdbId ? 'nullable' : 'required').'|date_format:Y-m-d|before_or_equal:today',
                ]);
                $movie = $this->entries($space)->make($metadata + ['watched_on' => $date['watched_on'] ?? today()->toDateString()]);
                $movie->forceFill(['catalog_fields' => $tmdbId ? $movie::presentCatalogFields($metadata) : [], 'metadata_version' => 0])->save();

                return to_route(static::ROUTE.'.show', [$space, $movie]);
            });
            if (! $reviewRequired) \App\Support\ActionResult::flash(static::SERIES ? 'series' : 'movie', 'saved', $metadata['title'], $space->id);
            return $response;
        } catch (UniqueConstraintViolationException $exception) {
            if ($tmdbId && ($existing = $this->entries($space)->where('tmdb_id', $tmdbId)->first())) {
                \App\Support\ActionResult::flash(static::SERIES ? 'series' : 'movie', 'saved', $existing->title, $space->id, 'unchanged');
                return to_route(static::ROUTE.'.show', [$space, $existing]);
            }

            report($exception);

            throw ValidationException::withMessages(['save' => 'No se pudo guardar la ficha. Inténtalo de nuevo.']);
        } catch (QueryException $error) {
            report($error);

            throw ValidationException::withMessages(['save' => 'No se pudo guardar la ficha. Inténtalo de nuevo.']);
        }
    }

    public function update(Request $request, Space $space, int $entry)
    {
        $movie = $this->entries($space)->findOrFail($entry);

        $allowed = $movie->editableMetadata();
        $protected = array_diff(array_keys($request->except(['_token', '_method', 'metadata_version'])), $allowed);
        if ($protected !== []) {
            throw ValidationException::withMessages(['save' => 'La solicitud contiene datos que no se pueden modificar.']);
        }

        $data = $request->validate([
            'metadata_version' => 'required|integer|min:0',
            'title' => 'sometimes|required|string|max:50',
            'overview' => 'sometimes|nullable|string|max:500',
            'release_year' => 'sometimes|nullable|integer|between:1000,9999',
            'watched_on' => 'sometimes|required|date_format:Y-m-d|before_or_equal:today',
        ]);
        $version = (int) $data['metadata_version'];
        unset($data['metadata_version']);
        if ($version !== $movie->metadata_version) {
            throw ValidationException::withMessages(['save' => 'La ficha ha cambiado. Recárgala antes de guardar.']);
        }
        $data = array_filter($data, fn ($value, $field) => (string) $movie->{$field} !== (string) $value, ARRAY_FILTER_USE_BOTH);

        $title = $data['title'] ?? $movie->title;
        $year = array_key_exists('release_year', $data) ? $data['release_year'] : $movie->release_year;

        if ($movie->tmdb_id === null && $year === null && ($request->has('title') || $request->has('release_year'))
            && $this->entries($space)->whereKeyNot($movie->id)->pluck('title')->contains(fn ($other) => mb_strtolower($other) === mb_strtolower($title))) {
            throw ValidationException::withMessages(['release_year' => 'Indica el año de estreno para distinguir títulos iguales.']);
        }

        try {
            if ($data !== []) {
                $updated = $this->entries($space)->whereKey($entry)->where('metadata_version', $version)
                    ->update($data + [
                        'metadata_version' => $version + 1,
                        'catalog_fields' => json_encode($movie->importedMetadata(), JSON_THROW_ON_ERROR),
                    ]);
                if ($updated === 0) {
                    throw ValidationException::withMessages(['save' => 'La ficha ha cambiado. Recárgala antes de guardar.']);
                }
            }
        } catch (QueryException $error) {
            report($error);

            throw ValidationException::withMessages(['save' => 'No se pudieron guardar los cambios. Inténtalo de nuevo.']);
        }

        \App\Support\ActionResult::flash(static::SERIES ? 'series' : 'movie', 'updated', $movie->title, $space->id);
        return to_route(static::ROUTE.'.show', [$space, $movie]);
    }

    public function rating(Request $request, Space $space, int $entry)
    {
        $movie = $this->entries($space)->findOrFail($entry);

        $data = Validator::make($request->all(), [
            'score' => 'present|nullable|integer|between:0,100',
            'note' => 'present|nullable|string|max:500',
            'user_id' => 'prohibited',
        ])->validate();

        try {
            $movie->ratings()->upsert(
                [['user_id' => $request->user()->id] + $data],
                [static::FOREIGN_KEY, 'user_id'],
                ['score', 'note'],
            );
        } catch (QueryException $error) {
            report($error);

            throw ValidationException::withMessages(['save' => 'No se pudo guardar la valoración. Inténtalo de nuevo.']);
        }

        \App\Support\ActionResult::flash('rating', 'saved', $movie->title, $space->id);
        return to_route(static::ROUTE.'.index', $space);
    }

    public function destroy(Request $request, Space $space, int $entry)
    {
        $movie = $this->entries($space)->findOrFail($entry);

        $request->validate(['confirmed' => 'accepted']);
        $movie->delete();

        \App\Support\ActionResult::flash(static::SERIES ? 'series' : 'movie', 'deleted', $movie->title, $space->id);
        return to_route(static::ROUTE.'.index', $space);
    }
}
