import {
  Mesh,
  PlaneGeometry,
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
  return mix(colour, ${glsl(hazy.nearSun)}, 0.85 * smoothstep(0.35, 1.0, towards) * smoothstep(-0.05, 0.15, height));` : `
  return vec3(0.0);`}
}
`;
  const radius = Math.sin((sunSize / 2) * RADIAN);
  // Desde Urano y más allá, el disco cabe en un píxel: solo se ve el brillo, como el de una estrella.
  const isPoint = sunSize < 0.04;
  const sky = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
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
void main() {
  vec3 direction = normalize(vDirection);
  vec3 colour = skyColour(direction);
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
