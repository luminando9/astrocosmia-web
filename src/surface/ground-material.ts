import {
  Color,
  DataTexture,
  LinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
  Vector4,
  type Texture,
} from 'three';
import type { Atmosphere } from './atmosphere';
import { GROUND_KINDS, type Colour, type GroundKind, type GroundSettings, type Place } from './places/place';

/** Color que corresponde a un brillo de la foto, el mismo que calcula el material. */
export function toneColour({ tones }: Pick<GroundSettings, 'tones'>, tone: number): Color {
  const colour = linear(tones[0].colour);
  tones.forEach(({ at, colour: next }, i) => {
    const before = tones[i - 1]?.at ?? -1;
    colour.lerp(linear(next), Math.min(1, Math.max(0, (tone - before) / (at - before))));
  });
  return colour;
}

export interface GroundMaterial {
  material: MeshLambertMaterial;
  /** Con false se dibuja el suelo cercano sin relieve ni la foto detallada. */
  setHigh: (high: boolean) => void;
  /** Las tres texturas del suelo cercano. Aparecen poco a poco. */
  setDetail: (colours: Record<GroundKind, Texture>) => void;
  /** El relieve de esas texturas. */
  setRelief: (normals: Record<GroundKind, Texture>) => void;
  /** La foto con más detalle de un cuadrado de la zona. */
  setCloserPhoto: (photo: Texture) => void;
  /** Hace avanzar las apariciones. */
  update: (seconds: number) => void;
}

const FADE_SECONDS = 0.8;

const NOISE_SIZE = 256;

/** Valores al azar, siempre los mismos, en los cuatro canales. */
function createNoise(): DataTexture {
  let state = 1;
  const values = Uint8Array.from({ length: NOISE_SIZE ** 2 * 4 }, () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0;
    return state >>> 24;
  });
  const texture = new DataTexture(values, NOISE_SIZE, NOISE_SIZE);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export const linear = ([red, green, blue]: Colour): Color =>
  new Color().setRGB(red / 255, green / 255, blue / 255, SRGBColorSpace);

/**
 * Material del terreno: la foto tomada desde arriba y, de cerca, los materiales del suelo de cada
 * astro, repartidos según `ground.pattern`. El terreno debe estar en metros, con +Y hacia arriba y sin transformar.
 *
 * Las texturas solo aclaran u oscurecen el tono de la foto. Con la distancia se promedian hasta no
 * cambiarlo, así que no hay una línea donde acaban.
 */
