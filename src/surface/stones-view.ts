import {
  BufferAttribute,
  Color,
  DoubleSide,
  FrontSide,
  Group,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
  type BufferGeometry,
  type Texture,
} from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Atmosphere } from './atmosphere';
import { linear } from './ground-material';
import type { Place } from './places/place';
import { cross, hash, STONE_MODELS, stoneNormal, stonePoint, unit, type Point } from './stone-shape';
import type { Stone, Stones } from './stones';
import type { Terrain } from './terrain';

/** Niveles de detalle: divisiones de la malla y tamaño aparente (ancho entre distancia) desde el que se usan. */
export const STONE_LEVELS = [
  { detail: 11, from: 0.14 },
  { detail: 4, from: 0.028 },
  { detail: 1, from: 0.011 },
  { detail: 0, from: 0 },
] as const;
/** Sitio para las piedras de cada modelo en cada nivel. */
const CAPACITY = [250, 700, 1500, 1500];
/** Con un tamaño aparente menor, la mancha del suelo no se distingue. */
const SMALLEST_MARK = 0.007;
/** Se recolocan al avanzar estos metros. */
const REPLACE_STEP = 0.75;
/** Parte de la distancia a la que se ven en calidad baja. */
const LOW_REACH = 0.6;

export interface StonesView {
  object: Group;
  /** Coloca las piedras que se ven desde un punto. */
  update: (x: number, z: number) => void;
  /** Con false se ven más cerca y su sombra es una mancha en el suelo. */
  setHigh: (high: boolean) => void;
  setTexture: (rock: Texture) => void;
  setRelief: (rock: Texture) => void;
}

/** Una piedra de 1 m, con la luz suavizada entre sus caras. */
export function createShape(model: number, detail: number): BufferGeometry {
  const sphere = new IcosahedronGeometry(1, detail);
  sphere.deleteAttribute('normal');
  sphere.deleteAttribute('uv');
  const geometry = mergeVertices(sphere, 1e-4);
  const position = geometry.getAttribute('position');
  const normals = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const direction = unit([position.getX(i), position.getY(i), position.getZ(i)]);
    position.setXYZ(i, ...stonePoint(model, direction));
    normals.set(stoneNormal(model, direction), i * 3);
  }
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  return geometry;
}

/** Lo que se calcula una vez por piedra para dibujarla. */
interface Drawn {
  matrix: Float32Array;
  colour: [number, number, number];
  /** Matriz de su mancha en el suelo, su medio ancho y el largo de la sombra. */
  ground: Float32Array;
  size: [number, number];
  /** Altura del suelo en la malla de la piedra. */
  low: number;
}

