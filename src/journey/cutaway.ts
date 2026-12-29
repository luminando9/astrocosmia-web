import { CircleGeometry, SRGBColorSpace, Mesh, OrthographicCamera, Scene, Vector3, type WebGLRenderer } from 'three';
import { createInterior } from '../scene/interior';
import { CUT_ANGLE, CUT_RATIO } from './cut-shape';
import type { SceneLayer } from '../scene/layers';


/**
 * Dibuja una vez la cuña del corte, con los materiales de la ficha, y la copia en `canvas`. Después no cuesta nada:
 * la posición es un elemento de la página que se mueve encima.
 */
export function drawCutaway(renderer: WebGLRenderer, layers: readonly SceneLayer[], seed: number, canvas: HTMLCanvasElement): void {
  // Con la luz de frente. El ángulo solo cuenta en el rincón del corte de la ficha, que aquí no existe.
  const interior = createInterior(layers, new Vector3(0.4, 0.5, 1), 0.01, seed);
  const material = interior?.walls[0]?.material;
  if (!interior || !material) return;
  const mesh = new Mesh(new CircleGeometry(1, 48, (Math.PI - CUT_ANGLE) / 2, CUT_ANGLE), material);
  const scene = new Scene();
  scene.add(mesh);
  const camera = new OrthographicCamera(-CUT_RATIO / 2, CUT_RATIO / 2, 1, 0, 0.1, 10);
  camera.position.z = 2;
  const height = canvas.height;
  canvas.width = Math.round(height * CUT_RATIO);
  renderer.setPixelRatio(1);
  renderer.setSize(canvas.width, height, false);
  renderer.setClearColor(0, 0);
  // Como en la ficha. Lo demás del descenso escribe los colores tal cual.
  const usual = renderer.outputColorSpace;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.render(scene, camera);
  canvas.getContext('2d')?.drawImage(renderer.domElement, 0, 0);
  renderer.outputColorSpace = usual;
  for (const { geometry } of [mesh, ...interior.walls]) geometry.dispose();
  if (!Array.isArray(material)) material.dispose();
}
