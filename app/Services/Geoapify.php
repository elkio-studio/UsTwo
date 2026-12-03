<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class Geoapify
{
    public function geocode(string $operation, array $parameters): array
    {
        $key = config('services.geoapify.search_key');

        if (! $key) {
            throw ValidationException::withMessages(['search' => 'La búsqueda de lugares no está configurada.']);
        }

        try {
            $response = Http::acceptJson()->connectTimeout(3)->timeout(6)
                ->get('https://api.geoapify.com/v1/geocode/'.$operation, [
                    ...$parameters, 'apiKey' => $key, 'format' => 'json', 'lang' => 'es', 'limit' => $operation === 'reverse' ? 5 : 20,
                ]);
        } catch (ConnectionException) {
            throw ValidationException::withMessages(['search' => 'No se pudo conectar con el buscador.']);
        }

        if ($response->status() === 429) {
            throw ValidationException::withMessages(['search' => 'El buscador ha alcanzado su límite. Inténtalo más tarde.']);
        }

        $results = $response->json('results');

        if (! $response->successful() || ! is_array($results)) {
            throw ValidationException::withMessages(['search' => 'El buscador de lugares no está disponible.']);
        }

        $street = $operation === 'reverse' ? null : $response->json('query.parsed.street');
        $terms = is_string($street) ? preg_split('/[^a-z0-9]+/', strtolower(Str::ascii($street)), -1, PREG_SPLIT_NO_EMPTY) : [];
        $terms = array_diff($terms, ['calle', 'avenida', 'av', 'paseo', 'plaza', 'de', 'del', 'la', 'el', 'los', 'las', 'street', 'road']);

        $postcode = $operation === 'reverse' ? null : ($response->json('query.parsed.postcode') ?? $parameters['postcode'] ?? null);
        $postcode = is_string($postcode) ? strtoupper(preg_replace('/\\s+/', '', $postcode)) : null;

        return collect($results)
            ->filter(function ($result) use ($terms, $postcode) {
                if (! is_array($result)) {
                    return false;
                }
                if ($postcode && strtoupper(preg_replace('/\\s+/', '', (string) ($result['postcode'] ?? ''))) !== $postcode) {
                    return false;
                }
                if ($terms === []) {
                    return true;
                }
                $actual = strtolower(Str::ascii((string) ($result['street'] ?? '')));
                foreach ($terms as $term) {
                    if (! str_contains($actual, $term)) {
                        return false;
                    }
                }
                return true;
            })
            ->filter(fn ($result) => is_array($result)
                && is_numeric($result['lat'] ?? null) && abs((float) $result['lat']) <= 90
                && is_numeric($result['lon'] ?? null) && abs((float) $result['lon']) <= 180
                && is_string($result['formatted'] ?? null) && trim($result['formatted']) !== '')
            ->take(5)
            ->map(fn ($result) => [
                'name' => mb_substr(($result['name'] ?? null) ?: $result['formatted'], 0, 255),
                'address' => $result['formatted'],
                'latitude' => (float) $result['lat'],
                'longitude' => (float) $result['lon'],
            ])->values()->all();
    }
}
