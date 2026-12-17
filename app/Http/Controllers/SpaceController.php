<?php

namespace App\Http\Controllers;

use App\Models\Space;
use App\Models\SpaceInvitation;
use App\Models\User;
use App\Support\PageMetadata;
use App\Support\ShelfPreferences;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class SpaceController extends Controller
{
    public function index(Request $request)
    {
        $spaces = ShelfPreferences::ordered($request->user());
        $last = $request->user()->last_space_id;
        $active = $last ? (clone $spaces)->where('spaces.id', $last)->first() : null;
        $active ??= $spaces->first();
        if ($active) return to_route('spaces.show', $active->slug);
        return $this->dashboard($request);
    }

    public function remember(Request $request)
    {
        $data = $request->validate(['space_id' => 'required|integer']);
        DB::transaction(function () use ($request, $data) {
            ShelfPreferences::lockUsers([$request->user()->id]);
            $space = $request->user()->spaces()->where('spaces.id', $data['space_id'])->firstOrFail();
            $request->user()->forceFill(['last_space_id' => $space->id])->save();
        }, 3);
        return response()->noContent();
    }

    public function reorder(Request $request)
    {
        $data = $request->validate([
            'ids' => 'required|array|list|min:1', 'ids.*' => 'required|integer|distinct',
            'expected_ids' => 'required|array|list|min:1', 'expected_ids.*' => 'required|integer|distinct',
        ]);
        DB::transaction(function () use ($request, $data) {
            ShelfPreferences::lockUsers([$request->user()->id]);
            $current = ShelfPreferences::ordered($request->user())->pluck('spaces.id')->map(fn ($id) => (int) $id)->all();
            $ids = array_map('intval', $data['ids']);
            $expected = array_map('intval', $data['expected_ids']);
            $set = $ids; $memberships = $current;
            sort($set); sort($memberships);
            abort_unless($set === $memberships, 422, 'El orden contiene estanterías no disponibles.');
            abort_unless($current === $expected, 409, 'El orden ha cambiado. Recarga antes de volver a mover.');
            foreach ($ids as $position => $id) {
                DB::table('space_user')->where('user_id', $request->user()->id)->where('space_id', $id)->update(['position' => $position]);
            }
        }, 3);
        return response()->noContent();
    }

    public function show(Request $request, string $shelf)
    {
        $space = $request->user()->spaces()->where('spaces.slug', $shelf)->firstOrFail();
        $request->session()->put('active_space', $space->id);

        return $this->dashboard($request, $space);
    }

    private function dashboard(Request $request, ?Space $active = null)
    {
        $visual = ['id', 'name', 'slug', 'movie_slot', 'series_slot', 'places_slot', 'reading_slot', 'wish_slot'];
        $spaces = ShelfPreferences::ordered($request->user())->get(array_map(fn ($column) => 'spaces.'.$column, $visual));
        $isOwner = $active && $active->owner_id === $request->user()->id;

        return Inertia::render('Dashboard/Dashboard', [
            'pageMeta' => Inertia::always(PageMetadata::make($active ? 'shelf' : 'home', ['space' => $active?->only(['id', 'name'])])),
            'spaces' => $spaces->map->only($visual),
            'activeSpace' => $active?->only(['id', 'name', 'slug', 'movie_slot', 'series_slot', 'places_slot', 'reading_slot', 'wish_slot']),
            'isOwner' => (bool) $isOwner,
            'editing' => $isOwner && $request->boolean('editar'),
            'members' => $isOwner ? $active->members()->whereKeyNot($active->owner_id)->orderBy('users.id')
                ->get(['users.id', 'username'])->map->only(['id', 'username']) : [],
            'outgoing' => $isOwner ? $active->invitations()->where('status', 'pending')->with('recipient:id,username')
                ->get()->map(fn ($invitation) => ['id' => $invitation->id, 'username' => $invitation->recipient->username]) : [],
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:50']);
        $space = retry(3, fn () => DB::transaction(function () use ($request, $data) {
            ShelfPreferences::lockUsers([$request->user()->id]);
            $space = Space::create($data + ['owner_id' => $request->user()->id]);
            ShelfPreferences::append($request->user()->id, $space->id);

            return $space;
        }, 3), 0, fn ($error) => $error instanceof UniqueConstraintViolationException);

        \App\Support\ActionResult::flash('space', 'created', $space->name, $space->id, 'completed');
        return $this->select($request, $space);
    }

    public function select(Request $request, Space $space)
    {
        $request->session()->put('active_space', $space->id);

        return to_route('spaces.show', $space->slug);
    }

    public function destroy(Request $request, Space $space)
    {
        abort_unless($space->owner_id === $request->user()->id, 403);
        $request->validate(['confirmed' => 'accepted']);
        DB::transaction(function () use ($request, $space) {
            $expected = $space->members()->pluck('users.id')->map(fn ($id) => (int) $id)->all();
            ShelfPreferences::lockUsers($expected);
            $locked = Space::whereKey($space->id)->lockForUpdate()->firstOrFail();
            abort_unless($locked->owner_id === $request->user()->id, 403);
            $current = $locked->members()->pluck('users.id')->map(fn ($id) => (int) $id)->all();
            sort($expected); sort($current);
            abort_unless($current === $expected, 409, 'Los miembros han cambiado. Revisa la estantería antes de borrarla.');
            $locked->delete();
        }, 3);
        $this->flashShelfAction($space, 'deleted');

        return to_route('dashboard');
    }

    public function rename(Request $request, Space $space)
    {
        abort_unless($space->owner_id === $request->user()->id, 403);
        $data = $request->validate(['name' => 'required|string|max:50']);

        if ($space->name !== $data['name']) {
            retry(3, function () use ($space, $data) {
                $space->slug = Space::availableSlug($data['name'], $space->id);
                $space->update($data);
            }, 0, fn ($error) => $error instanceof UniqueConstraintViolationException);
        }

        \App\Support\ActionResult::flash('space', 'updated', $space->name, $space->id, 'completed');
        return to_route('spaces.show', $space->slug);
    }

    public function placeMovieDrawer(Request $request, Space $space)
    {
        return $this->placeDrawer($request, $space, 'movie_slot', 'series_slot', 'places_slot', 'reading_slot', 'wish_slot');
    }

    public function placeSeriesDrawer(Request $request, Space $space)
    {
        return $this->placeDrawer($request, $space, 'series_slot', 'movie_slot', 'places_slot', 'reading_slot', 'wish_slot');
    }

    public function placePlacesDrawer(Request $request, Space $space)
    {
        return $this->placeDrawer($request, $space, 'places_slot', 'movie_slot', 'series_slot', 'reading_slot', 'wish_slot');
    }

    public function placeReadingDrawer(Request $request, Space $space)
    {
        return $this->placeDrawer($request, $space, 'reading_slot', 'movie_slot', 'series_slot', 'places_slot', 'wish_slot');
    }

    public function placeWishDrawer(Request $request, Space $space)
    {
        return $this->placeDrawer($request, $space, 'wish_slot', 'movie_slot', 'series_slot', 'places_slot', 'reading_slot');
    }

    private function placeDrawer(Request $request, Space $space, string $column, string ...$otherColumns)
    {
        $data = $request->validate(['slot' => 'required|integer|between:1,8']);
        $slot = (int) $data['slot'];
        DB::transaction(function () use ($request, $space, $column, $otherColumns, $slot) {
            $locked = $this->lockShelf($request, $space);
            foreach ($otherColumns as $other) {
                if ($locked->$other === $slot) {
                    throw ValidationException::withMessages(['slot' => 'Este hueco ya está ocupado. Elige otro.']);
                }
            }
            $locked->forceFill([$column => $slot])->save();
        }, 3);

        \App\Support\ActionResult::flash('drawer', 'placed', ['movie_slot' => 'Películas', 'series_slot' => 'Series', 'places_slot' => 'Sitios', 'reading_slot' => 'Lecturas', 'wish_slot' => 'Deseos'][$column], $space->id, 'completed');
        return to_route('spaces.show', $space->slug);
    }

    public function moveDrawer(Request $request, Space $space)
    {
        $columns = ['peliculas' => 'movie_slot', 'series' => 'series_slot',
            'sitios' => 'places_slot', 'lecturas' => 'reading_slot', 'deseos' => 'wish_slot'];
        $rules = ['drawer' => 'required|in:'.implode(',', array_keys($columns)),
            'slot' => 'required|integer|between:1,8',
            'expected_positions' => 'required|array:'.implode(',', $columns)];
        foreach ($columns as $column) $rules['expected_positions.'.$column] = 'present|nullable|integer|between:1,8';
        $data = $request->validate($rules);
        $expected = array_map(fn ($value) => $value === null ? null : (int) $value, $data['expected_positions']);
        $occupied = array_filter($expected, fn ($value) => $value !== null);
        if (count($occupied) !== count(array_unique($occupied))) {
            throw ValidationException::withMessages(['movement' => 'La distribución indicada no es válida. Recarga la estantería.']);
        }
        try {
            DB::transaction(function () use ($request, $space, $columns, $data, $expected) {
                $locked = $this->lockShelf($request, $space);
                foreach ($columns as $column) {
                    if ($locked->$column !== $expected[$column]) {
                        throw ValidationException::withMessages(['movement' => 'La estantería ha cambiado. Revisa sus posiciones antes de volver a mover.']);
                    }
                }
                $source = $columns[$data['drawer']];
                $origin = $locked->$source;
                if ($origin === null) {
                    throw ValidationException::withMessages(['movement' => 'Este cajón todavía no está colocado. Añádelo desde un hueco vacío.']);
                }
                $target = (int) $data['slot'];
                if ($origin === $target) return;
                $updates = [$source => $target];
                foreach ($columns as $column) {
                    if ($column !== $source && $locked->$column === $target) $updates[$column] = $origin;
                }
                // Una sentencia conserva las restricciones también al intercambiar.
                $locked->forceFill($updates)->save();
            }, 3);
        } catch (QueryException) {
            throw ValidationException::withMessages(['movement' => 'No se pudo mover el cajón. Las posiciones anteriores se conservan.']);
        }
        \App\Support\ActionResult::flash('drawer', 'moved', $data['drawer'], $space->id, 'completed');
        return to_route('spaces.show', $space->slug);
    }

    private function lockShelf(Request $request, Space $space): Space
    {
        if (DB::getDriverName() === 'sqlite') DB::table('spaces')->where('id', $space->id)->update(['id' => DB::raw('id')]);
        $locked = Space::whereKey($space->id)->lockForUpdate()->firstOrFail();
        abort_unless($locked->members()->whereKey($request->user()->id)->exists(), 404);
        return $locked;
    }

    public function removeMember(Request $request, Space $space, string $member)
    {
        abort_unless($space->owner_id === $request->user()->id, 403);
        abort_if($member === (string) $space->owner_id, 403);
        $username = $space->members()->whereKey($member)->value('username');
        $removed = DB::transaction(function () use ($request, $space, $member) {
            ShelfPreferences::lockUsers([$request->user()->id, (int) $member]);
            abort_unless($space->fresh()?->owner_id === $request->user()->id, 403);
            return $space->members()->wherePivot('user_id', '!=', $space->owner_id)->detach($member);
        }, 3);
        $this->flashShelfAction($space, 'member_removed', [
            'memberId' => (int) $member,
            'username' => $username,
            'outcome' => $removed ? 'completed' : 'already_absent',
        ]);

        return to_route('spaces.show', $space->slug);
    }

    public function leave(Request $request, Space $space)
    {
        abort_if($space->owner_id === $request->user()->id, 403);
        DB::transaction(function () use ($request, $space) {
            ShelfPreferences::lockUsers([$request->user()->id]);
            abort_if($space->fresh()?->owner_id === $request->user()->id, 403);
            $space->members()->detach($request->user()->id);
        }, 3);
        $this->flashShelfAction($space, 'left');

        if ($request->session()->get('active_space') === $space->id) {
            $request->session()->forget('active_space');
        }

        if ($request->boolean('from_settings')) {
            return to_route('settings.show');
        }

        return to_route($request->boolean('from_account') ? 'account.show' : 'dashboard');
    }

    private function flashShelfAction(Space $space, string $action, array $details = []): void
    {
        \App\Support\ActionResult::flash($action === 'member_removed' ? 'member' : 'space', $action,
            $details['username'] ?? $space->name, $space->id, $details['outcome'] ?? 'completed', $details['memberId'] ?? $space->id);
    }

    public function invite(Request $request, Space $space)
    {
        abort_unless($space->owner_id === $request->user()->id, 403);
        $data = $request->validate(['username' => ['required', 'string', User::USERNAME_PATTERN]]);
        $recipient = User::where('username_key', strtolower($data['username']))->first();

        $invitation = DB::transaction(function () use ($space, $recipient) {
            $lockedSpace = Space::whereKey($space->id)->lockForUpdate()->firstOrFail();
            if (! $recipient) {
                throw ValidationException::withMessages(['username' => 'No se puede invitar a ese nombre de usuario.']);
            }

            if ($lockedSpace->members()->whereKey($recipient->id)->exists()) {
                throw ValidationException::withMessages(['username' => 'Ese usuario ya está invitado y forma parte de esta estantería.']);
            }

            $lockedSpace->invitations()->where('user_id', $recipient->id)->where('status', '!=', 'pending')->delete();
            return $lockedSpace->invitations()->firstOrCreate(['user_id' => $recipient->id], ['status' => 'pending']);
        }, 3);

        \App\Support\ActionResult::flash('invitation', 'sent', $recipient->username, $space->id, $invitation->wasRecentlyCreated ? 'completed' : 'already_pending');

        return back();
    }

    public function withdraw(Request $request, Space $space, SpaceInvitation $invitation)
    {
        abort_unless($space->owner_id === $request->user()->id, 403);
        $pending = $space->invitations()->with('recipient:id,username')->whereKey($invitation->id)->firstOrFail();
        $changed = $space->invitations()->whereKey($invitation->id)->where('status', 'pending')->update(['status' => 'withdrawn']);

        \App\Support\ActionResult::flash('invitation', 'withdrawn', $pending->recipient->username, $space->id, $changed ? 'completed' : 'already_absent');
        return back();
    }

    public function respond(Request $request, string $invitation)
    {
        $data = $request->validate(['response' => 'required|in:accepted,rejected']);
        $pending = SpaceInvitation::where('user_id', $request->user()->id)->find($invitation);
        if (! $pending) {
            throw ValidationException::withMessages(['invitation' => 'Esta invitación ya no está disponible.']);
        }

        $handled = DB::transaction(function () use ($pending, $data) {
            ShelfPreferences::lockUsers([$pending->user_id]);
            $space = Space::whereKey($pending->space_id)->lockForUpdate()->first();
            if (! $space) {
                return false;
            }

            $invitation = $space->invitations()->whereKey($pending->id);
            $changed = (clone $invitation)->where('status', 'pending')->update(['status' => $data['response']]);
            if ($changed && $data['response'] === 'accepted') {
                ShelfPreferences::append($pending->user_id, $space->id);
            }

            return $changed || $invitation->where('status', $data['response'])->exists();
        }, 3);

        if (! $handled) {
            throw ValidationException::withMessages(['invitation' => 'Esta invitación ya no está disponible.']);
        }

        \App\Support\ActionResult::flash('invitation', $data['response'] === 'accepted' ? 'accepted' : 'rejected', $pending->space?->name, $pending->space_id);
        return back();
    }
}
