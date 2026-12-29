import { Color, GLSL3, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector3, type PerspectiveCamera, type WebGLRenderer } from 'three';
import type { LayerMaterial } from '../schema/body';
import { hashFaceShader, refinedMaterialsShader, reliefShader } from '../scene/relief-shader';
import { heatOf, layerColor } from '../scene/layers';
import type { Journey, JourneyPoint } from './journey';

/** Kilómetros que mide una unidad del dibujo. Es ilustrativo: solo sirve para que se note que se avanza. */
const UNIT = 420;

/** Aspecto de una capa por dentro, todo inventado. Los colores y los materiales son los del corte de la ficha. */
export interface InsideLook {
  /** Capas horizontales: 0, ninguna; 1, muy marcadas. */
  strata: number;
  /** Gotas que caen. */
  drops: number;
  /** Motas de elementos pesados. */
  specks: number;
  /** Cuánto se mueve por sí solo. */
  flow: number;
  /** Cuánto deja ver a lo lejos. */
  clear: number;
}

/** Materiales del corte que se saben dibujar por dentro. Para un astro rocoso se añade aquí el suyo. */
const MATERIAL_CODE: Partial<Record<LayerMaterial, string>> = {
  // El gas del corte sigue la curva del astro: aquí se le da un trozo pequeño de su borde, con las bandas tumbadas.
  gas: `pixelSize *= 0.07; vPoint = vec3(20.0 + 0.07 * q.y, 1.6 * q.x, 9.0 * q.z); look = gas(vPoint, vPoint.x, base, time);
    look.color *= 0.8 * pow(dot(look.color, vec3(1.0)) / dot(base, vec3(1.0)), 3.0);`,
  metallicHydrogen: 'look = metallicHydrogen(0.36 * q, base, time);',
  fluid: 'look = fluid(0.55 * q, base, time);',
};

const VERTEX = /* glsl */ `
out vec3 vDirection;
void main() {
  vec3 view = vec3(position.x / projectionMatrix[0][0], position.y / projectionMatrix[1][1], -1.0);
  vDirection = view * mat3(viewMatrix);
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const fragment = (materials: readonly LayerMaterial[], steps: number): string => /* glsl */ `
precision highp float;
in vec3 vDirection;
out vec4 result;
uniform vec3 eye;
uniform vec3 tint;
uniform float heat;
uniform float time;
uniform float strata;
uniform float drops;
uniform float specks;
uniform float clear;
uniform float pixel;
uniform float opacity;
uniform float rush;
uniform int octaves;
uniform float weights[${materials.length}];

struct Look {
  vec3 color;
  float gloss;
};
// Los materiales del corte esperan este punto.
vec3 vPoint;
${hashFaceShader}
${reliefShader}
${refinedMaterialsShader}

Look lookAt(vec3 p, vec3 base) {
  // En una capa estable, el dibujo se aplasta en láminas.
  vec3 q = p * mix(vec3(1.0), vec3(0.32, 3.2, 0.32), strata);
  Look sum = Look(vec3(0.0), 0.0);
  vec3 steep = vec3(0.0);
  Look look;
  ${materials.map((id, i) => `if (weights[${i}] > 0.0) { ${MATERIAL_CODE[id]} sum.color += weights[${i}] * look.color; sum.gloss += weights[${i}] * look.gloss; steep += weights[${i}] * slope; }`).join('\n  ')}
  slope = steep;
  return sum;
}