export function createGroundMaterial(
  whole: Texture, size: number, atmosphere: Atmosphere, { ground, photo }: Pick<Place, 'ground' | 'photo'>,
): GroundMaterial {
  const { kinds } = ground;
  const { closer } = photo;
  const uniforms: Record<string, { value: unknown }> = {
    closerPhoto: { value: null },
    closerFrame: { value: new Vector3(closer.minX, closer.minZ, closer.size) },
    closerAmount: { value: 0 },
    detailAmount: { value: 0 },
    reliefAmount: { value: 0 },
    noiseMap: { value: createNoise() },
    groundSize: { value: size },
    ...toneUniforms(ground),
  };
  for (const kind of GROUND_KINDS) {
    uniforms[`${kind}Map`] = { value: null };
    uniforms[`${kind}Normal`] = { value: null };
    uniforms[`${kind}Mean`] = { value: linear(kinds[kind].colour) };
  }

  const material = new MeshLambertMaterial({ map: whole });
  material.defines = { GROUND_HIGH: 1 };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vGround;\nvarying vec3 vUpward;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = position;\nvUpward = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${groundFunctions}\n${patterns[ground.pattern].functions}\nvoid main() {`)
      .replace('#include <map_fragment>', groundColour(ground, photo))
      .replace('#include <normal_fragment_maps>', groundNormal);
    atmosphere.addHaze(shader);
  };

  const targets: Record<string, number> = {};
  const show = (amount: string, textures: Record<string, Texture>): void => {
    for (const [name, texture] of Object.entries(textures)) (uniforms[name] ??= { value: null }).value = texture;
    targets[amount] = 1;
  };
  const named = (textures: Record<GroundKind, Texture>, suffix: string): Record<string, Texture> =>
    Object.fromEntries(GROUND_KINDS.map((kind) => [`${kind}${suffix}`, textures[kind]]));

  return {
    material,
    setHigh: (high) => {
      material.defines = high ? { GROUND_HIGH: 1 } : {};
      material.needsUpdate = true;
    },
    setDetail: (colours) => show('detailAmount', named(colours, 'Map')),
    setRelief: (normals) => show('reliefAmount', named(normals, 'Normal')),
    setCloserPhoto: (texture) => show('closerAmount', { closerPhoto: texture }),
    update: (seconds) => {
      for (const [name, target] of Object.entries(targets)) {
        const uniform = uniforms[name];
        if (uniform) uniform.value = Math.min(target, (uniform.value as number) + seconds / FADE_SECONDS);
      }
    },
  };
}

const photoColour = /* glsl */ `
uniform float toneAt[4];
uniform vec3 toneColour[4];

vec3 photoColour(float tone) {
  vec3 colour = toneColour[0];
  for (int i = 1; i < 4; i++) {
    colour = mix(colour, toneColour[i], clamp((tone - toneAt[i - 1]) / (toneAt[i] - toneAt[i - 1]), 0.0, 1.0));
  }
  return colour;
}
`;

const toneUniforms = ({ tones }: GroundSettings) => ({
  toneAt: { value: tones.map(({ at }) => at) },
  toneColour: { value: tones.map(({ colour }) => linear(colour)) },
});

/** Material del relieve lejano: de un solo color o, donde la haya, con la foto de los alrededores. */
export function createDistantMaterial({ ground, photo }: Place, atmosphere: Atmosphere) {
  const material = new MeshLambertMaterial({ color: toneColour(ground, ground.distantTone) });
  material.onBeforeCompile = atmosphere.addHaze;
  const { far } = photo;
  return {
    material,
    setPhoto: (texture: Texture): void => {
      if (!far) return;
      material.color.set(0xffffff);
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, toneUniforms(ground), {
          farPhoto: { value: texture }, farFrame: { value: new Vector4(far.minX, far.minZ, far.width, far.depth) },
        });
        shader.vertexShader = shader.vertexShader
          .replace('void main() {', 'varying vec3 vGround;\nvoid main() {')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = position;');
        shader.fragmentShader = shader.fragmentShader
          .replace('void main() {', `varying vec3 vGround;\nuniform sampler2D farPhoto;\nuniform vec4 farFrame;\n${photoColour}\nvoid main() {`)
          .replace('#include <map_fragment>', `
            vec2 farAt = (vGround.xz - farFrame.xy) / farFrame.zw;
            vec2 farRim = min(farAt, 1.0 - farAt);
            float farShare = smoothstep(0.0, 0.03, min(farRim.x, farRim.y));
            vec3 farPixel = texture2D(farPhoto, vec2(farAt.x, 1.0 - farAt.y)).rgb;
            diffuseColor.rgb *= ${photo.colour
    ? `mix(photoColour(${ground.distantTone.toFixed(3)}), farPixel, farShare)`
    : `photoColour(mix(${ground.distantTone.toFixed(3)}, farPixel.g, farShare))`};`)
          // Como en el terreno cercano: la foto ya tiene las luces y sombras de las laderas.
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + farShare * viewMatrix[1].xyz);');
        atmosphere.addHaze(shader);
      };
      material.customProgramCacheKey = () => 'distant-photo';
      material.needsUpdate = true;
    },
  };
}

const groundFunctions = /* glsl */ `
${photoColour}
varying vec3 vGround;
varying vec3 vUpward;
uniform sampler2D closerPhoto, fineMap, coarseMap, rockMap, fineNormal, coarseNormal, rockNormal;
uniform vec3 closerFrame, fineMean, coarseMean, rockMean;
uniform sampler2D noiseMap;
uniform float groundSize;
uniform float closerAmount, detailAmount, reliefAmount;

float groundHash(vec2 cell) {
  vec3 mixed = fract(vec3(cell.xyx) * 0.1031);
  mixed += dot(mixed, mixed.yzx + 33.33);
  return fract((mixed.x + mixed.y) * mixed.z);
}

// Cuatro ruidos distintos, de 0 a 1 y con manchas de una unidad. Se leen de una textura porque
// calcularlos en cada píxel cuesta mucho más.
vec4 groundNoise(vec2 at) {
  vec2 cell = floor(at);
  vec2 part = fract(at);
  return textureLod(noiseMap, (cell + part * part * (3.0 - 2.0 * part) + 0.5) / ${NOISE_SIZE}.0, 0.0);
}

// Suelo visto desde arriba o, en una pared, de lado. \`right\` y \`up\` son los ejes de la textura en el mundo.
struct GroundPlane { vec2 at, dx, dy; vec3 right, up; };

// Colocación de una copia de la textura: girada y desplazada según su número.
void groundCopy(float number, out mat2 turn, out vec2 shift) {
  float angle = 0.8 * sin(number * 2.4 + 0.7);
  turn = mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
  shift = fract(sin(number * vec2(12.9898, 78.233)) * 43.7585);
}

// Mezcla dos copias que cambian de un lugar a otro, para que no se note la repetición.
void addGround(
  sampler2D colours, sampler2D normals, vec3 mean, GroundPlane plane, float scale, float share, float relief,
  float place, inout vec3 colour, inout vec3 tilt
) {
  float first = floor(place);
  mat2 turnA, turnB;
  vec2 shiftA, shiftB;
  groundCopy(first, turnA, shiftA);
  groundCopy(first + 1.0, turnB, shiftB);
  vec2 dx = plane.dx * scale;
  vec2 dy = plane.dy * scale;
  vec2 atA = turnA * plane.at * scale + shiftA;
  vec2 atB = turnB * plane.at * scale + shiftB;
  float blend = smoothstep(0.41, 0.59, place - first);
  vec3 a = blend < 1.0 ? textureGrad(colours, atA, turnA * dx, turnA * dy).rgb : vec3(0.0);
  vec3 b = blend > 0.0 ? textureGrad(colours, atB, turnB * dx, turnB * dy).rgb : vec3(0.0);
  // Casi solo claros y oscuros: el color comprimido de las fotos deja manchas moradas en la arena.
  vec3 detail = mix(a, b, blend) / mean;
  colour += share * mix(vec3(dot(detail, vec3(0.3, 0.59, 0.11))), detail, 0.3);
  #ifdef GROUND_HIGH
    if (relief * reliefAmount > 0.01) {
      vec2 slope = vec2(0.0);
      if (blend < 1.0) slope += (1.0 - blend) * ((textureGrad(normals, atA, turnA * dx, turnA * dy).xy * 2.0 - 1.0) * turnA);
      if (blend > 0.0) slope += blend * ((textureGrad(normals, atB, turnB * dx, turnB * dy).xy * 2.0 - 1.0) * turnB);
      tilt += share * relief * reliefAmount * (plane.right * slope.x + plane.up * slope.y);
    }
  #endif
}
`;

const groundColour = ({ pattern, kinds, distantTone }: GroundSettings, { far, colour, mapped: photoIsMap }: Place['photo']): string => /* glsl */ `
vec3 photoPixel = texture2D(map, vMapUv).rgb;
vec3 groundTilt = vec3(0.0);
{
  float distance = length(vViewPosition);
  vec3 upward = normalize(vUpward);
  vec3 dx = dFdx(vGround);
  vec3 dy = dFdy(vGround);
  #ifdef GROUND_HIGH
    if (closerAmount > 0.0) {
      vec2 inside = (vGround.xz - closerFrame.xy) / closerFrame.z;
      vec2 border = min(inside, 1.0 - inside);
      float share = closerAmount * smoothstep(0.0, 0.05, min(border.x, border.y));
      if (share > 0.0) {
        vec3 closer = textureGrad(
          closerPhoto, vec2(inside.x, 1.0 - inside.y),
          vec2(dx.x, -dx.z) / closerFrame.z, vec2(dy.x, -dy.z) / closerFrame.z).rgb;
        photoPixel = mix(photoPixel, closer, share);
      }
    }
  #endif
  float photoTone = photoPixel.g;
  ${far ? '' : `// La foto se acaba en el borde: antes se va igualando al tono del relieve lejano, que no tiene foto.
  float rim = groundSize * 0.5 - max(abs(vGround.x), abs(vGround.z));
  photoTone = mix(${distantTone.toFixed(3)}, photoTone, smoothstep(4.0, 90.0, rim));`}
  diffuseColor.rgb *= ${colour ? 'photoPixel' : 'photoColour(photoTone)'};
  ${photoIsMap ? `// Grano y variación a pie de calle sin aplicar el material del cráter de Arizona.
  float mottling = groundNoise(vGround.xz * 0.38).r - 0.5;
  float grain = groundNoise(vGround.xz * 11.0).g - 0.5;
  float grit = groundNoise(vGround.xz * 54.0).b - 0.5;
  float localDetail = (grain * 0.34 + grit * 0.44) * (1.0 - smoothstep(4.0, 22.0, distance));
  diffuseColor.rgb *= 1.0 + localDetail + mottling * 0.26 * (1.0 - smoothstep(25.0, 125.0, distance));` : ''}
  float presence = detailAmount * (1.0 - smoothstep(60.0, 160.0, distance));
  if (presence > 0.0) {
    // Tono de la foto, de 0 a 1, en un metro a la redonda.
    float tone = textureLod(map, vMapUv, 1.0).g;
    float steep = length(upward.xz) / max(upward.y, 0.05);
    vec4 broad = groundNoise(vGround.xz * 0.6);
    vec4 small = groundNoise(vGround.xz * 9.0);
    ${patterns[pattern].shares}
    GroundPlane plane = GroundPlane(
      vec2(vGround.x, -vGround.z), vec2(dx.x, -dx.z), vec2(dy.x, -dy.z), vec3(1.0, 0.0, 0.0), vec3(0.0, 0.0, -1.0));
    GroundPlane wall = plane;
    if (rock > 0.01 && steep > 0.85) {
      if (abs(upward.x) > abs(upward.z)) wall = GroundPlane(vGround.zy, dx.zy, dy.zy, vec3(0.0, 0.0, 1.0), vec3(0.0, 1.0, 0.0));
      else wall = GroundPlane(vGround.xy, dx.xy, dy.xy, vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0));
    }

    // De cerca, cada material tiene además su propio tono. Una foto en color ya lo trae casi todo.
    float own = ${colour ? '0.25' : '0.65'} * detailAmount * (1.0 - smoothstep(6.0, 70.0, distance));
    diffuseColor.rgb = mix(diffuseColor.rgb, fine * fineMean + coarse * coarseMean + rock * rockMean, own);
    diffuseColor.rgb *= 1.0 - 0.35 * foot * detailAmount;

    vec3 detail = vec3(0.0);
    float near = 1.0 - smoothstep(15.0, 45.0, distance);
    if (near > 0.0) {
      float place = 8.0 * broad.y;
      if (fine > 0.01) addGround(fineMap, fineNormal, fineMean, plane, ${kinds.fine.scale.toFixed(3)}, fine, near, place, detail, groundTilt);
      if (coarse > 0.01) addGround(coarseMap, coarseNormal, coarseMean, plane, ${kinds.coarse.scale.toFixed(3)}, coarse, near, place, detail, groundTilt);
      if (rock > 0.01) addGround(rockMap, rockNormal, rockMean, wall, ${kinds.rock.scale.toFixed(3)}, rock, near, place, detail, groundTilt);
      diffuseColor.rgb *= mix(vec3(1.0), detail, detailAmount * near);
    }
    #ifdef GROUND_HIGH
      // Las mismas texturas mucho mayores, para las formas de uno o dos metros.
      detail = vec3(0.0);
      float wide = presence * smoothstep(4.0, 14.0, distance);
      if (wide > 0.0) {
        float place = 8.0 * groundNoise(vGround.xz * 0.07 + 17.0).x;
        if (fine > 0.01) addGround(fineMap, fineNormal, fineMean, plane, 0.09, fine, 0.0, place, detail, groundTilt);
        if (coarse > 0.01) addGround(fineMap, fineNormal, fineMean, plane, 0.09, coarse, 0.0, place, detail, groundTilt);
        if (rock > 0.01) addGround(rockMap, rockNormal, rockMean, wall, 0.09, rock, 0.0, place, detail, groundTilt);
        diffuseColor.rgb *= mix(vec3(1.0), detail, wide);
      }
    #endif
  }
}
`;

const groundNormal = /* glsl */ `
#include <normal_fragment_maps>
{
  vec3 tilt = (viewMatrix * vec4(groundTilt, 0.0)).xyz;
  // La foto ya tiene las luces y sombras de las laderas: el sol solo añade la mitad.
  normal = normalize(normal + viewMatrix[1].xyz);
  normal = normalize(normal + tilt - dot(tilt, normal) * normal);
}
`;

/** Reparto de los materiales. Cada uno define `fine`, `coarse`, `rock` (que suman 1) y `foot`. */
const patterns: Record<GroundSettings['pattern'], { functions: string; shares: string }> = {
  slabs: {
    functions: /* glsl */ `
// Placas con esquinas, como las de la roca de la zona: un valor de 0 a 1 por placa y lo que falta hasta
// la grieta más cercana.
vec2 groundPlates(vec2 at) {
  vec2 cell = floor(at);
  vec2 part = fract(at);
  float nearest = 8.0;
  float second = 8.0;
  float value = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 next = vec2(float(x), float(y));
      float random = groundHash(cell + next);
      vec2 away = next + 0.15 + 0.7 * vec2(random, fract(random * 57.31)) - part;
      float squared = dot(away, away);
      if (squared < nearest) {
        second = nearest;
        nearest = squared;
        value = fract(random * 91.7);
      } else second = min(second, squared);
    }
  }
  return vec2(value, sqrt(second) - sqrt(nearest));
}
`,
    shares: /* glsl */ `
    vec2 plates = groundPlates(vGround.xz * vec2(0.9, 1.3) + 0.1 * small.xy + 0.7 * broad.yz);
    float uneven = 0.4 * broad.x + 0.55 * plates.x + 0.05 * small.x - 0.5;
    float rough = tone + 0.5 * smoothstep(0.25, 0.7, steep) + 0.45 * uneven;
    // Los límites son nítidos de cerca y se suavizan en cuanto no caben en un píxel.
    float blur = clamp(0.4 * max(length(dx), length(dy)), 0.006, 0.2);
    // En las grietas entre placas no asoma la roca. Unas son anchas, otras finas y otras están cerradas.
    float open = smoothstep(0.25, 0.75, broad.w) * (1.0 - smoothstep(0.04, 0.16, max(length(dx), length(dy))));
    float crack = 0.22 * open * (1.0 - smoothstep(0.02, 0.03 + 0.12 * open, plates.y));
    float rock = smoothstep(0.57 - blur, 0.57 + blur, rough - crack);
    float fine = (1.0 - smoothstep(0.43, 0.49, rough)) * (1.0 - rock);
    float coarse = 1.0 - rock - fine;
    // La roca sobresale un poco: el suelo se oscurece junto a ella.
    float foot = smoothstep(0.52, 0.57, rough) * (1.0 - rock) * (1.0 - smoothstep(10.0, 40.0, distance));
