import {
  BufferAttribute, BufferGeometry, Color, CylinderGeometry, DataTexture, DoubleSide, Float32BufferAttribute, FloatType, Group,
  IcosahedronGeometry, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LinearFilter, Matrix4, Mesh,
  MeshLambertMaterial, NearestFilter, Quaternion, RedFormat, Vector2, Vector3, type Texture,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { Atmosphere } from './atmosphere';
import { FOLIAGE, foliageTexture, randomFrom } from './earth-textures';
import type { Terrain } from './terrain';

/** La hoja se ilumina igual por las dos caras: con la normal de la copa, no con la de cada recorte. */
const oneNormal = `
float faceDirection = 1.0;
vec3 normal = normalize(vNormal);
vec3 nonPerturbedNormal = normal;`;

export interface Plant {
  x: number;
  z: number;
  /** Altura en metros. */
  h: number;
  conifer: boolean;
}

// --- Árboles ---

/** Metros hasta los que se dibuja el árbol con todas sus hojas y, después, con la copa sencilla. */
const TREE_LEVELS = { high: [24, 48], low: [14, 40] } as const;
/** Se vuelve a repartir el detalle cada tantos metros. */
const TREE_STEP = 5;
const TREE_SHAPES = 3;
const GREENS = ['#66763a', '#55692f', '#74803f', '#4c6030', '#7d8747', '#5d7038'].map((colour) => new Color(colour));
const DARK_GREENS = ['#3f5434', '#49603a', '#384c33'].map((colour) => new Color(colour));

interface Lobe {
  centre: Vector3;
  radius: number;
}

/** Bultos de una copa, que cabe más o menos en una esfera de radio 1. */
function crownLobes(random: () => number, conifer: boolean): Lobe[] {
  if (conifer) {
    return Array.from({ length: 6 }, (_, i) => ({
      centre: new Vector3((random() - 0.5) * 0.1, -0.72 + i * 0.32, (random() - 0.5) * 0.1), radius: 0.62 - i * 0.095,
    }));
  }
  const lobes: Lobe[] = [{ centre: new Vector3(0, -0.05, 0), radius: 0.62 }];
  const turn = random() * 6;
  for (let i = 0; i < 6; i++) {
    const a = turn + i * 2.4 + random() * 0.8;
    const away = 0.34 + 0.24 * random();
    lobes.push({
      centre: new Vector3(Math.cos(a) * away, -0.38 + 0.15 * i + 0.2 * random(), Math.sin(a) * away), radius: 0.34 + 0.2 * random(),
    });
  }
  return lobes;
}

/** Punto de la copa en una dirección: el más lejano de todos los bultos. */
function crownAt(lobes: readonly Lobe[], direction: Vector3): { point: Vector3; normal: Vector3 } {
  let far = 0.25;
  let from: Lobe | null = null;
  for (const lobe of lobes) {
    const along = lobe.centre.dot(direction);
    const inside = along * along - lobe.centre.lengthSq() + lobe.radius ** 2;
    if (inside < 0) continue;
    const reach = along + Math.sqrt(inside);
    if (reach > far) [far, from] = [reach, lobe];
  }
  const point = direction.clone().multiplyScalar(far);
  const normal = direction.clone();
  if (from) normal.add(point.clone().sub(from.centre).normalize());
  // La luz del cielo llega de arriba.
  normal.y += 0.25;
  return { point, normal: normal.normalize() };
}

/** Copa de contorno irregular: un cuerpo opaco y ramilletes de hojas por fuera. */
function crownGeometry(seed: number, detail: number, clusters: number, conifer: boolean): BufferGeometry {
  const random = randomFrom(seed);
  const lobes = crownLobes(random, conifer);
  const position: number[] = [];
  const normals: number[] = [];
  const uv: number[] = [];
  const shade: number[] = [];
  const push = (p: Vector3, n: Vector3, frame: number, u: number, v: number, light: number): void => {
    position.push(p.x, p.y, p.z);
    normals.push(n.x, n.y, n.z);
    // Un margen, para que no asome el cuadro de al lado.
    uv.push((frame + 0.03 + 0.94 * u) / FOLIAGE.frames, 0.03 + 0.94 * v);
    shade.push(light, light, light);
  };
  // Más oscuro por debajo y hacia dentro, donde llega menos luz.
  const lightAt = (p: Vector3): number => 0.78 + 0.5 * Math.min(1, Math.max(0, 0.5 + 0.5 * p.y)) * Math.min(1, p.length() + 0.25);
  const body = new IcosahedronGeometry(1, detail).getAttribute('position');
  const direction = new Vector3();
  for (let i = 0; i < body.count; i++) {
    direction.fromBufferAttribute(body, i).normalize();
    const { point, normal } = crownAt(lobes, direction);
    point.multiplyScalar(clusters ? 0.66 : 1);
    push(point, normal, FOLIAGE.leaves, 0.5 + 0.48 * direction.x, 0.5 + 0.34 * direction.y + 0.14 * direction.z, 0.9 * lightAt(point));
  }
  const [right, up] = [new Vector3(), new Vector3()];
  for (let i = 0; i < clusters; i++) {
    // Reparto uniforme sobre la esfera.
    const y = 1 - (2 * (i + 0.5)) / clusters;
    const a = i * 2.39996 + random() * 0.5;
    direction.set(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y));
    const { point, normal } = crownAt(lobes, direction);
    point.multiplyScalar(0.74 + 0.2 * random());
    const size = (clusters > 60 ? 0.28 : 0.4) * (0.75 + 0.5 * random()) * (conifer ? 0.75 : 1);
    const facing = direction.clone().add(new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(1.5)).normalize();
    right.set(random() - 0.5, random() - 0.5, random() - 0.5).cross(facing).normalize();
    up.crossVectors(facing, right);
    const light = lightAt(point) * (0.88 + 0.24 * random());
    const corner = (u: number, v: number): void => push(
      point.clone().addScaledVector(right, (u * 2 - 1) * size).addScaledVector(up, (v * 2 - 1) * size), normal, FOLIAGE.cluster, u, v, light,
    );
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) corner(u, v);
  }
  return geometryOf(position, normals, uv, shade);
}

