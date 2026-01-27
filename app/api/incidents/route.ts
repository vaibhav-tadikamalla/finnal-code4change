import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase is not configured' },
        { status: 503 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const north = searchParams.get('north');
    const south = searchParams.get('south');
    const east = searchParams.get('east');
    const west = searchParams.get('west');

    let query = supabase
      .from('incidents')
      .select('*')
      .eq('is_active', true)
      .order('reported_at', { ascending: false });

    if (north && south && east && west) {
      query = query
        .gte('lat', parseFloat(south))
        .lte('lat', parseFloat(north))
        .gte('lng', parseFloat(west))
        .lte('lng', parseFloat(east));
    }

    const { data, error } = await query;

    if (error) throw error;

    return NextResponse.json({ incidents: data });
  } catch (error) {
    console.error('Fetch incidents error:', error);
    return NextResponse.json({ error: 'Failed to fetch incidents' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase is not configured' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { type, severity, lat, lng, description } = body;

    if (!type || !lat || !lng) {
      return NextResponse.json(
        { error: 'Type, lat, and lng are required' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('incidents')
      .insert([
        {
          type,
          severity: severity || 'medium',
          lat,
          lng,
          description: description || '',
          reported_at: new Date().toISOString(),
          verified_count: 0,
          is_active: true,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ incident: data });
  } catch (error) {
    console.error('Create incident error:', error);
    return NextResponse.json({ error: 'Failed to create incident' }, { status: 500 });
  }
}
