export const apiBase =
  import.meta.env.PUBLIC_API_BASE_URL ?? "https://astro-backend.vyotish.workers.dev";

interface Place {
  label: string;
  lat: number;
  lng: number;
  tz: string;
}

export type PanchangPlaceResult =
  | { status: 200; place: Place }
  | { status: 404 | 503; place?: undefined };

export async function resolvePanchangPlace(placeId: string | null): Promise<PanchangPlaceResult> {
  if (!placeId || !/^[A-Za-z0-9:_-]{4,240}$/.test(placeId)) return { status: 404 };
  try {
    const params = new URLSearchParams({ place_id: placeId });
    const response = await fetch(`${apiBase}/api/v1/places/resolve?${params}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { status: response.status < 500 ? 404 : 503 };
    const { data } = (await response.json()) as { data?: Place };
    return data ? { status: 200, place: data } : { status: 503 };
  } catch {
    return { status: 503 };
  }
}