float cellHash(vec2 cell) {
  vec3 p = fract(vec3(cell.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

// Gotas en cilindros alrededor de la mirada: cada vez más lejos y más pequeñas.
float falling(vec3 direction) {
  float level = max(length(direction.xz), 0.05);
  vec2 around = vec2(atan(direction.x, direction.z) / 6.2832, direction.y / level);
  float sum = 0.0;
  for (int i = 0; i < 3; i++) {
    float far = 1.0 + 0.9 * float(i);
    vec2 at = vec2(around.x * floor(46.0 * far), around.y * 2.6 * far + (0.9 / far + 0.25) * time * 7.0 + eye.y * 1.2 / far);
    float column = floor(at.x);
    at.y += 7.3 * cellHash(vec2(column, float(i)));
    vec2 cell = vec2(column, floor(at.y));
    float own = cellHash(cell + 17.0 * float(i));
    vec2 within = fract(at) - vec2(0.5 + 0.5 * (own - 0.5), 0.5);
    float thin = 0.045 + 0.05 * fract(own * 7.7);
    float drop = smoothstep(thin, 0.0, abs(within.x)) * smoothstep(0.42, 0.0, abs(within.y));
    sum += step(0.45, own) * drop * drop / far;
  }
  return sum * smoothstep(0.06, 0.4, level);
}

// Motas redondas a tres distancias: las cercanas pasan más deprisa.
float motes(vec3 direction) {
  float sum = 0.0;
  for (int i = 0; i < 3; i++) {
    float far = 5.0 + 5.0 * float(i);
    vec3 at = eye * 2.2 + direction * far + 13.0 * float(i) + vec3(0.0, -1.5 * time, 0.0);
    vec3 own = hash3(floor(at));
    float off = length(fract(at) - 0.2 - 0.6 * own);
    float size = 0.03 + 0.07 * own.x * own.x;
    sum += step(0.55, own.z) * (smoothstep(size, 0.3 * size, off) + 0.22 * smoothstep(3.0 * size, 0.0, off)) * (1.0 - 0.22 * float(i));
  }
  return sum;
}

void main() {
  vec3 direction = normalize(vDirection);
  // Más caliente, más claro, como en el corte. Hacia abajo siempre está más caliente.
  float warm = 0.42 + 0.95 * heat;
  vec3 glow = mix(tint, vec3(1.0, 0.72, 0.42), 0.55 * smoothstep(0.35, 0.5, heat));
  vec3 behind = glow * warm * mix(0.12, 0.62, smoothstep(0.85, -0.95, direction.y));
  vec3 sum = vec3(0.0);
  float through = 1.0;
  for (int k = 0; k < ${steps}; k++) {
    float f = (float(k) + 0.5) / float(${steps});
    float away = 0.35 + 6.5 * f * f;
    vec3 p = eye + direction * away;
    pixelSize = away * pixel + 0.012;
    Look look = lookAt(p, tint);
    // Lo claro del material es lo que tapa: así quedan pliegues sueltos y se ve más allá.
    float bright = dot(look.color, vec3(0.333)) / max(dot(tint, vec3(0.333)), 0.01);
    float covered = smoothstep(0.88, 1.16, bright) * mix(0.95, 0.62, clear);
    float lit = 0.85 + 0.75 * clamp(-slope.y * 5.0, -0.8, 1.0) + 1.5 * look.gloss * pow(clamp(0.5 - 3.0 * dot(slope, direction), 0.0, 1.0), 5.0);
    vec3 seen = look.color * mix(vec3(1.0), glow / max(tint, 0.05), 0.5) * warm * lit * 1.5;
    seen = mix(behind, seen, exp(-away * mix(0.36, 0.17, clear)));
    sum += through * covered * seen;
    through *= 1.0 - covered;
    if (through < 0.03) break;
  }
  vec3 shown = sum + through * behind;
  if (drops > 0.0) shown += drops * falling(direction) * vec3(1.0, 0.93, 0.72) * 0.62;
  if (specks > 0.0) {
    shown += specks * vec3(1.0, 0.78, 0.5) * motes(direction);
  }
  // Al ir muy deprisa, los detalles se apagan un poco: si no, parpadearían.
  shown = mix(shown, behind, 0.35 * rush);
  result = vec4(shown, opacity);
}`;

export interface Inside {
  /** Dibuja sobre lo que ya hay, con `opacity`. `speed`, en km/s. */
  render: (camera: PerspectiveCamera, at: { x: number; depth: number; z: number }, point: JourneyPoint, seconds: number, speed: number, opacity: number, rows: number) => void;
  setHigh: (high: boolean) => void;
  /** Compila antes de llegar, para que no haya un tirón. */
  prepare: (camera: PerspectiveCamera) => void;
}

export function createInside(renderer: WebGLRenderer, journey: Journey, looks: readonly InsideLook[]): Inside {
  const materials = [...new Set(journey.layers.flatMap(({ layer }) => layer.interior?.material ?? []))];
  for (const id of materials) if (!MATERIAL_CODE[id]) throw new Error(`Falta dibujar por dentro el material "${id}"`);
  // Los mismos números de color que en el corte, sin pasarlos a lineales: aquí se escriben tal cual en la pantalla.
  const tints = journey.layers.map(({ layer }) => {
    const { r, g, b } = new Color(layerColor(layer)).convertLinearToSRGB();
    return new Vector3(r, g, b);
  });
  const uniforms = {
    eye: { value: new Vector3() },
    tint: { value: new Vector3() },
    heat: { value: 0 },
    time: { value: 0 },
    strata: { value: 0 },
    drops: { value: 0 },
    specks: { value: 0 },
    clear: { value: 0 },
    pixel: { value: 0.001 },
    opacity: { value: 1 },
    rush: { value: 0 },
    octaves: { value: 2 },
    corners: { value: 8 },
    weights: { value: materials.map(() => 0) },
  };
  const materialFor = (steps: number): ShaderMaterial =>
    new ShaderMaterial({
      glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader: fragment(materials, steps), uniforms, transparent: true, depthTest: false, depthWrite: false,
    });
  const qualities = { high: materialFor(4), low: materialFor(3) };
  const mesh = new Mesh(new PlaneGeometry(2, 2), qualities.high);
  mesh.frustumCulled = false;
  const scene = new Scene();
  scene.add(mesh);

  return {
    setHigh: (high) => {
      mesh.material = high ? qualities.high : qualities.low;
      uniforms.octaves.value = high ? 2 : 1;
    },
    prepare: (camera) => renderer.compile(scene, camera),
    render: (camera, { x, depth, z }, point, seconds, speed, opacity, rows) => {
      const { layer, neighbour, share } = point;
      const mix = (of: (index: number) => number): number => (neighbour === null ? of(layer) : of(layer) * (1 - share) + of(neighbour) * share);
      const look = (key: keyof InsideLook) => mix((index) => looks[index]?.[key] ?? 0);
      for (const key of ['strata', 'drops', 'specks', 'clear'] as const) uniforms[key].value = look(key);
      uniforms.time.value += seconds * 0.09 * look('flow');
      const [own, other] = [tints[layer], tints[neighbour ?? layer]];
      if (own && other) uniforms.tint.value.copy(own).lerp(other, share);
      uniforms.weights.value = materials.map((id) => mix((index) => (journey.layers[index]?.layer.interior?.material === id ? 1 : 0)));
      uniforms.heat.value = point.temperature === null ? uniforms.heat.value : heatOf(point.temperature);
      uniforms.eye.value.set(x / UNIT, -depth / UNIT, z / UNIT);
      uniforms.rush.value = Math.min(1, speed / 3000);
      uniforms.opacity.value = opacity;
      uniforms.pixel.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / rows;
      renderer.autoClear = opacity >= 1;
      renderer.render(scene, camera);
      renderer.autoClear = true;
    },
  };
}
