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
  #ifdef REFINED
  varying mat3 vToWorld;
  #endif
  void main() {
    #ifdef REFINED
    vToWorld = mat3(modelMatrix);
    #endif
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
  #ifdef REFINED
  uniform vec3 seed;
  uniform vec3 crease;
  varying mat3 vToWorld;
  #endif
  varying vec3 vPoint;
  varying vec3 vWorld;
  varying vec3 vNormal;

  struct Look {
    vec3 color;
    float height;
    float gloss;
  };

  float hash(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  ${hashFaceShader}
  float noise(vec3 p) {
    vec3 cell = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    vec4 face = mix(hashFace(cell), hashFace(cell + vec3(0, 0, 1)), f.z);
    vec2 edge = mix(face.xy, face.zw, f.y);
    return mix(edge.x, edge.y, f.x);
  }

  // Suma de ruidos cada vez más finos, entre 0 y 1.
  float detail(vec3 p) {
    float sum = 0.0;
    float weight = 0.5;
    float total = 0.0;
    for (int i = 0; i < octaves; i++) {
      sum += weight * noise(p);
      total += weight;
      p = p * 2.03 + 17.1;
      weight *= 0.5;
    }
    return sum / total;
  }

  // Remolinos: el ruido se deforma a sí mismo. Con t fijo, no se mueven.
  float swirl(vec3 p, float t) {
    vec3 bend = vec3(noise(p + vec3(0.0, 0.0, t)), noise(p + vec3(5.2, 1.3, -t)), noise(p + vec3(2.7, 8.1, t)));
    return detail(p + 1.7 * bend + vec3(0.0, 0.25 * t, 0.0));
  }

  // Granos: distancia al más cercano (x), al segundo (y) y un número propio de cada grano (z).
  vec3 grains(vec3 p) {
    vec3 base = floor(p - 0.5);
    vec3 result = vec3(9.0, 9.0, 0.0);
    for (int i = 0; i < 8; i++) {
      vec3 cell = base + vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1);
      float id = hash(cell);
      vec3 centre = cell + 0.5 + 0.55 * (vec3(id, hash(cell + 7.7), hash(cell + 3.1)) - 0.5);
      float reach = distance(p, centre);
      if (reach < result.x) result = vec3(reach, result.x, id);
      else if (reach < result.y) result.y = reach;
    }
    return result;
  }

  Look plasma(vec3 p, vec3 base, float t, float moving) {
    // Con convección, células que suben y bajan; sin ella, un resplandor casi liso.
    float calm = noise(p * 5.0);
    float cells = moving > 0.0 ? swirl(p * 7.0, t) : calm;
    float bright = moving > 0.0 ? smoothstep(0.3, 0.72, cells) : 0.45 + 0.2 * calm;
    return Look(base * mix(0.62, 1.32, bright) + vec3(0.10, 0.05, 0.0) * bright, moving * cells * 0.5, 0.0);
  }

  #ifdef REFINED
  ${reliefShader}
  ${refinedMaterialsShader}
  #else
  Look solidMetal(vec3 p, vec3 base) {
    vec3 grain = grains(p * 17.0);
    // Cristales encajados: cada uno refleja la luz de una manera, sin juntas marcadas.
    float joint = smoothstep(0.0, 0.06, grain.y - grain.x);
    float brushed = noise(p * vec3(90.0, 30.0, 90.0) + grain.z * 40.0);
    return Look(base * (0.80 + 0.22 * grain.z + 0.08 * brushed) * mix(0.93, 1.0, joint), 0.12 * joint + 0.25 * grain.z, 0.55);
  }

  Look liquidMetal(vec3 p, vec3 base, float t) {
    float flowing = swirl(p * 4.5, t);
    float crest = 1.0 - abs(2.0 * flowing - 1.0);
    crest *= crest;
    return Look(base * mix(0.58, 1.12, flowing) + vec3(0.42, 0.27, 0.12) * crest * crest * 0.5, flowing * 1.1, 0.7);
  }

  Look rock(vec3 p, vec3 base) {
    float lumps = detail(p * 9.0);
    float speckle = noise(p * 60.0);
    float vein = 1.0 - smoothstep(0.0, 0.07, abs(detail(p * 5.0 + 9.0) - 0.5));
    vec3 color = base * mix(0.42, 1.42, lumps) * (0.88 + 0.24 * speckle);
    return Look(mix(color, color * vec3(1.22, 1.16, 1.1), vein * 0.7), lumps * 1.3 + speckle * 0.12, 0.04);
  }

  Look ice(vec3 p, vec3 base) {
    float cloudy = detail(p * 6.0);
    float crack = 1.0 - smoothstep(0.0, 0.035, abs(detail(p * 4.0 + 3.0) - 0.5));
    return Look(base * mix(0.8, 1.12, cloudy) + vec3(0.10, 0.14, 0.18) * crack, cloudy * 0.4 - crack * 0.25, 0.8);
  }

  Look fluid(vec3 p, vec3 base, float t) {
    // Corrientes anchas y suaves, sin brillo de metal ni grietas de hielo.
    float current = swirl(p * vec3(3.2, 4.2, 3.2), t);
    float crest = smoothstep(0.42, 0.7, current);
    return Look(base * mix(0.66, 1.16, current) + vec3(0.05, 0.07, 0.08) * crest, current * 0.7, 0.25);
  }

  Look icyRock(vec3 p, vec3 base) {
    // Trozos de roca oscura repartidos en hielo claro.
    float lumps = detail(p * 13.0);
    float stone = smoothstep(0.47, 0.56, lumps);
    float cloudy = noise(p * 5.0);
    vec3 frozen = base * mix(1.15, 1.4, cloudy) + vec3(0.02, 0.05, 0.08);
    vec3 rocky = base * mix(0.45, 0.75, noise(p * 45.0));
    return Look(mix(frozen, rocky, stone), stone * 0.5 + lumps * 0.4, 0.35 * (1.0 - stone));
  }

  Look gas(vec3 p, float r, vec3 base, float t) {
    // Bandas que siguen la forma del astro, onduladas.
    float wave = detail(p * vec3(3.0, 5.0, 3.0) + vec3(t, 0.0, 0.0));
    float band = 0.5 + 0.5 * sin((r * 46.0 + wave * 7.0));
    return Look(base * mix(0.82, 1.12, 0.5 * band + 0.5 * wave), 0.12 * band, 0.05);
  }

  Look metallicHydrogen(vec3 p, vec3 base, float t) {
    float silk = swirl(p * vec3(2.6, 3.6, 2.6), t);
    float sheen = smoothstep(0.35, 0.75, silk);
    return Look(base * mix(0.68, 1.12, silk) + vec3(0.13, 0.16, 0.22) * sheen, silk * 0.6, 0.45);
  }
  #endif

  Look layerLook(int i, float r) {
    float inner = i + 1 < count ? outer[i + 1] : 0.0;
    float depth = clamp((outer[i] - r) / (outer[i] - inner), 0.0, 1.0);
    float warmth = mix(heat[i].x, heat[i].y, depth);
    vec3 p = vPoint * zoom;
    #ifdef REFINED
    p += seed;
    slope = vec3(0.0);
    #endif
    float t = time * flow[i];
    vec3 base = tint[i];
    Look look = Look(base, 0.0, 0.0);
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
      #if defined(USE_rubble) && defined(REFINED)
      case ${MATERIAL_INDEX.rubble}: look = rubble(p, base); break;
      #endif
      #if defined(USE_fracturedRock) && defined(REFINED)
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
    Look look = Look(vec3(0.0), 0.0, 0.0);
    #ifdef REFINED
    vec3 stepX = dFdx(vPoint);
    vec3 stepY = dFdy(vPoint);
    pixelSize = max(length(stepX), length(stepY)) * zoom;
    vec3 relief = vec3(0.0);
    #endif
    for (int side = 0; side < (neighbour == i ? 1 : 2); side++) {
      Look part = layerLook(side == 0 ? i : neighbour, r);
      float weight = side == 0 ? share : 1.0 - share;
      look.color += part.color * weight;
      look.height += part.height * weight;
      look.gloss += part.gloss * weight;
      #ifdef REFINED
      relief += slope * weight;
      #endif
    }

    vec3 light = normalize(sunPosition);
    #ifdef REFINED
    // Junto al eje, las dos paredes miran cada vez más hacia el mismo lado y les llega menos luz:
    // el rincón se ve con una sombra suave y sin una línea en medio.
    float corner = zoom > 1.0 ? 1.0 : length(vPoint.xz); // la vista ampliada es plana
    vec3 normal = normalize(mix(normalize(vToWorld * crease), normalize(vNormal), smoothstep(0.0, 0.22, corner)));
    float shadow = mix(0.62, 1.0, 1.0 - exp(-corner * 5.5));
    vec3 tilted = vToWorld * relief;
    normal = normalize(normal - (tilted - dot(tilted, normal) * normal));
    #else
    // Relieve: inclina la superficie según cambia la altura entre píxeles vecinos.
    vec3 normal = normalize(vNormal);
    vec3 dx = dFdx(vWorld);
    vec3 dy = dFdy(vWorld);
    vec3 across = cross(dy, normal);
    vec3 along = cross(normal, dx);
    float area = dot(dx, across);
    float height = look.height * 0.02 / zoom;
    vec3 slope = sign(area) * (dFdx(height) * across + dFdy(height) * along);
    // En un límite nítido, el salto de altura no es relieve.
    float inside = smoothstep(1.0, 3.0, min(i > 0 && edgeWidth[i] == 0.0 ? toTop : 1.0,
      i + 1 < count && edgeWidth[i + 1] == 0.0 ? toBottom : 1.0) / max(pixel, 1e-6));
    normal = normalize(abs(area) * normal - inside * slope);
    #endif

    vec3 halfway = normalize(light + normalize(cameraPosition - vWorld));
    float diffuse = max(dot(normal, light), 0.0);
    #ifdef REFINED
    // Suaviza el paso a la sombra: la pared que recibe la luz de lado no se llena de manchas negras.
    diffuse = max((dot(normal, light) + 0.3) / 1.3, 0.0);
    #endif
    float shine = pow(max(dot(normal, halfway), 0.0), 28.0) * look.gloss;
    #ifdef REFINED
    gl_FragColor = vec4(shadow * (look.color * (0.42 + 0.78 * diffuse) + 0.22 * shine * mix(vec3(1.0), look.color, 0.4)), 1.0);
    #else
    // Buena parte de la luz es propia, para que las dos paredes se distingan sin quedar oscuras.
    gl_FragColor = vec4(look.color * (0.58 + 0.5 * diffuse) + 0.28 * shine * mix(vec3(1.0), look.color, 0.5), 1.0);
    #endif
    #include <colorspace_fragment>
  }
`;
