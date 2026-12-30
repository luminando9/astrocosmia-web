import { Color, GLSL3, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector3, type PerspectiveCamera, type WebGLRenderer } from 'three';
import type { LayerMaterial } from '../schema/body';
import { hashFaceShader, refinedMaterialsShader, reliefShader } from '../scene/relief-shader';
import { heatOf, layerColor, toSceneLayers } from '../scene/layers';
import type { Journey, JourneyPoint } from './journey';

/**
 * Unidades del dibujo que mide el radio del astro. Es ilustrativo: solo sirve para que se note que se avanza. Así,
 * cruzar un astro pequeño y uno grande se parece.
 */
const RADIUS_UNITS = 166;
/** Parte del radio que hay que recorrer por segundo para que los detalles se apaguen del todo. */
const BLUR = 0.043;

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

/** Materiales del corte que se saben dibujar por dentro. */
const MATERIAL_CODE: Partial<Record<LayerMaterial, string>> = {
  // El gas del corte sigue la curva del astro: aquí se le da un trozo pequeño de su borde, con las bandas tumbadas.
  gas: `pixelSize *= 0.07; vPoint = vec3(20.0 + 0.07 * q.y, 1.6 * q.x, 9.0 * q.z); look = gas(vPoint, vPoint.x, base, time);
    look.color *= 0.8 * pow(dot(look.color, vec3(1.0)) / dot(base, vec3(1.0)), 3.0);`,
  metallicHydrogen: 'look = metallicHydrogen(0.36 * q, base, time);',
  plasma: `look = plasma(0.35 * q, base, time, 0.0);
    if (convection > 0.0) {
      vec3 stableSlope = slope;
      Look cells = plasma(0.35 * q, base, time, 1.0);
      slope = mix(stableSlope, slope, convection);
      look.color = mix(look.color, cells.color, convection);
    }`,
  fluid: 'look = fluid(0.55 * q, base, time);',
  liquidMetal: 'look = liquidMetal(0.5 * q, base, time);',
  ice: 'look = ice(0.3 * q, base);',
  icyRock: 'look = icyRock(0.3 * q, base);',
  rubble: 'look = rubble(0.3 * q, base);',
  fracturedRock: 'look = fracturedRock(0.3 * q, base);',
  rock: 'look = rock(0.3 * q, base);',
  solidMetal: 'look = solidMetal(0.24 * q, base);',
};
/** Estos no dejan ver a través: se dibujan como la pared de un pozo que baja con la mirada. */
const SOLID: readonly LayerMaterial[] = ['rock', 'solidMetal', 'ice', 'icyRock', 'rubble', 'fracturedRock'];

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
uniform float convection;
uniform float pixel;
uniform float opacity;
uniform float rush;
uniform float solid;
// El límite nítido más cercano: a cuánto está, positivo hacia abajo, y cómo es lo de detrás.
uniform float limit;
uniform vec3 limitTint;
uniform float limitHeat;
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

// Más caliente, más claro, como en el corte.
float warmth(float hot) {
  return 0.42 + 0.95 * hot;
}

vec3 glowOf(vec3 base, float hot) {
  return mix(base, vec3(1.0, 0.72, 0.42), 0.55 * smoothstep(0.35, 0.5, hot));
}

// La pared del pozo: un solo punto por píxel.
vec3 wall(vec3 direction, vec3 behind) {
  float away = 2.2 / max(length(direction.xz), 0.02);
  vec3 p = eye + direction * away;
  float past = limit == 0.0 ? 0.0 : step(abs(limit), direction.y * away * -sign(limit));
  vec3 base = mix(tint, limitTint, past);
  float warm = warmth(mix(heat, limitHeat, past));
  pixelSize = 0.35 * away * pixel / max(length(direction.xz), 0.1);
  Look look = lookAt(p, base);
  vec3 inward = -normalize(vec3(direction.x, 0.0, direction.z) + 1e-5);
  float lit = 0.75 + 0.5 * clamp(dot(normalize(inward - 3.0 * slope), normalize(vec3(0.3, 0.55, 0.0) - direction)), 0.0, 1.0);
  float shine = look.gloss * pow(clamp(dot(normalize(inward - 2.0 * slope), -direction), 0.0, 1.0), 12.0);
  vec3 seen = look.color * warm * lit * 1.4 + base * shine * 0.25;
  // Una capa muy clara taparía los textos y no dejaría ver el relieve.
  seen *= 1.0 - 0.42 * smoothstep(0.55, 0.85, dot(base, vec3(0.333)));
  // La línea del límite se marca un poco.
  if (limit != 0.0) seen *= 1.0 - 0.45 * smoothstep(0.03, 0.0, abs(direction.y * away + limit));
  return mix(seen, behind, 1.0 - exp(-max(away - 2.2, 0.0) * 0.2));
}