/** Árbol entero en dos recortes cruzados, de altura y anchura 1 y con la base en el suelo. */
function farGeometry(conifer: boolean): BufferGeometry {
  const [position, normals, uv, shade]: [number[], number[], number[], number[]] = [[], [], [], []];
  for (let k = 0; k < 2; k++) {
    const a = (k * Math.PI) / 2;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) {
      const [x, z] = [Math.cos(a) * (u - 0.5), Math.sin(a) * (u - 0.5)];
      const normal = new Vector3(x * 1.6, 0.35 + v * 0.8, z * 1.6).normalize();
      position.push(x, v, z);
      normals.push(normal.x, normal.y, normal.z);
      uv.push(((conifer ? FOLIAGE.conifer : FOLIAGE.tree) + 0.01 + 0.98 * u) / FOLIAGE.frames, 0.01 + 0.97 * v);
      shade.push(0.94, 0.94, 0.94);
    }
  }
  return geometryOf(position, normals, uv, shade);
}

function geometryOf(position: number[], normals: number[], uv: number[], shade: number[]): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.setAttribute('color', new Float32BufferAttribute(shade, 3));
  return geometry;
}

export interface Trees {
  object: Group;
  /** Reparte los niveles de detalle alrededor de un punto. */
  update: (x: number, z: number, high: boolean) => void;
}

