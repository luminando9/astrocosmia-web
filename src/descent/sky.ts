import {
  DataTexture,
  GLSL3,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PlaneGeometry,
  RepeatWrapping,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderTarget,
  type PerspectiveCamera,
  type Texture,
  type WebGLRenderer,
} from 'three';
import type { Colour } from '../surface/places/place';
import { towards } from '../surface/atmosphere';
import { createCloudNoise, NOISE_SIZE } from './cloud-noise';
import type { Planet } from './planets/planet';
import type { Profile } from './profile';

const MOST_CLOUDS = 4;
const colour = (values: Colour): Vector3 => new Vector3(...values).divideScalar(255);

const VERTEX = /* glsl */ `
out vec3 vDirection;
out vec2 vUv;
void main() {
  vec3 view = vec3(position.x / projectionMatrix[0][0], position.y / projectionMatrix[1][1], -1.0);
  vDirection = view * mat3(viewMatrix);
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

/** Recorre cada capa de nubes que cruza la mirada y suma lo que tapa y la luz que devuelve. Todo en kilómetros. */
const CLOUDS = /* glsl */ `
precision highp float;
in vec3 vDirection;
out vec4 result;

struct Cloud {
  vec3 light;
  vec3 shade;
  vec2 heights;
  vec2 scale;
  float cover;
  float density;
  float relief;
};
uniform Cloud clouds[${MOST_CLOUDS}];
uniform int cloudCount;
uniform sampler2D noise;
uniform vec3 eye;
uniform vec3 sun;
uniform vec3 high;
uniform vec3 horizon;
uniform vec3 deep;
uniform float air;
uniform float light;
uniform float hazeLength;
uniform float pixel;

const int ORDER[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);

vec3 airColour(vec3 direction) {
  vec3 above = mix(vec3(0.004, 0.006, 0.012), high, air);
  // De lado se atraviesa mucho más aire que hacia arriba.
  vec3 side = mix(vec3(0.004, 0.006, 0.012), horizon, 1.0 - pow(1.0 - air, 5.0));
  float up = direction.y;
  vec3 sky = up > 0.0 ? mix(side, above, smoothstep(0.0, 0.55, up)) : mix(side, deep, smoothstep(0.0, 0.6, -up));
  float near = max(dot(direction, sun), 0.0);
  return sky * (1.0 + 0.35 * air * pow(near, 6.0));
}

