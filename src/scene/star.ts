import {
  AdditiveBlending,
  BackSide,
  Color,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
  type Texture,
} from 'three';

export interface StarSurface {
  material: ShaderMaterial;
  setTexture: (texture: Texture) => void;
}

/** Superficie que brilla con luz propia, más oscura y cálida hacia el borde del disco. */
export function createStarSurface(baseColor: number): StarSurface {
  const uniforms = {
    map: { value: null as Texture | null },
    hasMap: { value: false },
    baseColor: { value: new Color(baseColor) },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vUv = uv;
        vNormal = mat3(modelMatrix) * normal;
        vPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform bool hasMap;
      uniform vec3 baseColor;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vec3 color = hasMap ? texture2D(map, vUv).rgb : baseColor;
        float facing = max(dot(normalize(vNormal), normalize(cameraPosition - vPosition)), 0.0);
        // Cuánto se apaga cada color en el borde. Valores ilustrativos.
        vec3 darkening = vec3(0.45, 0.6, 0.78);
        gl_FragColor = vec4(color * (1.0 - darkening * (1.0 - facing)), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  return {
    material,
    setTexture: (texture) => {
      uniforms.map.value = texture;
      uniforms.hasMap.value = true;
    },
  };
}

/** Resplandor alrededor de la estrella. Es ilustrativo, no representa la corona. */
export function createStarGlow(starRadius: number, color: number): Mesh {
  const scale = 1.35;
  return new Mesh(
    new SphereGeometry(starRadius * scale, 64, 48),
    new ShaderMaterial({
      side: BackSide,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        color: { value: new Color(color) },
        // Valor de `facing` justo en el borde de la estrella.
        starEdge: { value: Math.sqrt(1 - 1 / scale ** 2) },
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
        uniform float starEdge;
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          float facing = abs(dot(normalize(vNormal), normalize(cameraPosition - vPosition)));
          float glow = pow(clamp(facing / starEdge, 0.0, 1.0), 4.0);
          gl_FragColor = vec4(color, glow * 0.45);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
}