`,
  },
  regolith: {
    functions: /* glsl */ `
// Cráteres pequeños y gastados: uno por celda, o ninguno. Devuelve cuánto se inclina el suelo.
vec2 groundCraters(vec2 at, float cell, float depth) {
  vec2 own = floor(at / cell);
  float random = groundHash(own + cell);
  if (random > 0.55) return vec2(0.0);
  vec2 shift = vec2(fract(random * 57.31), fract(random * 191.7));
  float size = cell * mix(0.1, 0.27, fract(random * 23.7) * fract(random * 311.3));
  vec2 away = at - (own + 0.5 + 0.4 * (shift - 0.5)) * cell;
  float r = length(away) / size;
  // Cóncavo por dentro y con un borde bajo que se pierde hacia fuera.
  float slope = r * smoothstep(1.15, 0.6, r) - 0.35 * smoothstep(0.85, 1.1, r) * smoothstep(1.7, 1.1, r);
  return depth * slope * away / max(length(away), 0.001);
}
`,
    shares: /* glsl */ `
    float grainSize = max(length(dx), length(dy));
    float uneven = 0.55 * broad.x + 0.3 * groundNoise(vGround.xz * 2.7).y + 0.15 * small.x;
    // Los terrones asoman a ratos y, sobre todo, en las laderas, donde el polvo resbala.
    float edge = clamp(0.5 * grainSize, 0.09, 0.3);
    float coarse = smoothstep(0.62 - edge, 0.62 + edge, uneven + 0.4 * smoothstep(0.2, 0.6, steep));
    float fine = 1.0 - coarse;
    float rock = 0.0;
    float foot = 0.0;
    vec2 bowls = groundCraters(vGround.xz, 0.9, 0.3) * (1.0 - smoothstep(0.02, 0.09, grainSize));
    bowls += groundCraters(vGround.xz + 31.7, 3.1, 0.34) * (1.0 - smoothstep(0.08, 0.35, grainSize));
    bowls += groundCraters(vGround.xz - 11.3, 8.3, 0.3) * (1.0 - smoothstep(0.2, 0.8, grainSize));
    groundTilt.xz -= bowls * detailAmount;
