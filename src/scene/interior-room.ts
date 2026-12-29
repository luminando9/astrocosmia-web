/** Ancho de los datos de una capa con sus márgenes, en píxeles, como en InteriorPanel.astro. */
const INFO_WIDTH = 276;
/** Radio del astro respecto al lado menor de la escena, con un poco de margen para la atmósfera. */
const BODY_RADIUS = 0.39;
/** Píxeles que se aparta el astro aunque quepa todo. */
const MIN_SHIFT = 72;

/** Píxeles que hay que apartar el astro para que los datos no lo tapen; null si no caben a su lado. */
export function shiftBeside(width: number, height: number): number | null {
  const radius = BODY_RADIUS * Math.min(width, height);
  const spare = width / 2 - radius;
  const needed = Math.max(MIN_SHIFT, INFO_WIDTH - spare);
  return needed <= spare ? needed : null;
}
