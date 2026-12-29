import {
  CircleGeometry,
  Color,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  type WebGLRenderer,
} from 'three';
import { layerFragmentShader, layerVertexShader, MATERIAL_INDEX, MAX_LAYERS } from './layer-shader';
import { applyShape, type Shape } from './shape';
import { thinLayer, type LayerDetail, type SceneLayer } from './layers';

export type Quality = 'low' | 'high';

/** Ruidos que se suman en cada calidad. */
const OCTAVES: Record<Quality, number> = { low: 2, high: 4 };
/** Lo mismo con los materiales nuevos: los que serían más finos que un píxel no se calculan. */
const REFINED_OCTAVES: Record<Quality, number> = { low: 3, high: 6 };
/** Lo que avanza el movimiento por segundo. Ilustrativo: en la realidad no se vería a simple vista. */
const FLOW_SPEED = 0.09;
/** Con qué rapidez se resalta una capa (mayor = antes). */
const HIGHLIGHT_SPEED = 10;
const HIGHLIGHTED = 1.1;
const DIMMED = 0.42;

/** Parte de la vista ampliada que ocupa la capa fina, y aumento del dibujo de los materiales. */
const LENS_SHARE = 0.4;
const LENS_ZOOM = 14;
/** Dónde está en la pared derecha lo que se amplía, en radianes desde el ecuador. */
const LENS_LATITUDE = 0.6;

export interface Lens {
  /** Capa que se amplía. */
  layer: number;
  /** Lo que abarca a lo ancho y a lo alto, en radios del astro. */
  size: number;
  /** Punto ampliado, en los ejes del corte. */
  target: Vector3;
  /** Capa a esa altura de la vista (0 arriba y 1 abajo), o null si es el exterior. */
  layerAt: (height: number) => number | null;
  /** Dibuja la vista en ese hueco del lienzo, en píxeles desde la esquina inferior izquierda. */
  render: (renderer: WebGLRenderer, x: number, y: number, side: number) => void;
}

export interface Interior {
  walls: Mesh[];
  lens: Lens | null;
  /** Capa a esa distancia del centro, en radios. */
  layerAt: (radius: number) => number;
  setHighlighted: (layer: number | null) => void;
  setQuality: (quality: Quality) => void;
  /** Da a las paredes el borde de un astro irregular. */
  setShape: (shape: Shape) => void;
  /** Avanza el movimiento de los fluidos, salvo con `moving` a false, y el resaltado. */
  update: (seconds: number, moving: boolean) => void;
}

/** Las dos paredes del corte con materiales, o null si a las capas les faltan datos. */
export function createInterior(
  layers: readonly SceneLayer[],
  sunPosition: Vector3,
  cutAngle: number,
  /** Con un número propio de cada astro, usa los materiales nuevos. Su dibujo cambia con él. */
  refinedSeed?: number,
): Interior | null {
  const details = layers.flatMap(({ detail }) => detail ?? []);
  if (layers.length === 0 || details.length < layers.length || layers.length > MAX_LAYERS) return null;

  const refined = refinedSeed !== undefined;
  const octaves = refined ? REFINED_OCTAVES : OCTAVES;
  const uniforms = {
    ...createUniforms(layers, details, sunPosition),
    octaves: { value: octaves.high },
    ...(refined && {
      corners: { value: 8 },
      seed: { value: new Vector3(3.17, 5.71, 9.43).multiplyScalar(refinedSeed + 1) },
      // Dirección intermedia entre las que miran las dos paredes.
      crease: { value: new Vector3(-Math.sin(cutAngle), 0, 1 + Math.cos(cutAngle)).normalize() },
    }),
  };
  const createMaterial = (zoom: number): ShaderMaterial =>
    new ShaderMaterial({
      uniforms: { ...uniforms, zoom: { value: zoom } },
      // Solo se compilan los materiales que tiene este astro.
      defines: {
        ...Object.fromEntries(details.map(({ material: id }) => [`USE_${id}`, true])),
        ...(refined && { REFINED: true }),
      },
      vertexShader: layerVertexShader,
      fragmentShader: layerFragmentShader,
    });

  const material = createMaterial(1);
  const left = new CircleGeometry(1, 128, Math.PI / 2, Math.PI);
  const right = new CircleGeometry(1, 128, -Math.PI / 2, Math.PI).rotateY(-cutAngle);
  const walls = [new Mesh(left, material), new Mesh(right, material)];

  const layerAt = (radius: number): number => {
    const inner = layers.findIndex((_, index) => radius >= (layers[index + 1]?.outerRadius ?? 0));
    return Math.max(0, inner);
  };

  const lensMaterial = createMaterial(LENS_ZOOM);
  const lens = createLens(layers, lensMaterial, layerAt, cutAngle);

  const targets = layers.map(() => 1);
  return {
    walls,
    lens,
    layerAt,
    setHighlighted: (layer) => {
      targets.forEach((_, index) => {
        targets[index] = layer === null ? 1 : index === layer ? HIGHLIGHTED : DIMMED;
      });
    },
    setQuality: (quality) => {
      uniforms.octaves.value = octaves[quality];
    },
    setShape: (shape) => {
      for (const { geometry } of walls) applyShape(geometry, shape, false);
    },
    update: (seconds, moving) => {
      if (moving) uniforms.time.value += seconds * FLOW_SPEED;
      const progress = 1 - Math.exp(-HIGHLIGHT_SPEED * seconds);
      targets.forEach((target, index) => {
        const current = uniforms.highlight.value[index] ?? 1;
        uniforms.highlight.value[index] = current + (target - current) * progress;
      });
    },
  };
}

