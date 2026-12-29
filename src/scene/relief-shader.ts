/**
 * Ruido con su pendiente exacta en cada punto. Así el relieve se calcula para cada píxel, y no
 * comparando píxeles vecinos, que lo dibuja en bloques. Usa `hashFace`, del shader de las capas.
 */
export const hashFaceShader = /* glsl */ `
  // Los cuatro vértices de una cara de la celda a la vez: la gráfica compila mucho antes.
  vec4 hashFace(vec3 cell) {
    vec4 x = fract((cell.x + vec4(0, 1, 0, 1)) * 0.1031);
    vec4 y = fract((cell.y + vec4(0, 0, 1, 1)) * 0.1030);
    vec4 z = vec4(fract(cell.z * 0.0973));
    vec4 mixed = x * (y + 33.33) + y * (x + 33.33) + z * (z + 33.33);
    return fract((x + y + 2.0 * mixed) * (z + mixed));
  }
`;

export const reliefShader = /* glsl */ `
  /** Lo que mide un píxel, en las unidades del ruido. */
  float pixelSize;

  // Un detalle más pequeño que un par de píxeles parpadearía: se apaga antes de llegar ahí.
  float resolved(float frequency) {
    return 1.0 - smoothstep(0.22, 0.55, frequency * pixelSize);
  }

  // Valor entre 0 y 1 (x) y pendiente (yzw).
  vec4 slopedNoise(vec3 p) {
    vec3 cell = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    vec3 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
    vec4 near = hashFace(cell);
    vec4 far = hashFace(cell + vec3(0, 0, 1));
    vec4 face = mix(near, far, u.z);
    vec2 edge = mix(face.xy, face.zw, u.y);
    vec4 deep = far - near;
    vec2 deepEdge = mix(deep.xy, deep.zw, u.y);
    return vec4(
      mix(edge.x, edge.y, u.x),
      du.x * (edge.y - edge.x),
      du.y * mix(face.z - face.x, face.w - face.y, u.x),
      du.z * mix(deepEdge.x, deepEdge.y, u.x)
    );
  }

  // Ruidos cada vez más finos, alrededor de 0, con su pendiente. Se giran para que no se repitan.
  const mat3 TURN = mat3(0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64);
  vec4 layered(vec3 p, float frequency, float gain, int steps) {
    vec4 sum = vec4(0.0);
    mat3 turned = mat3(1.0);
    float weight = 0.5;
    for (int i = 0; i < steps; i++) {
      float shown = resolved(frequency);
      if (shown <= 0.0) break;
      vec4 part = slopedNoise(turned * p * frequency + 17.1 * float(i));
      sum += weight * shown * vec4(part.x - 0.5, frequency * (part.yzw * turned));
      turned = TURN * turned;
      frequency *= 2.07;
      weight *= gain;
    }
    return sum;
  }
`;

/**
 * Materiales del corte con grano, fragmentos, grietas y vetas. Cada uno deja en `slope` la pendiente
 * de su relieve. De momento solo los usan los astros con `refined` en src/scene/looks.ts.
 */
