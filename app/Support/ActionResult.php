<?php

namespace App\Support;

use Illuminate\Support\Str;
use Inertia\Inertia;

final class ActionResult
{
    public static function supports(\Illuminate\Http\Request $request): bool
    {
        if ($request->isMethodSafe()) return false;
        $actions = [
            'SpaceController' => ['store', 'rename', 'destroy', 'leave', 'removeMember', 'invite', 'withdraw', 'respond', 'moveDrawer', 'placeMovieDrawer', 'placeSeriesDrawer', 'placeReadingDrawer', 'placePlacesDrawer', 'placeWishDrawer'],
            'AccountController' => ['update'],
            'MovieController' => ['store', 'update', 'rating', 'destroy'],
            'SeriesController' => ['store', 'update', 'rating', 'destroy'],
            'ReadingController' => ['store', 'update', 'rating', 'destroy'],
            'PlaceController' => ['store', 'update', 'destroy', 'storeList', 'updateList', 'destroyList'],
            'WishController' => ['store', 'update', 'status', 'destroy'],
            'WishListController' => ['store', 'update', 'destroy'],
        ];
        $route = $request->route();
        $controller = class_basename($route?->getControllerClass() ?? '');
        return in_array($route?->getActionMethod(), $actions[$controller] ?? [], true);
    }

    public static function make(string $type, string $action, ?string $label = null, ?int $spaceId = null, string $outcome = 'completed', ?int $resourceId = null): array
    {
        return ['id' => (string) Str::uuid(), 'action' => $action, 'outcome' => $outcome,
            'scope' => ['type' => $type, 'spaceId' => $spaceId, 'resourceId' => $resourceId], 'label' => $label];
    }

    public static function flash(string $type, string $action, ?string $label = null, ?int $spaceId = null, string $outcome = 'completed', ?int $resourceId = null): void
    {
        Inertia::flash('actionResult', self::make($type, $action, $label, $spaceId, $outcome, $resourceId));
    }
}
