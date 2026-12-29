import {
  AdditiveBlending,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  type Object3D,
  Quaternion,
  RingGeometry,
  SphereGeometry,
  type Texture,
  Vector3,
} from 'three';
import { createAtmosphere } from './atmosphere';
import { createInterior, type Interior } from './interior';
import type { SceneLayer } from './layers';
import type { PlanetLook } from './looks';
import { faceViewer, UP } from './orientation';
import { createRings } from './rings';
import { applyShape, type Shape } from './shape';
import { createStarGlow, createStarSurface } from './star';
import { addMicroRelief } from './micro-relief';
import type { PlanetTextures } from './textures';

/** Radio en unidades de la escena, no es un dato científico. */
export const PLANET_RADIUS = 1;
/** Altura de las nubes, exagerada para que no se confundan con la superficie. */
const CLOUDS_RADIUS = PLANET_RADIUS * 1.006;
const HAZE_RADIUS = PLANET_RADIUS * 1.003;
/** Cuánto más rápido giran las nubes que la superficie. Valor ilustrativo. */
const CLOUDS_EXTRA_SPIN = 0.12;

/** Cuánto sobresale por cada polo la línea del eje, y su grosor. */
const AXIS_LENGTH = 0.2;
const AXIS_THICKNESS = 0.006;

/** El corte quita un cuarto de esfera, de polo a polo, a partir del meridiano 180°. */
export const CUT_ANGLE = Math.PI / 2;
/** Giro que orienta el centro del corte hacia el eje +Z. */
const CUT_FACING_ROTATION = Math.PI / 2 - CUT_ANGLE / 2;

export interface Planet {
  object: Group;
  /** Orientación del ecuador: la del planeta sin contar lo que ha girado sobre su eje. */
  equator: () => Quaternion;
  setCutaway: (open: boolean) => void;
  /** Devuelve el eje a su inclinación y pone el corte de frente. */
  faceCut: () => void;
  /** Corte detallado, o null si el astro aún tiene el de colores lisos. */
  interior: Interior | null;
  /** Sustituye los colores lisos por el corte detallado, cuando ya está listo para dibujarse. */
  useInterior: () => void;
  /** Superficie que queda alrededor del corte: tapa lo que hay detrás. */
  cutSurface: Object3D;
  setTextures: (textures: PlanetTextures) => void;
  /** Cambia solo la imagen de la superficie. */
  setSurface: (surface: Texture) => void;
  /** Da al astro su forma irregular. */
  setShape: (shape: Shape) => void;
  /** Gira el planeta hacia el este sobre su propio eje, en radianes. Negativo: hacia el oeste. */
  spin: (angle: number) => void;
}

