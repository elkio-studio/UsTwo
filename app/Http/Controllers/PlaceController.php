<?php

namespace App\Http\Controllers;

use App\Models\Place;
use App\Models\Space;
use App\Services\Geoapify;
use Closure;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PlaceController extends Controller
{
    public function index(Space $space)
    {
        return Inertia::render('Places/Places', [
            'spaceSlug' => $space->slug,
            'spaceId' => $space->id,
            'lists' => $space->placeLists()->orderBy('id')
                ->with('places:id,place_list_id,name,latitude,longitude,note,status')
                ->get(['id', 'name', 'emoji']),
            'tilesKey' => config('services.geoapify.tiles_key'),
        ]);
    }

    public function search(Request $request, Space $space, Geoapify $geoapify)
    {
        $data = $request->validate(['q' => 'required|string|max:255']);

        $parameters = ['text' => $data['q']];
        $results = $geoapify->geocode('search', $parameters);

        if (count($results) < 5) {
            try {
                $suggestions = $geoapify->geocode('autocomplete', $parameters);
                $results = collect([...$results, ...$suggestions])
                    ->uniqueStrict(fn (array $place) => [$place['address'], $place['latitude'], $place['longitude']])
                    ->take(5)->values()->all();
            } catch (ValidationException $exception) {
                if ($results === []) {
                    throw $exception;
                }
            }
        }

        return response()->json($results);
    }

    public function reverse(Request $request, Space $space, Geoapify $geoapify)
    {
        $point = $request->validate($this->coordinates());

        return response()->json($geoapify->geocode('reverse', [
            'lat' => $point['latitude'], 'lon' => $point['longitude'],
        ]));
    }

    public function store(Request $request, Space $space)
    {
        $data = $request->validate([
            ...$this->coordinates(),
            'mode' => 'required|in:search,map,manual',
            'name' => 'required_unless:mode,map|nullable|string|max:255',
            'note' => 'nullable|string|max:5000',
            'list_id' => 'nullable|integer|min:1',
            'list_name' => 'required_without:list_id|nullable|string|max:255',
            'list_emoji' => 'nullable|string|max:32',
        ]);

        $this->writeForSpace($space, function () use ($space, $data) {
            $lists = $space->placeLists();

            if (isset($data['list_id'])) {
                $list = $lists->find($data['list_id']);
                if (! $list) {
                    throw ValidationException::withMessages(['list_id' => 'Elige una lista de esta estantería.']);
                }
            } else {
                if ($lists->exists()) {
                    throw ValidationException::withMessages(['list_id' => 'Ya hay listas disponibles. Elige una para guardar el sitio.']);
                }
                $list = $lists->create(['name' => $data['list_name'], 'emoji' => $data['list_emoji'] ?? null]);
            }

            $list->places()->create([
                'name' => $data['name'] ?? $data['latitude'].', '.$data['longitude'],
                'latitude' => $data['latitude'],
                'longitude' => $data['longitude'],
                'note' => $data['note'] ?? null,
                'status' => 'visited',
            ]);
        });

        \App\Support\ActionResult::flash('place', 'created', $data['name'] ?? null, $space->id, 'completed');
        return to_route('places.index', $space);
    }

    public function update(Request $request, Space $space, string $placeId)
    {
        $this->writeForSpace($space, function () use ($request, $space, $placeId) {
            $place = $this->placeInSpace($space, $placeId);
            $place->update($request->validate([
                ...$this->coordinates(),
                'name' => 'required|string|max:255',
                'note' => 'nullable|string|max:5000',
            ]));
        });

        \App\Support\ActionResult::flash('place', 'updated', $request->input('name'), $space->id, 'completed');
        return to_route('places.index', $space);
    }

    public function destroy(Space $space, string $placeId)
    {
        $label = $this->placeInSpace($space, $placeId)->name;
        $this->writeForSpace($space, function () use ($space, $placeId) {
            $this->placeInSpace($space, $placeId)->delete();
        }, 'No se pudo eliminar el sitio. Inténtalo de nuevo.');

        \App\Support\ActionResult::flash('place', 'deleted', $label, $space->id, 'completed');
        return to_route('places.index', $space);
    }

    private function placeInSpace(Space $space, string $placeId): Place
    {
        return Place::whereIn('place_list_id', $space->placeLists()->select('id'))->findOrFail($placeId);
    }

    public function storeList(Request $request, Space $space)
    {
        $data = $request->validate($this->listRules());

        $this->writeForSpace($space, function () use ($space, $data) {
            if (! $space->placeLists()->exists()) {
                throw ValidationException::withMessages(['name' => 'Crea la primera lista al guardar un sitio.']);
            }

            $space->placeLists()->create($data);
        });

        \App\Support\ActionResult::flash('place_list', 'created', $data['name'], $space->id, 'completed');
        return to_route('places.index', $space);
    }

    public function updateList(Request $request, Space $space, string $listId)
    {
        $this->writeForSpace($space, function () use ($request, $space, $listId) {
            $list = $space->placeLists()->findOrFail($listId);
            $list->update($request->validate($this->listRules()));
        });

        \App\Support\ActionResult::flash('place_list', 'updated', $request->input('name'), $space->id, 'completed');
        return to_route('places.index', $space);
    }

    public function destroyList(Request $request, Space $space, string $listId)
    {
        $label = $space->placeLists()->findOrFail($listId)->name;
        $this->writeForSpace($space, function () use ($request, $space, $listId) {
            $list = $space->placeLists()->findOrFail($listId);
            $data = $request->validate(['confirmed_count' => 'required|integer|min:0']);
            if ($list->places()->count() !== (int) $data['confirmed_count']) {
                throw ValidationException::withMessages([
                    'confirmed_count' => 'La lista ha cambiado. Revisa sus sitios antes de volver a confirmar.',
                ]);
            }

            $list->delete();
        }, 'No se pudo eliminar la lista. Inténtalo de nuevo.');

        \App\Support\ActionResult::flash('place_list', 'deleted', $label, $space->id, 'completed');
        return to_route('places.index', $space);
    }

    private function listRules(): array
    {
        return ['name' => 'required|string|max:255', 'emoji' => 'nullable|string|max:32'];
    }

    private function coordinates(): array
    {
        return [
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
        ];
    }

    private function writeForSpace(Space $space, Closure $write, string $error = 'No se pudo guardar. Inténtalo de nuevo.'): void
    {
        try {
            DB::transaction(function () use ($space, $write) {
                // SQLite adquiere el bloqueo de escritura antes de consultar las listas.
                if (DB::getDriverName() === 'sqlite') {
                    DB::table('spaces')->where('id', $space->id)->update(['id' => DB::raw('id')]);
                } else {
                    Space::whereKey($space->id)->lockForUpdate()->firstOrFail();
                }

                $write();
            }, 3);
        } catch (QueryException) {
            throw ValidationException::withMessages(['save' => $error]);
        }
    }
}