/** `shadowReach`: metros hasta los que hay sombras calculadas; más lejos se dibuja la mancha. */
export function createStonesView(
  stones: Stones, terrain: Terrain, place: Place, atmosphere: Atmosphere, towardsSun: Vector3,
  { shadowReach, farGround }: { shadowReach: number; farGround: () => number },
): StonesView {
  const object = new Group();
  const { classes, colours: { light, dark } } = place.stones;
  const [lightColour, darkColour] = [linear(light), linear(dark)];
  const rock = place.ground.kinds.rock;
  const uniforms: Record<string, { value: unknown }> = {
    rockMap: { value: null },
    rockNormal: { value: null },
    rockMean: { value: linear(rock.colour) },
    dust: { value: linear(place.ground.kinds.fine.colour) },
    reliefAmount: { value: 0 },
  };
  let high = true;

  // La sombra se calcula con las caras que ven el sol: las de atrás están enterradas.
  const material = new MeshLambertMaterial({ shadowSide: FrontSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', `
        attribute vec2 stoneInfo;
        varying vec3 vRockAt;
        varying vec3 vRockNormal;
        varying float vAbove;
        void main() {`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 stoneAt = instanceMatrix[3].xyz;
        mat3 stoneAxes = mat3(instanceMatrix);
        // Crece al acercarse, para que no aparezca de golpe.
        float grown = 1.0 - smoothstep(0.8 * stoneInfo.x, 0.98 * stoneInfo.x, distance(stoneAt.xz, cameraPosition.xz));
        transformed *= grown;
        vRockAt = stoneAxes * position + fract(stoneAt.zxy * 0.37) * 7.0;
        vRockNormal = stoneAxes * (normal / vec3(dot(stoneAxes[0], stoneAxes[0]), dot(stoneAxes[1], stoneAxes[1]), dot(stoneAxes[2], stoneAxes[2])));
        vAbove = position.y - stoneInfo.y;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `
        uniform sampler2D rockMap, rockNormal;
        uniform vec3 rockMean, dust;
        uniform float reliefAmount;
        varying vec3 vRockAt;
        varying vec3 vRockNormal;
        varying float vAbove;
        void main() {
          vec3 rockTilt = vec3(0.0);`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          // La textura se proyecta desde los tres ejes, y cada uno cuenta más cuanto más de frente.
          vec3 facing = normalize(vRockNormal);
          vec3 share = facing * facing;
          share *= share;
          share /= share.x + share.y + share.z;
          vec3 at = vRockAt * ${rock.scale.toFixed(3)};
          // Fuera del \`if\`, porque dentro las derivadas no están definidas.
          vec3 atX = dFdx(at);
          vec3 atY = dFdy(at);
          float grain = 0.0;
          if (share.x > 0.02) grain += share.x * textureGrad(rockMap, at.zy, atX.zy, atY.zy).g;
          if (share.y > 0.02) grain += share.y * textureGrad(rockMap, at.xz, atX.xz, atY.xz).g;
          if (share.z > 0.02) grain += share.z * textureGrad(rockMap, at.xy, atX.xy, atY.xy).g;
          diffuseColor.rgb *= mix(1.0, grain / rockMean.g, 0.9);
          #ifdef STONE_HIGH
            if (reliefAmount > 0.0) {
              if (share.x > 0.02) rockTilt.zy += share.x * (textureGrad(rockNormal, at.zy, atX.zy, atY.zy).xy * 2.0 - 1.0);
              if (share.y > 0.02) rockTilt.xz += share.y * (textureGrad(rockNormal, at.xz, atX.xz, atY.xz).xy * 2.0 - 1.0);
              if (share.z > 0.02) rockTilt.xy += share.z * (textureGrad(rockNormal, at.xy, atX.xy, atY.xy).xy * 2.0 - 1.0);
              rockTilt *= reliefAmount;
            }
          #endif
          // El suelo se acumula al pie y un poco encima, y ahí llega menos luz.
          float settled = 1.0 - smoothstep(0.0, 0.16, vAbove + 0.12 * (grain / rockMean.g - 1.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, dust, 0.7 * settled + 0.18 * smoothstep(0.6, 0.95, facing.y));
          diffuseColor.rgb *= 0.62 + 0.38 * smoothstep(0.0, 0.22, vAbove);
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 tilt = (viewMatrix * vec4(rockTilt, 0.0)).xyz;
          normal = normalize(normal + 1.1 * (tilt - dot(tilt, normal) * normal));
        }`);
    atmosphere.addHaze(shader);
  };
  material.customProgramCacheKey = () => 'stones';
  const setDefines = (): void => {
    material.defines = high ? { STONE_HIGH: 1 } : {};
    material.needsUpdate = true;
  };
  setDefines();

  const meshes = STONE_LEVELS.map(({ detail }, level) =>
    Array.from({ length: STONE_MODELS }, (_, model) => {
      const capacity = CAPACITY[level] ?? 0;
      const mesh = new InstancedMesh(createShape(model, detail), material, capacity);
      const info = new InstancedBufferAttribute(new Float32Array(capacity * 2), 2);
      mesh.geometry.setAttribute('stoneInfo', info);
      mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.castShadow = mesh.receiveShadow = true;
      object.add(mesh);
      return { mesh, info, colours: mesh.instanceColor };
    }),
  );
  const marks = createMarks(place, shadowReach);
  object.add(marks.mesh);
  object.visible = false;

  const drawn = new WeakMap<Stone, Drawn>();
  const matrix = new Matrix4();
  const colour = new Color();
  const prepare = (stone: Stone): Drawn => {
    const { x, y, z, size, flatness, axes, visible } = stone;
    const [a, b, c] = axes;
    const tall = size * flatness;
    matrix.set(
      a[0] * size, b[0] * tall, c[0] * size, x,
      a[1] * size, b[1] * tall, c[1] * size, y,
      a[2] * size, b[2] * tall, c[2] * size, z,
      0, 0, 0, 1,
    );
    const shade = 0.9 + 0.3 * hash(Math.round(x * 100), Math.round(z * 100));
    colour.copy(lightColour).lerp(darkColour, stone.dark).multiplyScalar(shade);
    // La mancha se tumba sobre el suelo, con su eje X hacia donde cae la sombra.
    const [slopeX, slopeZ] = terrain.gradientAt(x, z);
    const up = unit([-slopeX, 1, -slopeZ]);
    const sun = towardsSun.toArray() as Point;
    const facing = Math.max(0.12, sun[0] * up[0] + sun[1] * up[1] + sun[2] * up[2]);
    const away = unit([up[0] * facing - sun[0], up[1] * facing - sun[1], up[2] * facing - sun[2]]);
    const side = cross(away, up);
    const ground = terrain.heightAt(x, z);
    return {
      matrix: Float32Array.from(matrix.elements),
      colour: [colour.r, colour.g, colour.b],
      ground: Float32Array.from([...away, 0, ...up, 0, ...side, 0, x, ground, z, 1]),
      size: [0.44 * size, Math.min(4 * visible, (visible * Math.sqrt(Math.max(0, 1 - facing * facing))) / facing)],
      low: (ground - y) / tall,
    };
  };

  let placed: { x: number; z: number } | null = null;
  const arrange = (x: number, z: number): void => {
    for (const { mesh } of meshes.flat()) mesh.count = 0;
    marks.mesh.count = 0;
    const far = farGround();
    classes.forEach((stoneClass, kind) => {
      const reach = stoneClass.reach * (high ? 1 : LOW_REACH);
      for (const stone of stones.around(kind, x, z, reach)) {
        const distance = Math.hypot(stone.x - x, stone.z - z);
        const seen = stone.size / Math.max(distance - REPLACE_STEP, 0.1);
        const level = STONE_LEVELS.findIndex(({ from }) => seen >= from);
        const target = meshes[level]?.[stone.model];
        let own = drawn.get(stone);
        if (!own) drawn.set(stone, (own = prepare(stone)));
        if (target && target.mesh.count < target.info.count) {
          const { mesh, info, colours } = target;
          const i = mesh.count++;
          mesh.instanceMatrix.array.set(own.matrix, i * 16);
          if (distance > far) mesh.instanceMatrix.array[i * 16 + 13] = stone.y - stone.farDrop;
          colours.array.set(own.colour, i * 3);
          info.array[i * 2] = reach;
          info.array[i * 2 + 1] = own.low;
        }
        if (seen > SMALLEST_MARK) marks.add(own.ground, own.size, reach);
      }
    });
    for (const { mesh, info, colours } of meshes.flat()) {
      const { count } = mesh;
      for (const attribute of [mesh.instanceMatrix, info, colours]) upload(attribute, count);
    }
    marks.upload();
  };

  return {
    object,
    update: (x, z) => {
      if (placed && Math.hypot(placed.x - x, placed.z - z) < REPLACE_STEP) return;
      placed = { x, z };
      arrange(x, z);
    },
    setHigh: (value) => {
      if (value === high) return;
      high = value;
      placed = null;
      setDefines();
      marks.setShadows(high);
      for (const { mesh } of meshes.flat()) mesh.castShadow = mesh.receiveShadow = high;
    },
    setTexture: (texture) => {
      (uniforms.rockMap as { value: unknown }).value = texture;
      object.visible = true;
    },
    setRelief: (texture) => {
      (uniforms.rockNormal as { value: unknown }).value = texture;
      (uniforms.reliefAmount as { value: unknown }).value = 1;
    },
  };
}

/** Envía a la gráfica solo la parte usada. */
function upload(attribute: InstancedBufferAttribute, count: number): void {
  attribute.clearUpdateRanges();
  if (count === 0) return;
  attribute.addUpdateRange(0, count * attribute.itemSize);
  attribute.needsUpdate = true;
}

/**
 * Manchas oscuras en el suelo: la sombra de contacto alrededor de cada piedra y, donde no llegan las
 * sombras calculadas, también la que da el sol.
 */
function createMarks(place: Place, shadowReach: number) {
  const capacity = 9000;
  const { blur, darkness } = place.light.shadow;
  const geometry = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const info = new InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
  geometry.setAttribute('markInfo', info);
  const shadows = { value: 1 };
  const material = new ShaderMaterial({
    uniforms: { shadows },
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    // Por delante del suelo, que no es del todo plano, y por detrás de la piedra.
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -8,
    vertexShader: /* glsl */ `
attribute vec3 markInfo;
varying vec2 vMark;
varying float vLength;
varying float vShow;
varying float vCast;
uniform float shadows;
void main() {
  float half_ = markInfo.x;
  float away = distance(instanceMatrix[3].xyz, cameraPosition);
  float edge = 1.45 * half_;
  vMark = vec2(mix(-edge, edge + markInfo.y, position.x + 0.5), position.z * 2.0 * edge) / half_;
  vLength = markInfo.y / half_;
  vShow = 1.0 - smoothstep(0.7 * markInfo.z, 0.9 * markInfo.z, away);
  vCast = shadows > 0.5 ? smoothstep(${(shadowReach * 0.72).toFixed(1)}, ${(shadowReach * 0.92).toFixed(1)}, away) : 1.0;
  vec4 at = instanceMatrix * vec4(vMark.x * half_, 0.02 * half_, vMark.y * half_, 1.0);
  gl_Position = projectionMatrix * viewMatrix * at;
}`,
    fragmentShader: /* glsl */ `
varying vec2 vMark;
varying float vLength;
varying float vShow;
varying float vCast;
void main() {
  float contact = 0.55 * (1.0 - smoothstep(0.7, 1.4, length(vMark)));
  // La sombra se estrecha hacia la punta.
  float along = clamp(vMark.x / max(vLength, 0.01), 0.0, 1.0);
  float away = length(vMark - vec2(along * vLength, 0.0));
  float width = mix(0.95, 0.55, along);
  float thrown = 1.0 - smoothstep(width - ${(0.08 + 0.1 * blur).toFixed(3)}, width + ${(0.04 + 0.08 * blur).toFixed(3)}, away);
  float amount = 1.0 - (1.0 - contact) * (1.0 - ${darkness.toFixed(3)} * thrown * vCast);
  gl_FragColor = vec4(0.0, 0.0, 0.0, amount * vShow);
}`,
  });
  const mesh = new InstancedMesh(geometry, material, capacity);
  mesh.count = 0;
  mesh.frustumCulled = false;
  return {
    mesh,
    add: (matrix: Float32Array, [half, length]: readonly [number, number], reach: number): void => {
      if (mesh.count >= capacity) return;
      const i = mesh.count++;
      mesh.instanceMatrix.array.set(matrix, i * 16);
      info.array.set([half, length, reach], i * 3);
    },
    upload: (): void => {
      upload(mesh.instanceMatrix, mesh.count);
      upload(info, mesh.count);
    },
    setShadows: (on: boolean): void => {
      shadows.value = on ? 1 : 0;
    },
  };
}