export function createTrees(plants: readonly Plant[], terrain: Terrain, atmosphere: Atmosphere, anisotropy: number): Trees {
  const object = new Group();
  const foliage = new MeshLambertMaterial({
    map: foliageTexture(anisotropy), vertexColors: true, side: DoubleSide, alphaTest: 0.35, alphaToCoverage: true,
  });
  foliage.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <normal_fragment_begin>', oneNormal)
      // De canto, un recorte solo deja una raya de puntos.
      .replace('#include <map_fragment>', `
        vec3 leafSide = cross(dFdx(vViewPosition), dFdy(vViewPosition));
        if (abs(dot(normalize(leafSide), normalize(vViewPosition))) < 0.13) discard;
        #include <map_fragment>`);
    atmosphere.addHaze(shader);
  };
  const bark = new MeshLambertMaterial({ color: '#75664f' });
  bark.onBeforeCompile = atmosphere.addHaze;

  // Cada forma, con dos niveles de detalle; las coníferas son una forma más.
  const shapes = TREE_SHAPES + 1;
  const random = randomFrom(977);
  const placed = plants.map(({ x, z, h, conifer }) => {
    const shape = conifer ? TREE_SHAPES : Math.floor(random() * TREE_SHAPES);
    const shrub = h < 2;
    const wide = h * (conifer ? 0.2 : shrub ? 0.62 : 0.32 + random() * 0.13);
    const tall = h * (conifer ? 0.46 : shrub ? 0.46 : 0.37 + random() * 0.07);
    const y = terrain.heightAt(x, z);
    const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), random() * 6.28);
    const lean = new Quaternion().setFromAxisAngle(new Vector3(random() - 0.5, 0, random() - 0.5).normalize(), random() * 0.06);
    const matrix = (at: number, sx: number, sy: number, sz: number): Matrix4 =>
      new Matrix4().compose(new Vector3(x, y + at, z), lean.clone().multiply(turn), new Vector3(sx, sy, sz));
    const greens = conifer ? DARK_GREENS : GREENS;
    const colour = greens[Math.floor(random() * greens.length)]!.clone().multiplyScalar(0.8 + random() * 0.45);
    const crown = h - tall * 0.98;
    return {
      x, z, shape, colour, conifer,
      crown: matrix(crown, wide, tall, wide * (0.85 + 0.3 * random())),
      trunk: matrix(-0.2, h * 0.015 + 0.04, crown + 0.2, h * 0.015 + 0.04),
      whole: matrix(-0.1, wide * 2.1, h * 1.02, wide * 2.1),
    };
  });

  const meshOf = (geometry: BufferGeometry, material: MeshLambertMaterial, count: number, shadow: boolean): InstancedMesh => {
    const mesh = new InstancedMesh(geometry, material, Math.max(1, count));
    mesh.count = 0;
    mesh.castShadow = shadow;
    // Las posiciones cambian al andar: no se guarda una esfera que las contenga.
    mesh.frustumCulled = false;
    object.add(mesh);
    return mesh;
  };
  const counts = Array.from({ length: shapes }, (_, shape) => placed.filter((plant) => plant.shape === shape).length);
  const near = counts.map((count, i) => meshOf(crownGeometry(31 + i * 7, 2, 150, i === TREE_SHAPES), foliage, count, true));
  const middle = counts.map((count, i) => meshOf(crownGeometry(31 + i * 7, 2, 46, i === TREE_SHAPES), foliage, count, true));
  const far = [false, true].map((conifer) => meshOf(farGeometry(conifer), foliage, placed.filter((plant) => plant.conifer === conifer).length, false));
  const trunk = new CylinderGeometry(0.62, 1, 1, 7, 1, true).translate(0, 0.5, 0);
  const trunks = meshOf(trunk, bark, placed.length, true);
  const add = (mesh: InstancedMesh, matrix: Matrix4, colour?: Color): void => {
    mesh.setMatrixAt(mesh.count, matrix);
    if (colour) mesh.setColorAt(mesh.count, colour);
    mesh.count++;
  };
  // Que exista el color antes de compilar, aunque al principio no haya ninguno en ese nivel.
  for (const mesh of [...near, ...middle, ...far]) mesh.setColorAt(0, GREENS[0]!);

  let last = { x: Infinity, z: 0, high: true };
  return {
    object,
    update: (x, z, high) => {
      if (high === last.high && Math.hypot(x - last.x, z - last.z) < TREE_STEP) return;
      last = { x, z, high };
      const meshes = [...near, ...middle, ...far, trunks];
      for (const mesh of meshes) mesh.count = 0;
      const [first, second] = TREE_LEVELS[high ? 'high' : 'low'];
      // De cerca a lejos: así no se calculan las hojas que luego quedarían tapadas.
      const order = placed.map((plant) => ({ plant, away: Math.hypot(plant.x - x, plant.z - z) })).sort((a, b) => a.away - b.away);
      for (const { plant, away } of order) {
        if (away >= second) add(far[Number(plant.conifer)]!, plant.whole, plant.colour);
        else {
          add((away < first ? near : middle)[plant.shape]!, plant.crown, plant.colour);
          add(trunks, plant.trunk);
        }
      }
      for (const mesh of meshes) {
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    },
  };
}

