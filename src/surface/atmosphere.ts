import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PlaneGeometry,
  RepeatWrapping,
  ShaderMaterial,
  SphereGeometry,
  type Texture,
  type Vector3,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { Colour, HazySky, SkyBody } from './places/place';

export interface Atmosphere {
  /** El cielo, que ocupa todo el fondo. */
  sky: Mesh;
  /** Añade la bruma a un material Lambert, si hay. Debe aplicarse dentro de `onBeforeCompile`. */
  addHaze: (shader: WebGLProgramParametersWithUniforms) => void;
}

const RADIAN = Math.PI / 180;
const glsl = (colour: Colour): string => `vec3(${colour.map((value) => (value / 255).toFixed(4)).join(', ')})`;

/** Dirección, de longitud 1, de algo que está a ese azimut (desde el norte hacia el este) y a esa altura. */
export function towards(azimuth: number, height: number): [number, number, number] {
  const [a, h] = [azimuth * RADIAN, height * RADIAN];
  return [Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h)];
}

/** Nubes altas en un plano, que se deshacen hacia el horizonte. */
const cloudCover = (amount: number): string => /* glsl */ `
  if (direction.y > 0.015) {
    vec2 at = direction.xz / (direction.y + 0.16);
    vec2 bend = texture2D(cloudNoise, at * 0.035).rg - 0.5;
    float shape = 0.68 * texture2D(cloudNoise, at * vec2(0.075, 0.11) + bend * 0.12).r + 0.32 * texture2D(cloudNoise, at * 0.34 + bend * 0.2).g;
    float cover = smoothstep(${(0.72 - 0.3 * amount).toFixed(3)}, ${(0.98 - 0.3 * amount).toFixed(3)}, shape) * smoothstep(0.015, 0.2, direction.y);
    colour = mix(colour, vec3(0.955, 0.96, 0.965), 0.72 * cover);
  }`;

/** Ruido suave que se repite sin costura, con dos canales distintos. */
function createCloudNoise(): DataTexture {
  const side = 256;
  let state = 9;
  const random = Float32Array.from({ length: 2 * 64 * 64 }, () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0;
    return (state >>> 0) / 4294967296;
  });
  const ease = (t: number): number => t * t * (3 - 2 * t);
  const noise = (x: number, y: number, cells: number, channel: number): number => {
    const [i, j] = [Math.floor(x * cells), Math.floor(y * cells)];
    const [s, t] = [ease(x * cells - i), ease(y * cells - j)];
    const value = (a: number, b: number): number => random[2 * ((b % cells) * 64 + (a % cells)) + channel] ?? 0;
    return (value(i, j) * (1 - s) + value(i + 1, j) * s) * (1 - t) + (value(i, j + 1) * (1 - s) + value(i + 1, j + 1) * s) * t;
  };
  const values = new Uint8Array(side * side * 4).fill(255);
  for (let i = 0; i < side * side; i++) {
    const [x, y] = [(i % side) / side, Math.floor(i / side) / side];
    for (const channel of [0, 1]) {
      let sum = 0;
      for (let octave = 0; octave < 5; octave++) sum += noise(x, y, 4 << octave, channel) / 2 ** (octave + 1);
      // El promedio de las octavas se queda cerca del centro: se estira.
      values[4 * i + channel] = 255 * Math.min(1, Math.max(0, (sum / 0.97 - 0.5) * 1.9 + 0.5));
    }
  }
  const texture = new DataTexture(values, side, side);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Cielo y bruma con el mismo color, para que lo lejano se funda con el cielo. Sin atmósfera (`hazy` null),
 * negro y sin bruma. `sun` mide 1 y apunta al sol; `sunSize` son los grados que ocupa.
 */
