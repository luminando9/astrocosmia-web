import {
  DoubleSide,
  Mesh,
  RingGeometry,
  ShaderMaterial,
  type Texture,
  type Vector3,
} from 'three';
import type { PlanetLook } from './looks';

export interface Rings {
  object: Mesh;
  setTexture: (texture: Texture) => void;
}

/**
 * Anillos en el plano del ecuador, con la sombra que proyecta el planeta sobre ellos.
 * `cutAngle` quita el mismo sector que el corte interior, para que no lo tapen.
 */
export function createRings(
  { innerRadius, outerRadius }: NonNullable<PlanetLook['rings']>,
  sunPosition: Vector3,
  cutAngle: number,
): Rings {
  const uniforms = {
    map: { value: null as Texture | null },
    innerRadius: { value: innerRadius },
    outerRadius: { value: outerRadius },
    sunDirection: { value: sunPosition.clone().normalize() },
  };
  const material = new ShaderMaterial({
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    visible: false,
    uniforms,
    vertexShader: /* glsl */ `
      uniform vec3 sunDirection;
      varying vec3 vLocal;
      varying vec3 vLocalSun;
      varying vec3 vLocalCamera;
      void main() {
        // En estas coordenadas el planeta es una esfera de radio 1, aunque esté achatado.
        mat4 toLocal = inverse(modelMatrix);
        vLocal = position;
        vLocalSun = (toLocal * vec4(sunDirection, 0.0)).xyz;
        vLocalCamera = (toLocal * vec4(cameraPosition, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform float innerRadius;
      uniform float outerRadius;
      varying vec3 vLocal;
      varying vec3 vLocalSun;
      varying vec3 vLocalCamera;
      void main() {
        float along = (length(vLocal) - innerRadius) / (outerRadius - innerRadius);
        vec4 ring = texture2D(map, vec2(along, 0.5));

        // Hay sombra si la recta hacia el Sol pasa a menos de un radio del centro del planeta.
        vec3 sun = normalize(vLocalSun);
        float towardsSun = dot(vLocal, sun);
        float distanceToAxis = length(vLocal - towardsSun * sun);
        float light = towardsSun > 0.0 ? 1.0 : smoothstep(0.98, 1.02, distanceToAxis);

        // La cara opuesta al Sol se ve más oscura. El plano de los anillos es z = 0.
        float litSide = vLocalSun.z * vLocalCamera.z > 0.0 ? 1.0 : 0.35;

        gl_FragColor = vec4(ring.rgb * mix(0.04, litSide, light), ring.a);
        #include <colorspace_fragment>
      }
    `,
  });

  // RingGeometry está en el plano XY: se tumba sobre el ecuador. El sector que falta va de π a π + cutAngle.
  const geometry = new RingGeometry(
    innerRadius,
    outerRadius,
    192,
    1,
    Math.PI + cutAngle,
    2 * Math.PI - cutAngle,
  );
  const object = new Mesh(geometry, material);
  object.rotation.x = -Math.PI / 2;
  return {
    object,
    setTexture: (texture) => {
      uniforms.map.value = texture;
      material.visible = true;
    },
  };
}
