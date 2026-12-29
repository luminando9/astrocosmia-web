import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Line,
  ShaderMaterial,
} from 'three';

const SEGMENTS = 256;
const COLOR = new Color(0x9fb4d0);
const HIGHLIGHT_COLOR = new Color(0x5fa3ea); // El de --accent

/** Circunferencia de radio 1, común a todas las órbitas: cada una la estira hasta formar su elipse. */
export function createOrbitGeometry(): BufferGeometry {
  const angles = Array.from({ length: SEGMENTS + 1 }, (_, i) => (2 * Math.PI * i) / SEGMENTS);
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(angles.flatMap((angle) => [Math.cos(angle), Math.sin(angle), 0]), 3),
  );
  geometry.setAttribute('angle', new Float32BufferAttribute(angles, 1));
  return geometry;
}

export interface OrbitLine {
  object: Line;
  /** Ángulo del satélite en la elipse, en radianes: la estela brilla justo detrás. */
  setHead: (angle: number) => void;
  setHighlighted: (highlighted: boolean) => void;
}

export function createOrbitLine(geometry: BufferGeometry): OrbitLine {
  const uniforms = {
    head: { value: 0 },
    highlight: { value: 0 },
    color: { value: COLOR },
    highlightColor: { value: HIGHLIGHT_COLOR },
  };
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: /* glsl */ `
      attribute float angle;
      varying float vAngle;
      void main() {
        vAngle = angle;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float head;
      uniform float highlight;
      uniform vec3 color;
      uniform vec3 highlightColor;
      varying float vAngle;
      void main() {
        // Vueltas que hace que el satélite pasó por aquí: 0 junto a él, 1 al completar la órbita.
        float behind = fract((head - vAngle) / 6.28318530718);
        float trail = pow(1.0 - behind, 3.0);
        float alpha = mix(0.18, 0.85, trail);
        gl_FragColor = vec4(mix(color, highlightColor, highlight), mix(alpha, 1.0, 0.75 * highlight));
        #include <colorspace_fragment>
      }
    `,
  });
  const object = new Line(geometry, material);
  object.renderOrder = 3; // Después de los anillos y la atmósfera, que no la deben tapar.
  return {
    object,
    setHead: (angle) => {
      uniforms.head.value = angle;
    },
    setHighlighted: (highlighted) => {
      uniforms.highlight.value = highlighted ? 1 : 0;
    },
  };
}