// --- Hierba ---

/** Lado en metros de cada alfombra de hierba y matas que tiene: la pequeña llena el suelo a los pies. */
const PATCHES = [{ side: 11, tufts: 8500 }, { side: 32, tufts: 4500 }] as const;
const BLADES = 5;
/** Altura en metros de la hierba donde el mapa de alturas vale 1. */
export const TALLEST_GRASS = 0.3;

export interface Lawn {
  /** Altura de la hierba, de 0 a 255, en una cuadrícula de `side` puntos que cubre todo el terreno. */
  heights: Uint8Array;
  side: number;
}

/**
 * Hierba baja que acompaña a la cámara. Las matas están siempre en el mismo sitio: la gráfica dibuja las que caen cerca.
 * Toma el color del suelo y se encoge con la distancia, así que se funde con él sin una línea.
 */
export function createGrass({ heights, side }: Lawn, terrain: Terrain, ground: Texture): Mesh {
  const random = randomFrom(4211);
  const position: number[] = [];
  const tip: number[] = [];
  for (let k = 0; k < BLADES; k++) {
    const a = (k / BLADES) * 6.283 + random();
    const away = 0.015 + 0.06 * random();
    const [x, z] = [Math.cos(a) * away, Math.sin(a) * away];
    const face = random() * 6.283;
    const tall = 0.6 + 0.4 * random();
    // La punta cae hacia fuera.
    const bend = 0.35 + 0.5 * random();
    for (const part of [-1, 1, 0]) {
      position.push(x + (part ? 0 : Math.cos(a) * bend), part ? 0 : tall, z + (part ? 0 : Math.sin(a) * bend));
      tip.push(Math.cos(face) * part, Math.sin(face) * part);
    }
  }
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(position.length).fill(1), 3));
  geometry.setAttribute('across', new Float32BufferAttribute(tip, 2));
  const tufts = PATCHES.flatMap(({ side: patch, tufts: count }) =>
    Array.from({ length: count }, () => [random(), random(), random(), patch]).flat());
  geometry.setAttribute('tuft', new InstancedBufferAttribute(new Float32Array(tufts), 4));

  const values = new Float32Array(terrain.points ** 2);
  for (let i = 0; i < values.length; i++) values[i] = terrain.at(i % terrain.points, Math.floor(i / terrain.points));
  const relief = new DataTexture(values, terrain.points, terrain.points, RedFormat, FloatType);
  relief.minFilter = relief.magFilter = NearestFilter;
  relief.needsUpdate = true;
  const lawn = new DataTexture(heights, side, side, RedFormat);
  lawn.minFilter = lawn.magFilter = LinearFilter;
  lawn.unpackAlignment = 1;
  lawn.needsUpdate = true;

  const uniforms = {
    relief: { value: relief }, lawn: { value: lawn }, groundPhoto: { value: ground },
    eye: { value: new Vector3() }, ahead: { value: new Vector2() },
  };
  const material = new MeshLambertMaterial({ side: DoubleSide });
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', /* glsl */ `
attribute vec4 tuft;
attribute vec2 across;
uniform highp sampler2D relief;
uniform sampler2D lawn, groundPhoto;
uniform vec3 eye;
uniform vec2 ahead;
varying vec3 vBlade;

