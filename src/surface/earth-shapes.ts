import type { Feature, XY } from './earth-data';
import type { SurfacePoint } from './places/sky-position';

// Este archivo no depende de Three.js ni del navegador. Mismos ejes que terrain.ts: +X es el este y +Z el sur.

/** Área con signo: positiva si el contorno gira como las agujas del reloj visto desde arriba. */
export function areaOf(ring: readonly XY[]): number {
  let twice = 0;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length]!;
    twice += a.x * b.z - b.x * a.z;
  }
  return twice / 2;
}

/** Contorno sin puntos repetidos ni el de cierre. El exterior queda con área positiva y los patios, con negativa. */
export function tidy(ring: readonly XY[], outer: boolean): XY[] {
  const points = ring.filter((p, i) => {
    const before = ring[(i + ring.length - 1) % ring.length]!;
    return Math.hypot(p.x - before.x, p.z - before.z) > 0.05;
  });
  return areaOf(points) > 0 === outer ? points : points.reverse();
}

/** Hacia fuera del edificio, de longitud 1, en el lado que va de `a` a `b`. */
export function outward(a: XY, b: XY): XY {
  const length = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  return { x: (b.z - a.z) / length, z: -(b.x - a.x) / length };
}

/** El contorno movido `metres` hacia dentro; negativo, hacia fuera. Null si no cabe. */
export function inset(ring: readonly XY[], metres: number): XY[] | null {
  const moved = ring.map((p, i) => {
    const one = outward(ring[(i + ring.length - 1) % ring.length]!, p);
    const two = outward(p, ring[(i + 1) % ring.length]!);
    // En una esquina muy cerrada el vértice se iría lejísimos.
    const reach = metres / Math.max(0.35, 1 + one.x * two.x + one.z * two.z);
    return { x: p.x - (one.x + two.x) * reach, z: p.z - (one.z + two.z) * reach };
  });
  if (metres > 0) {
    // Si un lado se da la vuelta, el tejado se cruzaría consigo mismo.
    for (const [i, a] of ring.entries()) {
      const j = (i + 1) % ring.length;
      const b = ring[j]!;
      if ((b.x - a.x) * (moved[j]!.x - moved[i]!.x) + (b.z - a.z) * (moved[j]!.z - moved[i]!.z) <= 0) return null;
    }
    if (areaOf(ring) > 0 && areaOf(moved) < 0.25 * areaOf(ring)) return null;
  }
  return moved;
}

/** Tramos de fachada: los lados seguidos que casi no giran forman uno, con las ventanas repartidas en su largo. */
export function facadeRuns(ring: readonly XY[]): XY[][] {
  const count = ring.length;
  const turns = ring.map((p, i) => {
    const one = outward(ring[(i + count - 1) % count]!, p);
    const two = outward(p, ring[(i + 1) % count]!);
    return one.x * two.x + one.z * two.z < 0.9;
  });
  const first = Math.max(0, turns.indexOf(true));
  const runs: XY[][] = [];
  let run: XY[] = [ring[first]!];
  for (let k = 1; k <= count; k++) {
    const i = (first + k) % count;
    run.push(ring[i]!);
    if (turns[i] || k === count) {
      runs.push(run);
      run = [ring[i]!];
    }
  }
  return runs;
}

/** Distancia aproximada en metros al centro de París hasta la que se usan sus fachadas de piedra y tejados de cinc. */
const PARIS = { latitude: 48.8606, longitude: 2.3376, reach: 5300 } as const;

export function isCentralParis({ latitude, longitude }: SurfacePoint): boolean {
  const east = ((((longitude - PARIS.longitude + 540) % 360) + 360) % 360) - 180;
  const metres = Math.hypot((latitude - PARIS.latitude) * 111200, east * 73200);
  return metres < PARIS.reach;
}

export type BuildingStyle = 'paris' | 'house' | 'block' | 'tower' | 'plain';

/**
 * Altura y aspecto de un edificio. Si el mapa da la altura, se respeta. Si no, se estima: en el centro de París, las
 * cinco a siete plantas habituales; en otros sitios, según lo que ocupa.
 */
export function describeBuilding(
  { height, base, measured, rings }: Pick<Feature, 'height' | 'base' | 'measured' | 'rings'>, paris: boolean,
): { height: number; style: BuildingStyle } {
  const outer = rings[0] ?? [];
  const area = Math.abs(areaOf(outer));
  const at = outer[0] ?? { x: 0, z: 0 };
  // Igual en toda la manzana, para que las cornisas vayan a la par.
  const block = Math.abs(Math.sin(Math.floor(at.x / 70) * 12.99 + Math.floor(at.z / 70) * 78.23));
  const guess = paris
    ? area < 45 ? 3.5 : area < 110 ? 8 : 17 + 4 * block
    : area < 30 ? 3 : area < 400 ? height : Math.max(height, 6);
  const metres = Math.max(base + 1, measured ? height : guess);
  if (base > 0 || area < 14 || metres < 3.2) return { height: metres, style: 'plain' };
  if (metres > 38) return { height: metres, style: 'tower' };
  if (paris) return { height: metres, style: metres > 7.5 ? 'paris' : 'plain' };
  return { height: metres, style: outer.length <= 7 && area < 380 && metres < 11 ? 'house' : 'block' };
}
