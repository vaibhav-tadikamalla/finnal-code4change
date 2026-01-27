import { NextRequest, NextResponse } from 'next/server';

const ORS_API_KEY = process.env.ORS_API_KEY;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('query');

  if (!query) {
    return NextResponse.json({ error: 'Query required' }, { status: 400 });
  }

  if (!ORS_API_KEY) {
    return NextResponse.json({ error: 'ORS API key not configured' }, { status: 500 });
  }

  try {
    const response = await fetch(
      `https://api.openrouteservice.org/geocode/search?api_key=${ORS_API_KEY}&text=${encodeURIComponent(
        query
      )}&boundary.country=IN&size=5`,
      {
        headers: {
          Accept: 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Geocoding failed: ${response.status}`);
    }

    const data = await response.json();

    if (data.features && data.features.length > 0) {
      const [lng, lat] = data.features[0].geometry.coordinates;
      return NextResponse.json({
        coordinates: { lat, lng },
        name: data.features[0].properties.label,
      });
    }

    return NextResponse.json({ coordinates: null });
  } catch (error) {
    console.error('Geocoding error:', error);
    return NextResponse.json({ error: 'Geocoding failed' }, { status: 500 });
  }
}