// La misma altura que tiene el triángulo dibujado en ese punto (ver \`heightAt\` en terrain.ts).
float groundHeight(vec2 at) {
  vec2 cell = (at + ${(terrain.size / 2).toFixed(1)}) / ${terrain.spacing.toFixed(3)};
  ivec2 corner = ivec2(floor(cell));
  vec2 part = cell - vec2(corner);
  float ne = texelFetch(relief, corner + ivec2(1, 0), 0).r;
  float sw = texelFetch(relief, corner + ivec2(0, 1), 0).r;
  if (part.x + part.y <= 1.0) {
    float nw = texelFetch(relief, corner, 0).r;
    return nw + part.x * (ne - nw) + part.y * (sw - nw);
  }
  float se = texelFetch(relief, corner + ivec2(1), 0).r;
  return se + (1.0 - part.x) * (sw - se) + (1.0 - part.y) * (ne - se);
}

void main() {`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', /* glsl */ `
      float patchSide = tuft.w;
      vec2 centre = eye.xz + ahead * patchSide * 0.34;
      vec2 root = tuft.xy * patchSide;
      root += patchSide * floor((centre - root) / patchSide + 0.5);
      vec2 where = root / ${terrain.size.toFixed(1)} + 0.5;
      float away = distance(root, centre) / patchSide;
      // Lo que queda detrás o ya se ha acabado no lee ninguna textura.
      bool seen = away < 0.49 && dot(root - eye.xz, ahead) > -1.5;
      float tall = seen ? textureLod(lawn, where, 0.0).r : 0.0;
      // Cada mata desaparece a su distancia: la hierba se aclara antes de acabarse.
      float share = 1.0 - smoothstep(0.24 + 0.16 * tuft.z, 0.34 + 0.15 * tuft.z, away);
      float metres = tall * ${TALLEST_GRASS.toFixed(2)} * (0.55 + 0.75 * fract(tuft.z * 7.31)) * share;
      vec3 transformed = vec3(0.0, -50.0, 0.0);
      vBlade = vec3(0.0);
      if (tall > 0.06 && metres > 0.004) {
        float turn = tuft.z * 43.7;
        mat2 spin = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
        float range = distance(vec3(root.x, eye.y - 1.7, root.y), eye);
        // Ni más fina que un píxel ni más ancha que una hoja de césped.
        float wide = clamp(range * 0.0011, 0.0022, 0.013);
        vec2 spread = position.y > 0.0 ? position.xz * metres : position.xz;
        vec2 at = root + spin * (spread + across * wide);
        transformed = vec3(at.x, groundHeight(root) - 0.01 + position.y * metres, at.y);
        vec3 soil = textureLod(groundPhoto, vec2(where.x, 1.0 - where.y), 1.0).rgb;
        float dry = fract(tuft.z * 91.7);
        vec3 leaf = soil * mix(vec3(1.0), vec3(1.22, 1.08, 0.8), dry * 0.6);
        // La base, a la sombra de las demás; de lejos, todo del color del suelo.
        float own = 1.0 - smoothstep(0.55, 1.0, away * 2.6);
        vBlade = mix(soil, leaf * mix(0.5, 1.4, position.y), own);
      }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'varying vec3 vBlade;\nvoid main() {')
      .replace('#include <map_fragment>', 'diffuseColor.rgb = vBlade;')
      .replace('#include <normal_fragment_begin>', oneNormal);
    // Sin bruma: a menos de 20 m no se nota, y calcularla en cada hoja cuesta.
  };
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  const forward = new Vector3();
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    uniforms.eye.value.copy(camera.position);
    camera.getWorldDirection(forward);
    uniforms.ahead.value.set(forward.x, forward.z);
    // Mirando hacia abajo, la hierba se queda alrededor.
    if (uniforms.ahead.value.length() > 0.001 && forward.y > -0.7) uniforms.ahead.value.normalize();
  };
  return mesh;
}
