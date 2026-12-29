import {
  BufferAttribute,
  Color,
  FrontSide,
  Group,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Texture,
} from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import type { Atmosphere } from './atmosphere';
import { GROUND_COLOURS, linear } from './ground-material';
import { hash, STONE_CLASSES, STONE_SHAPES, type StoneClass, type Stones } from './stones';
import type { Terrain } from './terrain';

const LIGHT = linear(GROUND_COLOURS.rock);
/** La roca de las colinas en la panorámica PIA20840. */
const DARK = linear([88, 74, 67]);
/** Con cuántas caras se dibuja cada tamaño: puntos que se unen para formar la piedra. */
const POINTS = [12, 24, 44];

export interface StonesView {
  object: Group;
  /** Coloca las piedras que se ven desde un punto. */
  update: (x: number, z: number) => void;
  /** Con false se ven menos piedras y más cerca. */
  setHigh: (high: boolean) => void;
  setTexture: (rock: Texture) => void;
}

/** Una piedra angulosa de 1 m de ancho: la envoltura de unos puntos al azar. */
function createShape(seed: number, points: number): BufferGeometry {
  const corners = Array.from({ length: points }, (_, i) => {
    const angle = 2 * Math.PI * hash(seed, i, 0);
    const y = 2 * hash(seed, i, 1) - 1;
    // Entre un cilindro y una esfera: cantos marcados y cara de arriba casi plana.
    const radius = (1 - Math.abs(y) ** 5) ** 0.5 * (0.8 + 0.2 * hash(seed, i, 2));
    return new Vector3(0.5 * radius * Math.cos(angle), 0.5 * y, 0.42 * radius * Math.sin(angle));
  });
  const geometry = new ConvexGeometry(corners);
  const [position, normal] = [geometry.getAttribute('position'), geometry.getAttribute('normal')];
  // La textura se proyecta en cada cara desde el eje al que más mira.
  const uvs = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [Math.abs(normal.getX(i)), Math.abs(normal.getY(i)), Math.abs(normal.getZ(i))];
    if (y >= x && y >= z) uvs.set([position.getX(i), position.getZ(i)], i * 2);
    else uvs.set(x >= z ? [position.getZ(i), position.getY(i)] : [position.getX(i), position.getY(i)], i * 2);
  }
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
  return geometry;
}

export function createStonesView(stones: Stones, terrain: Terrain, atmosphere: Atmosphere): StonesView {
  const object = new Group();
  const rock: { value: Texture | null } = { value: null };
  let high = true;

  const kinds = STONE_CLASSES.map((stoneClass, kind) => {
    const reach = { value: stoneClass.reach };
    // La sombra se calcula con las caras que ven el sol: las de atrás están enterradas.
    const material = new MeshLambertMaterial({ shadowSide: FrontSide });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { rockMap: rock, reach, rockMean: { value: LIGHT } });
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'uniform float reach;\nvarying vec2 vRock;\nvarying float vLow;\nvoid main() {')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vec3 stoneAt = instanceMatrix[3].xyz;
          float width = length(instanceMatrix[0].xyz);
          vRock = uv * width * 0.6 + stoneAt.xz;
          vLow = position.y;
          // Crece al acercarse, para que no aparezca de golpe.
          transformed *= 1.0 - smoothstep(0.75 * reach, 0.98 * reach, distance(stoneAt.xz, cameraPosition.xz));`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          'void main() {',
          'uniform sampler2D rockMap;\nuniform vec3 rockMean;\nvarying vec2 vRock;\nvarying float vLow;\nvoid main() {',
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          vec3 grain = texture2D(rockMap, vRock).rgb / rockMean;
          diffuseColor.rgb *= mix(1.0, dot(grain, vec3(0.3, 0.59, 0.11)), 0.9);
          // La parte de abajo recibe menos luz del cielo.
          diffuseColor.rgb *= 0.5 + 0.5 * smoothstep(-0.2, 0.25, vLow);`,
        );
      atmosphere.addHaze(shader);
    };
    material.customProgramCacheKey = () => 'stones';
    // Sitio para todas las que caben: las celdas que toca el círculo, llenas.
    const capacity = Math.ceil(((2 * stoneClass.reach) / stoneClass.cell + 2) ** 2 * stoneClass.most * 0.8);
    const meshes = Array.from({ length: STONE_SHAPES }, (_, shape) => {
      const mesh = new InstancedMesh(createShape(kind * 10 + shape, POINTS[kind] ?? 9), material, Math.ceil(capacity / STONE_SHAPES));
      mesh.setColorAt(0, LIGHT);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.castShadow = mesh.receiveShadow = true;
      object.add(mesh);
      return mesh;
    });
    return { stoneClass, reach, meshes, placed: null as { x: number; z: number } | null };
  });
  object.visible = false;

  const [matrix, position, scale, turn, lean, ground] =
    [new Matrix4(), new Vector3(), new Vector3(), new Quaternion(), new Quaternion(), new Quaternion()];
  const [up, axis, colour] = [new Vector3(0, 1, 0), new Vector3(), new Color()];
  const place = (kind: number, { smallest }: StoneClass, meshes: InstancedMesh[], x: number, z: number, reach: number): void => {
    for (const mesh of meshes) mesh.count = 0;
    for (const stone of stones.around(kind, x, z, reach)) {
      const mesh = meshes[stone.shape];
      if (!mesh || mesh.count >= mesh.instanceMatrix.count) continue;
      const [slopeX, slopeZ] = terrain.gradientAt(stone.x, stone.z);
      ground.setFromUnitVectors(up, axis.set(-slopeX, 1, -slopeZ).normalize());
      turn.setFromAxisAngle(up, stone.yaw);
      lean.setFromAxisAngle(axis.set(1, 0, 0), stone.tilt);
      const height = stone.size * stone.flatness;
      // Una cuarta parte queda enterrada: apoya aunque el suelo sea irregular.
      position.set(stone.x, terrain.heightAt(stone.x, stone.z) + 0.24 * height, stone.z);
      matrix.compose(position, ground.multiply(turn).multiply(lean), scale.set(stone.size, height, stone.size));
      mesh.setMatrixAt(mesh.count, matrix);
      const shade = 0.9 + 0.35 * hash(Math.round(stone.x * 100), Math.round(stone.z * 100), Math.round(smallest * 100));
      mesh.setColorAt(mesh.count, colour.copy(LIGHT).lerp(DARK, stone.dark).multiplyScalar(shade));
      mesh.count++;
    }
    for (const mesh of meshes) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  };

  return {
    object,
    update: (x, z) => {
      kinds.forEach((kind, i) => {
        const { stoneClass, meshes, reach, placed } = kind;
        // Se recolocan antes de que se note que faltan: el margen ya está encogido.
        if (placed && Math.hypot(placed.x - x, placed.z - z) < stoneClass.reach * 0.06) return;
        kind.placed = { x, z };
        place(i, stoneClass, meshes, x, z, reach.value * 1.06);
      });
    },
    setHigh: (value) => {
      if (value === high) return;
      high = value;
      for (const kind of kinds) {
        kind.reach.value = kind.stoneClass.reach * (high ? 1 : 0.6);
        kind.placed = null;
        for (const mesh of kind.meshes) mesh.castShadow = mesh.receiveShadow = high;
      }
    },
    setTexture: (texture) => {
      rock.value = texture;
      object.visible = true;
    },
  };
}