function createUniforms(layers: readonly SceneLayer[], details: LayerDetail[], sunPosition: Vector3) {
  // Los huecos libres se rellenan: WebGL exige listas del tamaño declarado.
  const fill = <T>(values: T[], empty: () => T): T[] =>
    Array.from({ length: MAX_LAYERS }, (_, index) => values[index] ?? empty());
  return {
    count: { value: layers.length },
    outer: { value: fill(layers.map(({ outerRadius }) => outerRadius), () => 0) },
    material: { value: fill(details.map(({ material }) => MATERIAL_INDEX[material]), () => 0) },
    tint: { value: fill(layers.map(({ color }) => new Color(color)), () => new Color()) },
    heat: { value: fill(details.map(({ heat }) => new Vector2(...heat)), () => new Vector2()) },
    flow: { value: fill(details.map(({ flows }) => (flows ? 1 : 0)), () => 0) },
    edgeWidth: { value: fill(details.map(({ edgeWidth }) => edgeWidth), () => 0) },
    highlight: { value: fill<number>([], () => 1) },
    time: { value: 0 },
    sunPosition: { value: sunPosition },
  };
}

/** Vista ampliada del borde del astro, con el exterior arriba. No cambia las proporciones del corte. */
function createLens(
  layers: readonly SceneLayer[],
  material: ShaderMaterial,
  layerAt: (radius: number) => number,
  cutAngle: number,
): Lens | null {
  const layer = thinLayer(layers);
  const thin = layer === null ? undefined : layers[layer];
  if (layer === null || !thin) return null;
  const thickness = thin.outerRadius - (layers[layer + 1]?.outerRadius ?? 0);
  const size = thickness / LENS_SHARE;
  const top = thin.outerRadius + (layer === 0 ? size * 0.12 : (size - thickness) / 2);

  const visible = Math.min(top, 1);
  const height = visible - (top - size);
  const mesh = new Mesh(new PlaneGeometry(size, height).translate(0, visible - height / 2, 0), material);
  const scene = new Scene();
  scene.add(mesh);
  const camera = new OrthographicCamera(-size / 2, size / 2, top, top - size, 0.1, 10);
  camera.position.z = 1;

  const target = new Vector3(
    Math.cos(LENS_LATITUDE) * Math.cos(cutAngle),
    Math.sin(LENS_LATITUDE),
    Math.cos(LENS_LATITUDE) * Math.sin(cutAngle),
  ).multiplyScalar(thin.outerRadius - thickness / 2);

  return {
    layer,
    size,
    target,
    layerAt: (fraction) => {
      const radius = top - fraction * size;
      return radius > 1 ? null : layerAt(radius);
    },
    render: (renderer, left, bottom, side) => {
      renderer.setViewport(left, bottom, side, side);
      renderer.setScissor(left, bottom, side, side);
      renderer.setScissorTest(true);
      renderer.autoClear = false;
      renderer.clear();
      renderer.render(scene, camera);
      renderer.autoClear = true;
      renderer.setScissorTest(false);
    },
  };
}
