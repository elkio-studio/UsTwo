<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Facades\DB;

// Operaciones usadas dentro de transacciones de preferencias y membresías.
class ShelfPreferences
{
    public static function lockUsers(array $ids): void
    {
        sort($ids, SORT_NUMERIC);
        foreach (array_unique($ids) as $id) {
            if (DB::getDriverName() === 'sqlite') {
                DB::table('users')->where('id', $id)->update(['id' => DB::raw('id')]);
            }
            User::whereKey($id)->lockForUpdate()->firstOrFail();
        }
    }

    public static function ordered(User $user): BelongsToMany
    {
        return $user->spaces()->orderByRaw('CASE WHEN space_user.position IS NULL THEN 1 ELSE 0 END')
            ->orderBy('space_user.position')->orderBy('spaces.id');
    }

    public static function append(int $userId, int $spaceId): void
    {
        if (DB::table('space_user')->where('user_id', $userId)->where('space_id', $spaceId)->exists()) return;
        $position = (int) DB::table('space_user')->where('user_id', $userId)->max('position');
        // Compatibilidad con altas iniciales de seeders o membresías heredadas.
        foreach (DB::table('space_user')->where('user_id', $userId)->whereNull('position')->orderBy('space_id')->pluck('space_id') as $id) {
            DB::table('space_user')->where('user_id', $userId)->where('space_id', $id)->update(['position' => ++$position]);
        }
        $position++;
        DB::table('space_user')->insert(['user_id' => $userId, 'space_id' => $spaceId, 'position' => $position]);
    }
}
