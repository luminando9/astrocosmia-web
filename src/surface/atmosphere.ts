import { Mesh, PlaneGeometry, ShaderMaterial, type Vector3, type WebGLProgramParametersWithUniforms } from 'three';

/**
 * Colores del cielo medidos en la panorámica PIA20840 de Curiosity, con el color ajustado por la NASA.
 * La foto solo llega a unos 25° de altura: más arriba, el cielo está recreado.
 */
const HORIZON = [186, 158, 143];
const MIDDLE = [204, 194, 185];
const HIGH = [172, 163, 157];
const NEAR_SUN = [246, 249, 251];
/** Metros a los que la bruma tapa dos tercios de lo que hay detrás. Elegido para parecerse a la foto. */
const HAZE_LENGTH = 13000;

export interface Atmosphere {
  /** El cielo, que ocupa todo el fondo. */
  sky: Mesh;
  /** Añade la bruma a un material Lambert. Debe aplicarse dentro de `onBeforeCompile`. */
  addHaze: (shader: WebGLProgramParametersWithUniforms) => void;
}

const glsl = (colour: readonly number[]): string => `vec3(${colour.map((value) => (value / 255).toFixed(4)).join(', ')})`;

/** Cielo y bruma con el mismo color, para que lo lejano se funda con el cielo. `sun` mide 1 y apunta al sol. */
export function createAtmosphere(sun: Vector3): Atmosphere {
  // Los colores son los de la pantalla: se mezclan después de la conversión de Three.js.
  const functions = /* glsl */ `
const vec3 SUN = vec3(${sun.toArray().map((value) => value.toFixed(5)).join(', ')});

vec3 skyColour(vec3 direction) {
  float height = max(direction.y, 0.0);
  vec3 colour = mix(${glsl(HORIZON)}, ${glsl(MIDDLE)}, smoothstep(0.0, 0.13, height));
  colour = mix(colour, ${glsl(HIGH)}, smoothstep(0.2, 0.75, height));
  float towards = max(dot(direction, SUN), 0.0);
  return mix(colour, ${glsl(NEAR_SUN)}, 0.85 * smoothstep(0.35, 1.0, towards) * smoothstep(-0.05, 0.15, height));
}
`;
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
  // El disco del sol, con su tamaño real visto desde Marte: un tercio de grado.
  float towards = dot(direction, SUN);
  colour = mix(colour, vec3(1.0), smoothstep(0.985, 1.0, towards) * 0.7);
  colour = mix(colour, vec3(1.0), smoothstep(0.9999943, 0.9999962, towards));
  // Un poco de ruido evita escalones en los degradados.
  colour += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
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
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', `${functions}\nvoid main() {`)
        .replace(
          '#include <fog_fragment>',
          `{
            float away = length(vViewPosition);
            vec3 direction = (-vViewPosition / away) * mat3(viewMatrix);
            direction.y = max(direction.y, 0.02);
            gl_FragColor.rgb = mix(skyColour(direction), gl_FragColor.rgb, exp(-away / ${HAZE_LENGTH}.0));
          }`,
        );
    },
  };
}