export function createAtmosphere(sun: Vector3, sunSize: number, hazy: HazySky | null): Atmosphere {
  // Los colores son los de la pantalla: se mezclan después de la conversión de Three.js.
  const functions = /* glsl */ `
const vec3 SUN = vec3(${sun.toArray().map((value) => value.toFixed(5)).join(', ')});

vec3 skyColour(vec3 direction) {
  ${hazy ? `
  float height = max(direction.y, 0.0);
  vec3 colour = mix(${glsl(hazy.horizon)}, ${glsl(hazy.middle)}, smoothstep(0.0, 0.13, height));
  colour = mix(colour, ${glsl(hazy.high)}, smoothstep(0.2, 0.75, height));
  float towards = max(dot(direction, SUN), 0.0);
  return mix(colour, ${glsl(hazy.nearSun)}, 0.85 * smoothstep(${hazy.glow ?? 0.35}, 1.0, towards) * smoothstep(-0.05, 0.15, height));` : `
  return vec3(0.0);`}
}
`;
  const radius = Math.sin((sunSize / 2) * RADIAN);
  // Desde Urano y más allá, el disco cabe en un píxel: solo se ve el brillo, como el de una estrella.
  const isPoint = sunSize < 0.04;
  const sky = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      ...(hazy?.clouds && { uniforms: { cloudNoise: { value: createCloudNoise() } } }),
      depthWrite: false,
      vertexShader: /* glsl */ `
varying vec3 vDirection;
void main() {
  vec3 view = vec3(position.x / projectionMatrix[0][0], position.y / projectionMatrix[1][1], -1.0);
  vDirection = view * mat3(viewMatrix);
  gl_Position = vec4(position.xy, 1.0, 1.0);
}`,
      fragmentShader: /* glsl */ `
varying vec3 vDirection;
${functions}
${hazy?.clouds ? 'uniform sampler2D cloudNoise;' : ''}
void main() {
  vec3 direction = normalize(vDirection);
  vec3 colour = skyColour(direction);
  ${hazy?.clouds ? cloudCover(hazy.clouds) : ''}
  float towards = dot(direction, SUN);
  ${hazy && !hazy.overcast ? 'colour = mix(colour, vec3(1.0), smoothstep(0.985, 1.0, towards) * 0.7);' : ''}
  // El disco del sol, con el tamaño con que se ve desde ese astro.
  float off = towards > 0.0 ? length(cross(direction, SUN)) : 1.0;
  ${hazy ? '' : `// Un halo mínimo, el de cualquier cámara: sin aire, el cielo es negro hasta el borde.
  colour += vec3(${(isPoint ? 1 : 0.5).toFixed(1)}) * exp(-max(off - ${radius.toFixed(6)}, 0.0) / ${(isPoint ? 0.0015 : radius * 0.7).toFixed(6)});`}
  ${hazy?.overcast ? '' : `colour = mix(vec3(1.0), colour, smoothstep(${(radius * 0.9).toFixed(6)}, ${(radius * 1.1).toFixed(6)}, off));`}
  ${hazy ? `// Un poco de ruido evita escalones en los degradados.
  colour += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;` : ''}
  gl_FragColor = vec4(colour, 1.0);
}`,
    }),
  );
  sky.frustumCulled = false;
  // Al final: solo se calcula donde no hay terreno.
  sky.renderOrder = Number.MAX_SAFE_INTEGER;

  return {
    sky,
    addHaze: (shader) => {
      if (!hazy) return;
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', `${functions}\nvoid main() {`)
        .replace(
          '#include <fog_fragment>',
          `{
            float away = length(vViewPosition);
            vec3 direction = (-vViewPosition / away) * mat3(viewMatrix);
            direction.y = max(direction.y, 0.02);
            gl_FragColor.rgb = mix(skyColour(direction), gl_FragColor.rgb, exp(-away / ${hazy.hazeLength.toFixed(1)}));
          }`,
        );
    },
  };
}

/** Metros a los que se dibujan los astros del cielo, detrás de todo el relieve. */
const SKY_DISTANCE = 55000;

/**
 * Un astro en el cielo, con su tamaño y su fase: la parte iluminada es la que mira al sol. `follow` lo
 * mantiene a la misma distancia de quien mira.
 */
export function createSkyBody(
  { azimuth, height, size, latitude, brightness = 7 }: Omit<SkyBody, 'texture'>, texture: Texture, sun: Vector3,
): { mesh: Mesh; follow: (from: Vector3) => void } {
  const mesh = new Mesh(
    new SphereGeometry(SKY_DISTANCE * Math.sin((size / 2) * RADIAN), 64, 48),
    new ShaderMaterial({
      uniforms: { map: { value: texture }, sun: { value: sun } },
      vertexShader: /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
void main() {
  vUv = uv;
  vNormal = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
      fragmentShader: /* glsl */ `
uniform sampler2D map;
uniform vec3 sun;
varying vec2 vUv;
varying vec3 vNormal;
void main() {
  gl_FragColor = vec4(texture2D(map, vUv).rgb * ${brightness.toFixed(1)} * max(dot(normalize(vNormal), sun), 0.0), 1.0);
  #include <colorspace_fragment>
}`,
    }),
  );
  mesh.frustumCulled = false;
  // El polo norte del cielo está sobre el horizonte norte, a la altura de la latitud.
  if (latitude !== undefined) mesh.rotation.x = (latitude - 90) * RADIAN;
  const direction = towards(azimuth, height);
  return {
    mesh,
    follow: ({ x, y, z }) => {
      mesh.position.set(x + direction[0] * SKY_DISTANCE, y + direction[1] * SKY_DISTANCE, z + direction[2] * SKY_DISTANCE);
    },
  };
}