export const refinedMaterialsShader = /* glsl */ `
  vec3 slope;

  vec3 hash3(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }

  struct Piece {
    float gap; // distancia a la junta con el vecino
    vec3 away; // hacia dónde se aleja uno de la junta
    vec3 id; // tres números propios
  };

  // Trozos encajados, de formas irregulares.
  Piece pieces(vec3 p) {
    vec3 base = floor(p - 0.5);
    float first = 9.0;
    float second = 9.0;
    vec3 towards = vec3(0.0);
    vec3 beside = vec3(0.0);
    vec3 id = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      vec3 cell = base + vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1);
      vec3 own = hash3(cell);
      vec3 offset = p - (cell + 0.5 + 0.66 * (own - 0.5));
      float reach = dot(offset, offset);
      if (reach < first) {
        second = first; beside = towards;
        first = reach; towards = offset; id = own;
      } else if (reach < second) {
        second = reach; beside = offset;
      }
    }
    vec2 far = sqrt(vec2(first, second));
    return Piece(far.y - far.x, beside / max(far.y, 1e-4) - towards / max(far.x, 1e-4), fract(id * 7.31 + id.yzx));
  }

  // Línea fina donde el ruido vale 0: mide lo mismo en todo su recorrido y nunca menos de un píxel.
  float line(vec4 field, float width) {
    float reach = abs(field.x) / max(length(field.yzw), 0.35);
    float soft = max(width, pixelSize);
    return (1.0 - smoothstep(0.35 * soft, 1.1 * soft, reach)) * min(1.0, width / pixelSize + 0.25);
  }

  // Fracturas angulosas: las juntas de trozos muy grandes.
  float fracture(vec3 p, float frequency, float width) {
    Piece side = pieces(p * frequency);
    float reach = side.gap / max(length(side.away), 0.3) / frequency;
    float soft = max(width, pixelSize);
    return (1.0 - smoothstep(0.35 * soft, 1.1 * soft, reach)) * min(1.0, width / pixelSize + 0.25);
  }

  Look rock(vec3 p, vec3 base) {
    vec4 broad = layered(p, 3.1, 0.55, 3);
    vec4 grain = layered(p + 3.7, 17.0, 0.58, octaves);
    vec3 bent = p + 0.05 * broad.yzw * 0.3 + 0.012 * grain.x;
    // Fragmentos de dos tamaños, sueltos en una masa de grano fino.
    Piece large = pieces(bent * 9.0);
    Piece small = pieces(bent * 27.0 + 5.0);
    float largeEdge = smoothstep(0.04, 0.04 + max(0.10, 9.0 * pixelSize), large.gap);
    float smallEdge = smoothstep(0.04, 0.04 + max(0.14, 27.0 * pixelSize), small.gap);
    float isLarge = step(0.62, large.id.x) * largeEdge;
    float isSmall = step(0.55, small.id.x) * smallEdge * (1.0 - isLarge) * resolved(27.0);

    float tone = 1.0 + 0.55 * broad.x + 1.0 * grain.x;
    tone *= mix(1.0, mix(0.55, 1.5, large.id.y), isLarge) * mix(1.0, mix(0.60, 1.45, small.id.y), isSmall);
    // Granos minerales claros y oscuros.
    float speck = slopedNoise(p * 150.0).x;
    tone += resolved(150.0) * (0.44 * smoothstep(0.72, 0.9, speck) - 0.36 * smoothstep(0.28, 0.1, speck));
    vec3 color = base * tone * mix(vec3(1.0), mix(vec3(1.06, 0.99, 0.93), vec3(0.94, 1.0, 1.05), large.id.z), 0.8 * isLarge);

    float vein = line(layered(p + 11.3, 1.9, 0.32, 4), 0.0045) * smoothstep(0.02, 0.10, broad.x);
    color = mix(color, base * vec3(1.42, 1.34, 1.24), 0.55 * vein);
    float crack = fracture(p + 0.012 * broad.yzw + 0.05 * grain.x + 23.9, 2.6, 0.0030) * smoothstep(-0.02, 0.05, -broad.x);
    color *= 1.0 - 0.66 * crack;

    slope = 0.03 * grain.yzw + 0.03 * broad.yzw;
    float largeRim = step(0.62, large.id.x) * largeEdge * (1.0 - largeEdge);
    float smallRim = step(0.55, small.id.x) * smallEdge * (1.0 - smallEdge) * (1.0 - isLarge) * resolved(27.0);
    slope += 1.5 * largeRim * large.away + 1.1 * smallRim * small.away;
    slope += 0.35 * (large.id - 0.5) * isLarge + 0.3 * (small.id - 0.5) * isSmall;
    return Look(color, 0.0, 0.05);
  }

  Look ice(vec3 p, vec3 base) {
    vec4 cloudy = layered(p, 2.4, 0.55, 4);
    vec4 grain = layered(p + 3.7, 24.0, 0.52, octaves);
    // Cristales: cada uno refleja la luz de una manera.
    vec3 bent = p + 0.018 * cloudy.yzw + 0.01 * grain.x;
    Piece crystal = pieces(bent * 15.0);
    float joint = (1.0 - smoothstep(0.0, max(0.05, 15.0 * pixelSize), crystal.gap));
    vec3 color = base * (0.93 + 0.42 * cloudy.x + 0.46 * grain.x + 0.20 * (crystal.id.y - 0.5));
    color *= 1.0 - 0.14 * joint;
    // Burbujas y motas atrapadas.
    float speck = slopedNoise(p * 120.0).x;
    color += resolved(120.0) * 0.16 * smoothstep(0.72, 0.88, speck);

    // Fracturas de tres tamaños. Las grandes no cruzan toda la pared.
    vec4 where = layered(p + 8.3, 2.1, 0.5, 2);
    vec3 cracked = p + 0.010 * cloudy.yzw + 0.03 * grain.x;
    float great = fracture(cracked + 8.3, 1.5, 0.0065) * smoothstep(-0.10, 0.02, where.x);
    float little = fracture(cracked + 31.7, 3.9, 0.0032) * smoothstep(-0.04, 0.05, cloudy.x);
    float hair = fracture(cracked + 47.1, 8.7, 0.0014) * smoothstep(-0.02, 0.06, -cloudy.x);
    vec3 deep = base * vec3(0.52, 0.68, 0.80);
    color = mix(color, deep, 0.75 * great + 0.55 * little * (1.0 - great));
    color += vec3(0.10, 0.12, 0.13) * hair;

    slope = 0.011 * grain.yzw + 0.04 * cloudy.yzw + 0.30 * (crystal.id - 0.5);
    return Look(color, 0.0, 0.75);
  }

  // Fragmentos poco unidos, con huecos entre ellos.
  Look rubble(vec3 p, vec3 base) {
    vec4 broad = layered(p, 2.3, 0.55, 3);
    vec4 grain = layered(p + 3.7, 19.0, 0.74, octaves);
    vec3 bent = p + 0.03 * broad.yzw + 0.02 * grain.x;
    vec3 color = vec3(0.0);
    vec3 relief = vec3(0.0);
    float left = 1.0; // lo que aún no tapa ningún fragmento
    float frequency = 4.3;
    float shade = 1.0;
    // Bloques, trozos y grava: cada tamaño ocupa los huecos del anterior.
    for (int i = 0; i < 3; i++) {
      Piece piece = pieces(bent * frequency + 9.0 * float(i));
      float width = 0.09 + 0.16 * piece.id.x;
      float soft = max(0.05, frequency * pixelSize);
      float solid = smoothstep(width - 0.5 * soft, width + 0.5 * soft, piece.gap);
      // Los bordes son redondeados y se oscurecen hacia el hueco.
      float rounded = smoothstep(width, width + 0.42, piece.gap);
      float tone = mix(0.74, 1.22, piece.id.y) * mix(0.50, 1.0, rounded);
      vec3 hue = mix(vec3(1.05, 0.99, 0.93), vec3(0.95, 1.0, 1.04), piece.id.z);
      float share = left * solid;
      color += share * shade * tone * hue;
      relief += share * ((1.0 - rounded) * 0.85 * piece.away + 0.55 * (piece.id - 0.5));
      left -= share;
      shade *= 0.74;
      frequency *= 2.9;
      if (left < 0.01) break;
    }
    // El fondo de los huecos queda en sombra.
    color += left * 0.13;
    float speck = slopedNoise(p * 140.0).x;
    float dust = 1.0 + 0.30 * broad.x + 0.95 * grain.x;
    dust += resolved(140.0) * (0.30 * smoothstep(0.72, 0.9, speck) - 0.24 * smoothstep(0.28, 0.1, speck));
    slope = relief + 0.035 * grain.yzw * (1.0 - left);
    return Look(base * 1.12 * color * dust, 0.0, 0.02);
  }

  Look liquidMetal(vec3 p, vec3 base, float t) {
    vec4 bend = layered(p + vec3(0.0, 0.0, t), 2.1, 0.5, 2);
    vec4 flowing = layered(p + 0.035 * bend.yzw + vec3(0.0, 0.06 * t, 0.0), 4.2, 0.5, octaves);
    float bright = clamp(0.5 + 1.25 * flowing.x, 0.0, 1.0);
    float crest = 1.0 - smoothstep(0.0, 0.16, abs(flowing.x));
    slope = 0.10 * flowing.yzw;
    return Look(base * mix(0.62, 1.12, bright) + vec3(0.36, 0.23, 0.10) * crest * crest * 0.45, 0.0, 0.7);
  }
`;
