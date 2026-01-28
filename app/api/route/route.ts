import { NextRequest, NextResponse } from 'next/server';

const ORS_API_KEY = process.env.ORS_API_KEY;
const ORS_BASE_URL = 'https://api.openrouteservice.org/v2';

export async function POST(request: NextRequest) {
  if (!ORS_API_KEY) {
    console.error('ORS_API_KEY is not set in environment variables');
    return NextResponse.json(
      { error: 'Server configuration error: Missing API key' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { origin, destination, alternatives } = body;

    if (!origin || !destination) {
      return NextResponse.json(
        { error: 'Origin and destination are required' },
        { status: 400 }
      );
    }

    if (!origin.lat || !origin.lng || !destination.lat || !destination.lng) {
      return NextResponse.json(
        { error: 'Invalid coordinates format' },
        { status: 400 }
      );
    }

    const distance = Math.sqrt(
      Math.pow(origin.lat - destination.lat, 2) +
        Math.pow(origin.lng - destination.lng, 2)
    );

    if (distance < 0.0005) {
      return NextResponse.json(
        {
          error:
            'Origin and destination are too close. Please select points further apart.',
        },
        { status: 400 }
      );
    }

    console.log('Requesting route from ORS:', {
      origin: [origin.lng, origin.lat],
      destination: [destination.lng, destination.lat],
    });

    const response = await fetch(
      `${ORS_BASE_URL}/directions/foot-walking/geojson`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          Authorization: ORS_API_KEY,
          Accept:
            'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8',
        },
        body: JSON.stringify({
          coordinates: [
            [origin.lng, origin.lat],
            [destination.lng, destination.lat],
          ],
          alternative_routes: alternatives
            ? {
                target_count: 3,
                weight_factor: 1.5,
                share_factor: 0.6,
              }
            : undefined,
          radiuses: [1000, 1000],
          geometry: true,
          instructions: false,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ORS API Error:', {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
      });

      if (response.status === 401) {
        return NextResponse.json(
          {
            error:
              'Invalid API key. Please check your OpenRouteService credentials.',
          },
          { status: 401 }
        );
      }

      if (response.status === 403) {
        return NextResponse.json(
          { error: 'API key does not have permission for this request.' },
          { status: 403 }
        );
      }

      if (response.status === 429) {
        return NextResponse.json(
          { error: 'API rate limit exceeded. Please try again later.' },
          { status: 429 }
        );
      }

      if (response.status === 400) {
        return NextResponse.json(
          {
            error:
              'Invalid route request. The locations may not be routable.',
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { error: `Routing service error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    if (data?.error) {
      console.error('ORS returned error payload:', data.error);
      return NextResponse.json(
        { error: data.error?.message || 'Routing service error' },
        { status: 400 }
      );
    }

    const normalizedRoutes: Array<{
      id: string;
      label: 'Fastest' | 'Safest' | 'Balanced';
      geometry: { type: string; coordinates: [number, number][] };
      summary: { distance: number; duration: number };
    }> = [];

    if (Array.isArray(data?.features)) {
      type RawRoute = {
        id: string;
        geometry: { type: string; coordinates: [number, number][] };
        summary: { distance: number; duration: number };
      };

      const rawRoutes: RawRoute[] = data.features
        .filter((feature: any) => feature?.geometry?.coordinates)
        .map((feature: any, index: number) => {
          const distance =
            feature?.properties?.summary?.distance ??
            feature?.properties?.distance ??
            0;
          const duration =
            feature?.properties?.summary?.duration ??
            feature?.properties?.duration ??
            0;
          return {
            id: `ors-route-${index + 1}`,
            geometry: feature.geometry,
            summary: { distance, duration },
          };
        });

      if (rawRoutes.length > 0) {
        const fastestIndex = rawRoutes.reduce(
          (bestIdx: number, route: RawRoute, idx: number, arr: RawRoute[]) => {
            return route.summary.duration < arr[bestIdx].summary.duration ? idx : bestIdx;
          },
          0
        );

        const remaining = rawRoutes.filter((_, idx) => idx !== fastestIndex);
        const safestCandidate = remaining[0] ?? rawRoutes[fastestIndex];
        const balancedCandidate = remaining[1] ?? remaining[0] ?? rawRoutes[fastestIndex];

        const ordered = [
          { label: 'Fastest' as const, route: rawRoutes[fastestIndex] },
          { label: 'Safest' as const, route: safestCandidate },
          { label: 'Balanced' as const, route: balancedCandidate },
        ];

        for (const entry of ordered) {
          if (!entry?.route?.geometry?.coordinates) continue;
          normalizedRoutes.push({
            id: entry.route.id,
            label: entry.label,
            geometry: entry.route.geometry,
            summary: entry.route.summary,
          });
        }
      }
    }

    if (normalizedRoutes.length === 0) {
      console.error('ORS returned no usable features:', data);
      return NextResponse.json(
        {
          error:
            'No routes found between these locations. Try moving the pins closer to roads.',
        },
        { status: 404 }
      );
    }

    console.log('ORS returned routes successfully');
    return NextResponse.json({ routes: normalizedRoutes });
  } catch (error) {
    console.error('Route API error:', error);

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid request format' }, { status: 400 });
    }

    return NextResponse.json(
      { error: 'Failed to calculate route. Please try again.' },
      { status: 500 }
    );
  }
}