`,
  },
  ice: {
    functions: '',
    shares: /* glsl */ `
    float uneven = 0.5 * broad.x + 0.35 * groundNoise(vGround.xz * 2.1).y + 0.15 * small.x;
    float edge = clamp(0.5 * max(length(dx), length(dy)), 0.05, 0.3);
    float bare = 0.55 * uneven + 0.9 * (tone - 0.3) + 0.45 * smoothstep(0.3, 0.8, steep);
    float rock = smoothstep(0.72 - edge, 0.72 + edge, bare);
    // Los trozos sueltos se juntan al pie del hielo.
    float coarse = (1.0 - rock) * smoothstep(0.56 - edge, 0.56 + edge, bare + 0.12 * (small.y - 0.5));
    float fine = 1.0 - rock - coarse;
    float foot = 0.0;
`,
  },
  desert: {
    functions: '',
    shares: /* glsl */ `
    float uneven = 0.5 * broad.x + 0.35 * groundNoise(vGround.xz * 2.3).y + 0.15 * small.x;
    float edge = clamp(0.5 * max(length(dx), length(dy)), 0.07, 0.3);
    float rock = smoothstep(0.55, 0.9, steep + 0.3 * (uneven - 0.5));
    // La grava se junta a ratos y al pie de las cuestas.
    float coarse = (1.0 - rock) * smoothstep(0.6 - edge, 0.6 + edge, uneven + 0.5 * smoothstep(0.15, 0.5, steep));
    float fine = 1.0 - rock - coarse;
    float foot = 0.0;
`,
  },
};
