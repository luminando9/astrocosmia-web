import type { MeshStandardMaterial } from 'three';
import { hashFaceShader, reliefShader } from './relief-shader';

/**
 * Añade a la superficie un grano muy fino que reacciona a la luz, donde el mapa ya no tiene detalle.
 * Es inventado: por eso es más pequeño que cualquier cráter del mapa y la ficha lo avisa.
 */
export function addMicroRelief(material: MeshStandardMaterial): void {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vGround;\nvarying mat3 vToView;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = position;\nvToView = normalMatrix;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        `varying vec3 vGround;\nvarying mat3 vToView;\n${hashFaceShader}\n${reliefShader}\nvoid main() {`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        pixelSize = max(length(dFdx(vGround)), length(dFdy(vGround)));
        vec4 grain = layered(vGround, 46.0, 0.6, 5);
        diffuseColor.rgb *= 1.0 + 0.26 * grain.x;`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        vec3 tilted = vToView * (0.005 * grain.yzw);
        normal = normalize(normal - (tilted - dot(tilted, normal) * normal));`,
      );
  };
}