void main() {
  vec3 direction = normalize(vDirection);
  float warm = warmth(heat);
  vec3 glow = glowOf(tint, heat);
  // Hacia abajo siempre está más caliente.
  float down = mix(0.12, 0.62, smoothstep(0.85, -0.95, direction.y));
  vec3 behind = glow * warm * down;
  if (limit != 0.0) {
    // La capa de al lado se adivina antes de llegar a su límite.
    float reach = abs(limit) / max(-direction.y * sign(limit), 0.001);
    behind = mix(behind, glowOf(limitTint, limitHeat) * warmth(limitHeat) * down * 1.15, exp(-0.35 * reach));
  }
  if (solid > 0.5) {
    result = vec4(mix(wall(direction, behind), behind, 0.35 * rush), opacity);
    return;
  }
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
  // Donde la tabla no da la temperatura, el brillo es el del corte: el de los extremos de la capa.
  const heats = toSceneLayers(journey.layers.map(({ layer }) => layer)).map(({ detail }) => detail?.heat ?? [0, 0] as const);
  const heatAt = (depth: number, index: number): number => {
    const own = journey.layers[index];
    const [from, to] = heats[index] ?? [0, 0];
    return own ? from + (to - from) * Math.min(1, Math.max(0, (depth - own.top) / (own.bottom - own.top))) : 0;
  };
  const isSolid = journey.layers.map(({ layer }) => layer.interior !== undefined && SOLID.includes(layer.interior.material));
  const [unit, blurred] = [journey.radius / RADIUS_UNITS, journey.radius * BLUR];
  const uniforms = {
    eye: { value: new Vector3() },
    tint: { value: new Vector3() },
    heat: { value: 0 },
    time: { value: 0 },
    strata: { value: 0 },
    drops: { value: 0 },
    specks: { value: 0 },
    clear: { value: 0 },
    convection: { value: 0 },
    pixel: { value: 0.001 },
    solid: { value: 0 },
    limit: { value: 0 },
    limitTint: { value: new Vector3() },
    limitHeat: { value: 0 },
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
      uniforms.convection.value = mix(index => journey.layers[index]?.id === 'convectionZone' ? 1 : 0);
      uniforms.time.value += seconds * 0.09 * look('flow');
      const [own, other] = [tints[layer], tints[neighbour ?? layer]];
      if (own && other) uniforms.tint.value.copy(own).lerp(other, share);
      uniforms.weights.value = materials.map((id) => mix((index) => (journey.layers[index]?.layer.interior?.material === id ? 1 : 0)));
      uniforms.heat.value = point.temperature === null ? heatAt(depth, layer) : heatOf(point.temperature);
      uniforms.solid.value = isSolid[layer] ? 1 : 0;
      const here = journey.layers[layer];
      const below = journey.layers[layer + 1];
      const toUpper = here && layer > 0 && here.edge === 0 ? depth - here.top : Infinity;
      const toLower = here && below?.edge === 0 ? here.bottom - depth : Infinity;
      const beyond = toLower <= toUpper ? layer + 1 : layer - 1;
      const nearest = Math.min(toLower, toUpper);
      // Nunca justo 0, que quiere decir que no hay límite.
      uniforms.limit.value = nearest === Infinity ? 0 : (Math.max(nearest / unit, 1e-4) * (beyond > layer ? 1 : -1));
      const next = tints[beyond];
      if (nearest < Infinity && next) uniforms.limitTint.value.copy(next);
      uniforms.limitHeat.value = heatAt(depth, beyond);
      uniforms.eye.value.set(x / unit, -depth / unit, z / unit);
      uniforms.rush.value = Math.min(1, speed / blurred);
      uniforms.opacity.value = opacity;
      uniforms.pixel.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / rows;
      renderer.autoClear = opacity >= 1;
      renderer.render(scene, camera);
      renderer.autoClear = true;
    },
  };
}