void main() {
  vec3 direction = normalize(vDirection);
  vec3 behind = airColour(direction);
  vec3 sum = vec3(0.0);
  float through = 1.0;
  // Cada píxel de un grupo de 4 x 4 empieza en un punto distinto; al ampliar la imagen se hace la media del grupo.
  ivec2 cell = ivec2(gl_FragCoord.xy) & 3;
  float jitter = (float(ORDER[cell.y * 4 + cell.x]) + 0.5) / 16.0;
  float slope = abs(direction.y) < 0.0005 ? 0.0005 : direction.y;

  // Las capas llegan ordenadas de la más cercana a la más lejana.
  for (int i = 0; i < cloudCount; i++) {
    Cloud cloud = clouds[i];
    float thick = cloud.heights.y - cloud.heights.x;
    float a = (cloud.heights.x - eye.y) / slope;
    float b = (cloud.heights.y - eye.y) / slope;
    float from = max(min(a, b), 0.0);
    float to = min(max(a, b), from + thick * 9.0);
    if (to <= from || from > hazeLength * 4.0) continue;
    float span = to - from;
    for (int k = 0; k < STEPS; k++) {
      float f = (float(k) + jitter) / float(STEPS);
      float away = from + span * f * (0.4 + 0.6 * f);
      float stride = span * (0.4 + 1.2 * f) / float(STEPS);
      vec3 p = eye + direction * away;
      float y = (p.y - cloud.heights.x) / thick;
      vec2 at = p.xz / cloud.scale;
      float lod = max(0.0, log2(away * pixel * ${NOISE_SIZE.toFixed(1)} / cloud.scale.y));
      vec4 shape = textureLod(noise, at, lod);
      float open = smoothstep(1.0 - cloud.cover - 0.14, 1.0 - cloud.cover + 0.14, textureLod(noise, at * 0.31 + 0.17, lod - 1.7).a);
      float top = mix(0.8, 0.22 + 0.78 * shape.r, cloud.relief) * (0.25 + 0.75 * open) * step(0.002, open);
      float body = smoothstep(0.0, 0.22, top - y) * smoothstep(0.0, 0.1, y + 0.12 * (shape.g - 0.5)) * open;
      if (body < 0.004) continue;
      // De cerca se añade detalle pequeño: es lo que se ve pasar al caer.
      float fine = textureLod(noise, at * 6.3 + 0.4 * y, lod + 2.6).g;
      float finest = away < 6.0 ? textureLod(noise, at * 41.0 + 2.0 * y, lod + 5.3).b : 0.5;
      float amount = body * smoothstep(0.12, 0.75, fine + 0.9 * body - 0.25) * mix(1.0, 0.35 + 1.3 * finest, smoothstep(6.0, 0.5, away));
      float covered = 1.0 - exp(-amount * cloud.density * stride);
      // Sombra: cuánta nube hay entre este punto y el sol.
      vec2 step1 = sun.xz / cloud.scale * thick;
      float ahead = textureLod(noise, at + step1 * 0.18, lod).r;
      float shadow = max(0.0, mix(0.8, 0.22 + 0.78 * ahead, cloud.relief) * (0.25 + 0.75 * open) - y - 0.18 * sun.y);
      float lit = exp(-3.2 * shadow) * smoothstep(-0.15, 0.75, y + 0.25 * (shape.r - 0.3));
      vec3 seen = mix(cloud.shade, cloud.light, clamp(lit, 0.0, 1.0));
      seen = mix(behind, seen, exp(-away / hazeLength));
      sum += through * covered * seen;
      through *= 1.0 - covered;
      if (through < 0.015) break;
    }
    if (through < 0.015) break;
  }
  result = vec4((sum + through * behind) * light, through);
}`;

/** Amplía la imagen de las nubes, le quita el grano y dibuja el sol donde no lo tapan. */
const FINAL = /* glsl */ `
precision highp float;
in vec3 vDirection;
in vec2 vUv;
out vec4 result;
uniform sampler2D picture;
uniform vec2 texel;
uniform vec3 sun;
uniform vec3 sunColour;
uniform float sunRadius;
uniform float clear;
void main() {
  vec4 seen = 0.25 * (
    texture(picture, vUv + texel) + texture(picture, vUv + texel * vec2(-1.0, 1.0)) +
    texture(picture, vUv + texel * vec2(1.0, -1.0)) + texture(picture, vUv - texel));
  vec3 direction = normalize(vDirection);
  float off = dot(direction, sun) > 0.0 ? length(cross(direction, sun)) : 1.0;
  float disc = 1.0 - smoothstep(sunRadius * 0.9, sunRadius * 1.1 + 0.0006, off);
  // Un halo corto, el de cualquier cámara, y otro ancho que crece con el aire que hay encima.
  float glow = exp(-off / 0.006) + 0.25 * (1.0 - clear) * exp(-off / 0.06);
  vec3 shown = seen.rgb + sunColour * seen.a * clear * (disc + 0.8 * glow);
  shown += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  result = vec4(shown, 1.0);
}`;

/** Lo que se dibuja encima de las nubes, con los mismos píxeles. A 1, las tapa del todo y no se calculan. */
export interface Over {
  opacity: number;
  draw: (rows: number) => void;
}

export interface Sky {
  /** Dibuja lo que se ve desde `eye`, en kilómetros, con esa presión. */
  render: (camera: PerspectiveCamera, eye: Vector3, pressure: number, over?: Over) => void;
  /** Píxeles de la pantalla. `detail`: qué parte de ellos se calcula, de 0 a 1. */
  setSize: (width: number, height: number, detail: number) => void;
  setHigh: (high: boolean) => void;
}

export function createSky(renderer: WebGLRenderer, planet: Planet, profile: Profile): Sky {
  const noise = new DataTexture(createCloudNoise(), NOISE_SIZE, NOISE_SIZE, RGBAFormat);
  noise.wrapS = noise.wrapT = RepeatWrapping;
  noise.magFilter = LinearFilter;
  noise.minFilter = LinearMipmapLinearFilter;
  noise.generateMipmaps = true;
  noise.needsUpdate = true;
  const target = new WebGLRenderTarget(1, 1, { depthBuffer: false });
  const sun = new Vector3(...towards(planet.sun.azimuth, planet.sun.height));
  const { air } = planet;

  const clouds = planet.clouds.map((cloud) => ({
    light: colour(cloud.light),
    shade: colour(cloud.shade),
    heights: { x: profile.altitudeOf(cloud.base), y: profile.altitudeOf(cloud.top) },
    scale: { x: cloud.size * cloud.stretch, y: cloud.size },
    cover: cloud.cover,
    density: cloud.density,
    relief: cloud.relief,
  }));
  const unused = { light: new Vector3(), shade: new Vector3(), heights: { x: 0, y: 0 }, scale: { x: 1, y: 1 }, cover: 0, density: 0, relief: 0 };
  const uniforms = {
    clouds: { value: [...clouds] },
    cloudCount: { value: clouds.length },
    noise: { value: noise as Texture },
    eye: { value: new Vector3() },
    sun: { value: sun },
    high: { value: colour(air.high) },
    horizon: { value: colour(air.horizon) },
    deep: { value: colour(air.deep) },
    air: { value: 0 },
    light: { value: 1 },
    hazeLength: { value: air.hazeLength },
    pixel: { value: 0.001 },
  };
  const materialFor = (steps: number): ShaderMaterial =>
    new ShaderMaterial({ glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader: CLOUDS.replaceAll('STEPS', String(steps)), uniforms, depthTest: false, depthWrite: false });
  const materials = { high: materialFor(18), low: materialFor(11) };
  const cloudsMesh = new Mesh(new PlaneGeometry(2, 2), materials.high);
  const final = new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: VERTEX,
    fragmentShader: FINAL,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      picture: { value: target.texture },
      texel: { value: { x: 1, y: 1 } },
      sun: { value: sun },
      sunColour: { value: colour(planet.sun.colour) },
      sunRadius: { value: Math.sin((planet.sun.size * Math.PI) / 360) },
      clear: { value: 1 },
    },
  });
  const finalMesh = new Mesh(cloudsMesh.geometry, final);
  const [cloudsScene, finalScene] = [new Scene(), new Scene()];
  cloudsMesh.frustumCulled = finalMesh.frustumCulled = false;
  cloudsScene.add(cloudsMesh);
  finalScene.add(finalMesh);

  return {
    setHigh: (high) => {
      cloudsMesh.material = high ? materials.high : materials.low;
    },
    setSize: (width, height, detail) => {
      const [w, h] = [Math.max(1, Math.round(width * detail)), Math.max(1, Math.round(height * detail))];
      target.setSize(w, h);
      final.uniforms.texel = { value: { x: 1 / w, y: 1 / h } };
    },
    render: (camera, eye, pressure, over) => {
      const distance = ({ x: base, y: top }: { x: number; y: number }): number => Math.max(base - eye.y, eye.y - top, 0);
      const near = [...clouds].sort((a, b) => distance(a.heights) - distance(b.heights));
      uniforms.clouds.value = Array.from({ length: MOST_CLOUDS }, (_, i) => near[i] ?? unused);
      uniforms.eye.value.copy(eye);
      uniforms.air.value = 1 - Math.exp(-pressure / air.thick);
      // La luz baja con la profundidad, pero mucho menos que en la realidad: si no, no se vería nada.
      const depth = Math.min(1, Math.max(0, Math.log(pressure) / Math.log(20)));
      uniforms.light.value = 1 - 0.68 * depth;
      uniforms.pixel.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / target.height;
      const clear = final.uniforms.clear;
      if (clear) clear.value = Math.exp(-pressure / 1.2);
      renderer.setRenderTarget(target);
      if (!over || over.opacity < 1) renderer.render(cloudsScene, camera);
      over?.draw(target.height);
      renderer.setRenderTarget(null);
      renderer.render(finalScene, camera);
    },
  };
}
