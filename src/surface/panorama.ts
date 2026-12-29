import {
  BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, OctahedronGeometry, Scene,
  SRGBColorSpace, TextureLoader,
} from 'three';
import type { PhotoFrame } from './places/place';

const RADIAN = Math.PI / 180;
/** Grados entre dos puntos de la malla. */
const STEP = 3;

/**
 * Trozo de esfera, vista desde dentro, que ocupa la parte `from`–`to` (de 0 a 1) del ancho de una foto.
 * Cada píxel queda en la dirección en que se tomó: +X es el este y -Z el norte.
 */
export function photoPatch({ left, width, top, bottom }: PhotoFrame, from: number, to: number) {
  const columns = Math.ceil((width * (to - from)) / STEP);
  const rows = Math.ceil((top - bottom) / STEP);
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const [u, v] = [column / columns, row / rows];
      const azimuth = (left + width * (from + (to - from) * u)) * RADIAN;
      const height = (top + (bottom - top) * v) * RADIAN;
      positions.push(Math.sin(azimuth) * Math.cos(height), Math.sin(height), -Math.cos(azimuth) * Math.cos(height));
      uvs.push(u, 1 - v);
      if (row === rows || column === columns) continue;
      const corner = row * (columns + 1) + column;
      index.push(corner, corner + 1, corner + columns + 1, corner + 1, corner + columns + 2, corner + columns + 1);
    }
  }
  return { positions, uvs, index };
}

/** Escena con solo la foto. Lo que la cámara no fotografió queda en negro. `urls`: de izquierda a derecha. */
export async function loadPanorama(frame: PhotoFrame, urls: readonly string[]): Promise<Scene> {
  const loader = new TextureLoader();
  const textures = await Promise.all(urls.map((url) => loader.loadAsync(url)));
  const scene = new Scene();
  textures.forEach((texture, i) => {
    texture.colorSpace = SRGBColorSpace;
    const { positions, uvs, index } = photoPatch(frame, i / urls.length, (i + 1) / urls.length);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
    geometry.setIndex(index);
    const mesh = new Mesh(geometry, new MeshBasicMaterial({ map: texture, side: DoubleSide }));
    mesh.scale.setScalar(100);
    mesh.frustumCulled = false;
    scene.add(mesh);
  });
  return scene;
}

export const MARKER_HEIGHT = 2.5;

/** Poste que señala desde dónde se tomó una foto. No existe en la realidad: es una señal de la web. */
export function createMarker(): Group {
  const marker = new Group();
  const material = new MeshBasicMaterial({ color: 0x61a5f5 });
  const pole = new Mesh(new CylinderGeometry(0.02, 0.02, MARKER_HEIGHT - 0.2, 8), material);
  pole.position.y = (MARKER_HEIGHT - 0.2) / 2;
  const top = new Mesh(new OctahedronGeometry(0.14), material);
  top.position.y = MARKER_HEIGHT - 0.1;
  marker.add(pole, top);
  return marker;
}
