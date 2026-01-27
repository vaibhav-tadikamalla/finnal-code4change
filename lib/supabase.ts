import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : null;

// Database table types
export interface Database {
  public: {
    Tables: {
      incidents: {
        Row: {
          id: string;
          type: string;
          severity: string;
          lat: number;
          lng: number;
          description: string;
          reported_at: string;
          verified_count: number;
          is_active: boolean;
          reporter_id: string | null;
        };
        Insert: {
          type: string;
          severity: string;
          lat: number;
          lng: number;
          description: string;
          reporter_id?: string;
        };
        Update: {
          verified_count?: number;
          is_active?: boolean;
        };
      };
      light_data: {
        Row: {
          id: string;
          segment_id: string;
          lat: number;
          lng: number;
          intensity: number;
          source: string;
          updated_at: string;
        };
        Insert: {
          segment_id: string;
          lat: number;
          lng: number;
          intensity: number;
          source: string;
        };
        Update: {
          intensity?: number;
          updated_at?: string;
        };
      };
    };
  };
}

// Incident functions
export async function getActiveIncidents(bounds?: {
  north: number;
  south: number;
  east: number;
  west: number;
}) {
  if (!supabase) {
    console.warn('Supabase is not configured. Returning empty incidents.');
    return [];
  }

  let query = supabase
    .from('incidents')
    .select('*')
    .eq('is_active', true)
    .order('reported_at', { ascending: false });

  if (bounds) {
    query = query
      .gte('lat', bounds.south)
      .lte('lat', bounds.north)
      .gte('lng', bounds.west)
      .lte('lng', bounds.east);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function reportIncident(incident: {
  type: string;
  severity: string;
  lat: number;
  lng: number;
  description: string;
}) {
  if (!supabase) {
    throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }

  const { data, error } = await supabase
    .from('incidents')
    .insert([incident])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function verifyIncident(incidentId: string) {
  if (!supabase) {
    throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }

  const { data: current } = await supabase
    .from('incidents')
    .select('verified_count')
    .eq('id', incidentId)
    .single();

  const { data, error } = await supabase
    .from('incidents')
    .update({ verified_count: (current?.verified_count || 0) + 1 })
    .eq('id', incidentId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Light data functions
export async function getLightData(bounds: {
  north: number;
  south: number;
  east: number;
  west: number;
}) {
  if (!supabase) {
    console.warn('Supabase is not configured. Returning empty light data.');
    return [];
  }

  const { data, error } = await supabase
    .from('light_data')
    .select('*')
    .gte('lat', bounds.south)
    .lte('lat', bounds.north)
    .gte('lng', bounds.west)
    .lte('lng', bounds.east);

  if (error) throw error;
  return data;
}
