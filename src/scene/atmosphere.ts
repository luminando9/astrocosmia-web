import { AdditiveBlending, BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, type Vector3 } from 'three';
import type { PlanetLook } from './looks';

/** Halo alrededor del planeta, visible en el lado iluminado. Su grosor es ilustrativo. */
export function createAtmosphere(
  planetRadius: number,
  sunPosition: Vector3,
  { color, intensity }: NonNullable<PlanetLook['atmosphere']>,
): Mesh {
  const scale = 1.05;
  return new Mesh(
    new SphereGeometry(planetRadius * scale, 64, 48),
    new ShaderMaterial({
      side: BackSide,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        color: { value: new Color(color) },
        intensity: { value: intensity },
        sunDirection: { value: sunPosition.clone().normalize() },
        // Valor de `facing` justo en el borde del planeta.
        planetEdge: { value: Math.sqrt(1 - 1 / scale ** 2) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vNormal = mat3(modelMatrix) * normal;
          vPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 color;
        uniform vec3 sunDirection;
        uniform float planetEdge;
        uniform float intensity;
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vec3 normal = normalize(vNormal);
          float facing = abs(dot(normal, normalize(cameraPosition - vPosition)));
          float glow = pow(clamp(facing / planetEdge, 0.0, 1.0), 2.5);
          float daylight = smoothstep(-0.35, 0.6, dot(normal, sunDirection));
          gl_FragColor = vec4(color, glow * daylight * intensity);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
}
