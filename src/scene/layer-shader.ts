import { MATERIALS } from '../schema/body';
import { hashFaceShader, refinedMaterialsShader, reliefShader } from './relief-shader';

/** Número con el que el shader conoce cada material. */
export const MATERIAL_INDEX = Object.fromEntries(MATERIALS.map((id, index) => [id, index])) as Record<
  (typeof MATERIALS)[number],
  number
>;

export const MAX_LAYERS = 8;

export const layerVertexShader = /* glsl */ `
  varying vec3 vPoint;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying mat3 vToWorld;
  void main() {
    vToWorld = mat3(modelMatrix);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPoint = position;
    vWorld = world.xyz;
    vNormal = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * Dibuja todas las capas en una sola superficie. Cada material es una función que da color, relieve y
 * brillo a partir de ruido: no hay imágenes. El centro del astro está en el origen y su radio es 1.
 */
export const layerFragmentShader = /* glsl */ `
  uniform int count;
  uniform int octaves;
  uniform float outer[${MAX_LAYERS}];
  uniform int material[${MAX_LAYERS}];
  uniform vec3 tint[${MAX_LAYERS}];
  uniform vec2 heat[${MAX_LAYERS}];
  uniform float flow[${MAX_LAYERS}];
  uniform float edgeWidth[${MAX_LAYERS}];
  uniform float time;
  uniform float zoom;
  uniform float highlight[${MAX_LAYERS}];
  uniform vec3 sunPosition;
  uniform vec3 seed;
  uniform vec3 crease;
  varying mat3 vToWorld;
  varying vec3 vPoint;
  varying vec3 vWorld;
  varying vec3 vNormal;

  struct Look {
    vec3 color;
    float gloss;
  };

  ${hashFaceShader}
  ${reliefShader}
  ${refinedMaterialsShader}

  Look layerLook(int i, float r) {
    float inner = i + 1 < count ? outer[i + 1] : 0.0;
    float depth = clamp((outer[i] - r) / (outer[i] - inner), 0.0, 1.0);
    float warmth = mix(heat[i].x, heat[i].y, depth);
    vec3 p = vPoint * zoom;
    p += seed;
    slope = vec3(0.0);
    float t = time * flow[i];
    vec3 base = tint[i];
    Look look = Look(base, 0.0);
    switch (material[i]) {
      #ifdef USE_plasma
      case ${MATERIAL_INDEX.plasma}: look = plasma(p, base, t, flow[i]); break;
      #endif
      #ifdef USE_liquidMetal
      case ${MATERIAL_INDEX.liquidMetal}: look = liquidMetal(p, base, t); break;
      #endif
      #ifdef USE_solidMetal
      case ${MATERIAL_INDEX.solidMetal}: look = solidMetal(p, base); break;
      #endif
      #ifdef USE_rock
      case ${MATERIAL_INDEX.rock}: look = rock(p, base); break;
      #endif
      #ifdef USE_ice
      case ${MATERIAL_INDEX.ice}: look = ice(p, base); break;
      #endif
      #ifdef USE_rubble
      case ${MATERIAL_INDEX.rubble}: look = rubble(p, base); break;
      #endif
      #ifdef USE_fracturedRock
      case ${MATERIAL_INDEX.fracturedRock}: look = fracturedRock(p, base); break;
      #endif
      #ifdef USE_gas
      case ${MATERIAL_INDEX.gas}: look = gas(p, r, base, t); break;
      #endif
      #ifdef USE_metallicHydrogen
      case ${MATERIAL_INDEX.metallicHydrogen}: look = metallicHydrogen(p, base, t); break;
      #endif
      #ifdef USE_fluid
      case ${MATERIAL_INDEX.fluid}: look = fluid(p, base, t); break;
      #endif
      #ifdef USE_icyRock
      case ${MATERIAL_INDEX.icyRock}: look = icyRock(p, base); break;
      #endif
    }
    // Más caliente, más claro. Dentro de una capa también se nota la diferencia entre arriba y abajo.
    look.color *= 0.74 + 0.62 * warmth + 0.6 * (warmth - heat[i].x);
    look.color *= highlight[i];
    return look;
  }

  void main() {
    float r = length(vPoint);
    float pixel = fwidth(r);
    int i = 0;
    while (i + 1 < count && r < outer[i + 1]) i++;

    // Los límites nítidos ocupan un píxel para que no se vean escalones.
    float topWidth = i > 0 ? max(edgeWidth[i], pixel) : 0.0;
    float bottomWidth = i + 1 < count ? max(edgeWidth[i + 1], pixel) : 0.0;
    float toTop = outer[i] - r;
    float toBottom = i + 1 < count ? r - outer[i + 1] : 1.0;
    int neighbour = i;
    float share = 1.0;
    if (i > 0 && toTop < 0.5 * topWidth) {
      neighbour = i - 1;
      share = smoothstep(-0.5, 0.5, toTop / topWidth);
    } else if (toBottom < 0.5 * bottomWidth) {
      neighbour = i + 1;
      share = smoothstep(-0.5, 0.5, toBottom / bottomWidth);
    }

    // En un bucle, el código de los materiales solo se compila una vez.
    Look look = Look(vec3(0.0), 0.0);
    vec3 stepX = dFdx(vPoint);
    vec3 stepY = dFdy(vPoint);
    pixelSize = max(length(stepX), length(stepY)) * zoom;
    vec3 relief = vec3(0.0);
    for (int side = 0; side < (neighbour == i ? 1 : 2); side++) {
      Look part = layerLook(side == 0 ? i : neighbour, r);
      float weight = side == 0 ? share : 1.0 - share;
      look.color += part.color * weight;
      look.gloss += part.gloss * weight;
      relief += slope * weight;
    }

    vec3 light = normalize(sunPosition);
    // Junto al eje, las dos paredes miran cada vez más hacia el mismo lado y les llega menos luz:
    // el rincón se ve con una sombra suave y sin una línea en medio.
    float corner = zoom > 1.0 ? 1.0 : length(vPoint.xz); // la vista ampliada es plana
    vec3 normal = normalize(mix(normalize(vToWorld * crease), normalize(vNormal), smoothstep(0.0, 0.22, corner)));
    float shadow = mix(0.62, 1.0, 1.0 - exp(-corner * 5.5));
    #ifdef USE_plasma
    shadow = mix(shadow, 1.0, 0.65); // una estrella brilla con luz propia
    #endif
    vec3 tilted = vToWorld * relief;
    normal = normalize(normal - (tilted - dot(tilted, normal) * normal));

    vec3 halfway = normalize(light + normalize(cameraPosition - vWorld));
    // Suaviza el paso a la sombra: la pared que recibe la luz de lado no se llena de manchas negras.
    float diffuse = max((dot(normal, light) + 0.3) / 1.3, 0.0);
    float shine = pow(max(dot(normal, halfway), 0.0), 28.0) * look.gloss;
    gl_FragColor = vec4(shadow * (look.color * (0.42 + 0.78 * diffuse) + 0.22 * shine * mix(vec3(1.0), look.color, 0.4)), 1.0);
    #include <colorspace_fragment>
  }
`;
