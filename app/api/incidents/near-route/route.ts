import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ incidents: [] });
    }

    const body = await request.json();
    const { coordinates } = body;

    if (!coordinates || !Array.isArray(coordinates)) {
      return NextResponse.json(
        { error: 'Coordinates array required' },
        { status: 400 }
      );
    }

    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLng = Infinity;
    let maxLng = -Infinity;

    for (const [lng, lat] of coordinates) {
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
    }

    const buffer = 0.002;
    minLat -= buffer;
    maxLat += buffer;
    minLng -= buffer;
    maxLng += buffer;

    if (!supabase) {
      return NextResponse.json({ incidents: [] });
    }

    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .eq('is_active', true)
      .gte('lat', minLat)
      .lte('lat', maxLat)
      .gte('lng', minLng)
      .lte('lng', maxLng);

    if (error) throw error;

    return NextResponse.json({ incidents: data || [] });
  } catch (error) {
    console.error('Near route incidents error:', error);
    return NextResponse.json({ incidents: [] });
  }
}
