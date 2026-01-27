declare module '@turf/helpers' {
  import type { Feature, LineString } from 'geojson';

  export function lineString(
    coordinates: number[][],
    properties?: Record<string, unknown>,
    options?: { bbox?: number[]; id?: string | number }
  ): Feature<LineString>;
}

declare module '@turf/length' {
  import type { Feature, LineString } from 'geojson';

  export default function length(
    line: Feature<LineString>,
    options?: { units?: 'degrees' | 'radians' | 'miles' | 'kilometers' }
  ): number;
}
