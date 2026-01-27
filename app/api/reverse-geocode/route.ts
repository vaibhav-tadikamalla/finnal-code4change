import { NextRequest, NextResponse } from 'next/server';

const ORS_API_KEY = process.env.ORS_API_KEY;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  if (!lat || !lng) {
    return NextResponse.json({ error: 'lat and lng required' }, { status: 400 });
  }

  if (!ORS_API_KEY) {
    return NextResponse.json({ error: 'ORS API key not configured' }, { status: 500 });
  }

  try {
    const response = await fetch(
      `https://api.openrouteservice.org/geocode/reverse?api_key=${ORS_API_KEY}&point.lat=${lat}&point.lon=${lng}&size=1`
    );

    if (!response.ok) {
      throw new Error(`Reverse geocoding failed: ${response.status}`);
    }

    const data = await response.json();
    if (data.features && data.features.length > 0) {
      const label = data.features[0].properties.label || 'Unknown location';
      return NextResponse.json({ label });
    }

    return NextResponse.json({ label: 'Unknown location' });
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return NextResponse.json({ error: 'Reverse geocoding failed' }, { status: 500 });
  }
}