/** `tilt` es la inclinación del eje. Al empezar, la longitud inicial mira a `cameraPosition`. */
export function createPlanet(
  look: PlanetLook,
  layers: readonly SceneLayer[],
  sunPosition: Vector3,
  tilt: Quaternion,
  cameraPosition: Vector3,
): Planet {
  const surface = new MeshStandardMaterial({ color: look.baseColor, roughness: 0.9 });
  if (look.refined.microRelief) addMicroRelief(surface);
  // Una forma irregular necesita más puntos que una esfera.
  const segments = look.shape ? 2 : 1;
  const star = look.starGlow === undefined ? null : createStarSurface(look.baseColor);
  const clouds = new MeshLambertMaterial({ transparent: true, depthWrite: false, visible: false });

  const haze = new MeshLambertMaterial({
    color: look.haze ?? 0x000000,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    visible: false,
  });

  const createShell = (cutAngle: number): Group => {
    const shell = new Group();
    shell.add(new Mesh(createSphere(PLANET_RADIUS, cutAngle, segments), star?.material ?? surface));
    if (look.haze !== undefined) shell.add(new Mesh(createSphere(HAZE_RADIUS, cutAngle), haze));
    if (look.images.clouds) shell.add(new Mesh(createSphere(CLOUDS_RADIUS, cutAngle), clouds));
    // Las capas transparentes comparten centro: se fija el orden de dentro hacia fuera.
    shell.children.forEach((mesh, index) => (mesh.renderOrder = index));
    return shell;
  };

  const whole = createShell(0);
  const cutaway = createShell(CUT_ANGLE);
  const cutSurface = cutaway.children[0] as Object3D;
  const interior = createInterior(layers, sunPosition, CUT_ANGLE, look.refined.seed);
  const flatWalls = createCutFaces(layers);
  // Los materiales tardan en compilarse: hasta entonces se ven los colores lisos.
  cutaway.add(...flatWalls);
  const useInterior = (): void => {
    if (!interior) return;
    cutaway.remove(...flatWalls);
    cutaway.add(...interior.walls);
  };
  cutaway.visible = false;

  const wholeRings = look.rings && createRings(look.rings, sunPosition, 0);
  const cutRings = look.rings && createRings(look.rings, sunPosition, CUT_ANGLE);
  if (wholeRings) whole.add(wholeRings.object);
  if (cutRings) cutaway.add(cutRings.object);

  const object = new Group();
  const axis = createAxis();
  object.add(whole, cutaway, ...axis);
  if (look.atmosphere) object.add(createAtmosphere(PLANET_RADIUS, sunPosition, look.atmosphere));
  if (look.starGlow !== undefined) object.add(createStarGlow(PLANET_RADIUS, look.starGlow));
  object.scale.y = 1 - (look.flattening ?? 0);
  /** Giro acumulado sobre el eje. */
  const turned = new Quaternion();
  const orient = (turn: number): void => {
    object.quaternion.copy(faceViewer(tilt, turn, cameraPosition));
    turned.copy(tilt).invert().multiply(object.quaternion);
  };
  orient(-((look.initialLongitude + 90) * Math.PI) / 180);

  return {
    object,
    interior,
    useInterior,
    cutSurface,
    equator: () => object.quaternion.clone().multiply(turned.clone().invert()),
    setCutaway: (open) => {
      whole.visible = !open;
      cutaway.visible = open;
    },
    faceCut: () => orient(CUT_FACING_ROTATION),
    setSurface: (texture) => {
      star?.setTexture(texture);
      surface.map = texture;
    },
    setShape: (shape) => {
      for (const shell of [whole, cutaway]) {
        shell.traverse((item) => {
          if (item instanceof Mesh && item.geometry instanceof SphereGeometry) applyShape(item.geometry, shape, true);
        });
      }
      for (const wall of flatWalls) {
        for (const { geometry } of wall.children as Mesh[]) applyShape(geometry, shape, false);
      }
      interior?.setShape(shape);
      for (const line of axis) {
        const pole = Math.sign(line.position.y);
        line.position.y = pole * (shape.radiusAt(new Vector3(0, pole, 0)) + AXIS_LENGTH / 2);
      }
    },
    setTextures: (textures) => {
      star?.setTexture(textures.surface);
      surface.color.set(0xffffff);
      surface.map = textures.surface;
      surface.normalMap = textures.normal;
      surface.roughnessMap = textures.roughness;
      surface.roughness = 1;
      surface.needsUpdate = true;
      clouds.alphaMap = textures.clouds;
      haze.visible = true;
      if (textures.rings) {
        wholeRings?.setTexture(textures.rings);
        cutRings?.setTexture(textures.rings);
      }
      clouds.visible = textures.clouds !== null;
      clouds.needsUpdate = true;
    },
    spin: (angle) => {
      object.rotateY(angle);
      turned.multiply(new Quaternion().setFromAxisAngle(UP, angle));
      // Se mueve la imagen, no la esfera, para que el hueco del corte no se desplace.
      if (clouds.alphaMap) clouds.alphaMap.offset.x -= (angle * CLOUDS_EXTRA_SPIN) / (2 * Math.PI);
    },
  };
}

/** Los dos extremos del eje de giro, que asoman por los polos. */
function createAxis(): Mesh[] {
  const material = new MeshBasicMaterial({ color: 0x9fb4d0 });
  return [1, -1].map((pole) => {
    const line = new Mesh(new CylinderGeometry(AXIS_THICKNESS, AXIS_THICKNESS, AXIS_LENGTH), material);
    line.position.y = pole * (PLANET_RADIUS + AXIS_LENGTH / 2);
    return line;
  });
}

/** Esfera sin las longitudes entre 0 y `cutAngle`, con cada punto del mapa en su sitio. */
export function createSphere(radius: number, cutAngle: number, segments = 1): SphereGeometry {
  const kept = 1 - cutAngle / (2 * Math.PI);
  const geometry = new SphereGeometry(
    radius,
    Math.round(96 * kept) * segments,
    64 * segments,
    cutAngle,
    2 * Math.PI * kept,
  );
  // SphereGeometry estira la imagen completa sobre la parte que queda: se corrige aquí.
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - kept + uv.getX(i) * kept);
  return geometry;
}

/** Las dos paredes planas del corte, con un semianillo por capa. */
function createCutFaces(layers: readonly SceneLayer[]): Group[] {
  const left = new Group();
  const right = new Group();

  layers.forEach(({ color, outerRadius }, index) => {
    const outer = outerRadius * PLANET_RADIUS;
    const inner = (layers[index + 1]?.outerRadius ?? 0) * PLANET_RADIUS;
    // La luz propia permite distinguir las capas aunque la pared quede en sombra.
    const material = new MeshStandardMaterial({
      color,
      roughness: 0.9,
      emissive: color,
      emissiveIntensity: 0.4,
    });
    left.add(new Mesh(new RingGeometry(inner, outer, 64, 1, Math.PI / 2, Math.PI), material));
    const face = new RingGeometry(inner, outer, 64, 1, -Math.PI / 2, Math.PI).rotateY(-CUT_ANGLE);
    right.add(new Mesh(face, material));
  });
  return [left, right];
}
