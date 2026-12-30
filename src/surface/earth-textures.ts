import { CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';

// Texturas dibujadas al cargar. Todo es ilustrativo: ni las fachadas ni las hojas salen de fotos.

/** Números de 0 a 1, siempre los mismos para la misma semilla. */
export function randomFrom(seed: number): () => number {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
}

function sheet(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, c: canvas.getContext('2d', { willReadFrequently: true })! };
}

function finish(canvas: HTMLCanvasElement, anisotropy: number): Texture {
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

/** Motas suaves, para que ninguna superficie sea de un solo color. */
function weather(c: CanvasRenderingContext2D, width: number, height: number, seed: number, strength: number): void {
  const random = randomFrom(seed);
  for (let i = 0; i < 700; i++) {
    const r = 4 + random() * 46;
    const [x, y] = [random() * width, random() * height];
    const tone = random() < 0.55 ? '70,58,44' : '255,252,240';
    const soft = c.createRadialGradient(x, y, 0, x, y, r);
    soft.addColorStop(0, `rgba(${tone},${(1.4 * strength * random()).toFixed(3)})`);
    soft.addColorStop(1, `rgba(${tone},0)`);
    c.fillStyle = soft;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
}

/** Vanos y plantas de cada textura de fachada. La fila de abajo es la planta baja. */
export const FACADE = { bays: 4, rows: 4 } as const;
export const FACADE_KINDS = ['stone', 'plain', 'glass'] as const;
export type FacadeKind = (typeof FACADE_KINDS)[number];

const TILE = 1024;
const CELL = TILE / FACADE.bays;

/** Un cristal: oscuro, con el reflejo del cielo arriba y, a veces, una cortina. */
function pane(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, random: () => number): void {
  const shine = c.createLinearGradient(x, y, x + w * 0.4, y + h);
  const sky = 88 + random() * 46;
  shine.addColorStop(0, `rgb(${sky * 0.86},${sky * 1.02},${sky * 1.14})`);
  shine.addColorStop(0.45, '#3d474d');
  shine.addColorStop(1, '#262c30');
  c.fillStyle = shine;
  c.fillRect(x, y, w, h);
  if (random() < 0.45) {
    c.fillStyle = `rgba(226,220,206,${0.25 + random() * 0.35})`;
    const drawn = w * (0.14 + random() * 0.2);
    c.fillRect(x, y, drawn, h);
    c.fillRect(x + w - drawn, y, drawn, h);
  }
  // La sombra del dintel y de la jamba: la ventana queda hundida en el muro.
  c.fillStyle = 'rgba(10,12,16,.5)';
  c.fillRect(x, y, w, h * 0.07);
  c.fillRect(x, y, w * 0.06, h);
}

function sash(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, colour: string, bars: number): void {
  c.fillStyle = colour;
  c.fillRect(x + w / 2 - 4, y, 8, h);
  for (let i = 1; i <= bars; i++) c.fillRect(x, y + (h * i) / (bars + 1) - 2, w, 4);
  c.strokeStyle = colour;
  c.lineWidth = 7;
  c.strokeRect(x + 3, y + 3, w - 6, h - 6);
}

/** Barandilla de hierro, con su sombra en el muro. */
function railing(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  c.fillStyle = 'rgba(60,50,38,.3)';
  c.fillRect(x, y + h, w, 12);
  c.fillStyle = '#26282a';
  c.fillRect(x, y, w, 5);
  c.fillRect(x, y + h - 5, w, 5);
  for (let at = x; at < x + w; at += 11) c.fillRect(at, y, 3, h);
  c.lineWidth = 2;
  c.strokeStyle = '#26282a';
  for (let at = x + 16; at < x + w - 8; at += 33) {
    c.beginPath();
    c.arc(at, y + h / 2, 9, 0, 7);
    c.stroke();
  }
}

/** Piedra clara, ventanas altas de dos hojas, molduras y balcones: la fachada de un edificio del centro de París. */
function stoneFacade(c: CanvasRenderingContext2D): void {
  const random = randomFrom(71);
  c.fillStyle = '#f1ebde';
  c.fillRect(0, 0, TILE, TILE);
  weather(c, TILE, TILE, 5, 0.06);
  c.fillStyle = 'rgba(120,104,80,.2)';
  for (let y = 0; y < TILE - CELL; y += 32) c.fillRect(0, y, TILE, 2);
  for (let row = 0; row < 24; row++) {
    for (let x = (row % 2) * 32; x < TILE; x += 64) c.fillRect(x, row * 32, 2, 32);
  }
  for (let row = 0; row < 3; row++) {
    const top = row * CELL;
    for (let bay = 0; bay < FACADE.bays; bay++) {
      const [x, y, w, h] = [bay * CELL + 78, top + 38, 100, 192];
      // Marco de piedra, clave y cornisa sobre la ventana.
      c.fillStyle = '#fbf7ec';
      c.fillRect(x - 16, y - 14, w + 32, h + 14);
      c.fillStyle = 'rgba(96,80,58,.42)';
      c.fillRect(x + w + 14, y - 8, 5, h + 8);
      c.fillRect(x - 24, y - 16, w + 48, 6);
      c.fillStyle = '#f7f1e2';
      c.fillRect(x - 24, y - 28, w + 48, 13);
      pane(c, x, y, w, h, random);
      sash(c, x, y, w, h, '#ddd9cf', 2);
      if (row !== 1) railing(c, x - 8, y + h - 66, w + 16, 66);
    }
    c.fillStyle = 'rgba(96,80,58,.4)';
    c.fillRect(0, top + CELL - 14, TILE, 9);
    c.fillStyle = '#faf5e8';
    c.fillRect(0, top + CELL - 26, TILE, 13);
    // Un balcón corrido.
    if (row === 1) railing(c, 0, top + CELL - 92, TILE, 66);
  }
  // Planta baja: sillares marcados, escaparates y un portal.
  const base = 3 * CELL;
  for (let y = base; y < TILE; y += 43) {
    c.fillStyle = 'rgba(92,78,58,.42)';
    c.fillRect(0, y, TILE, 5);
  }
  for (let bay = 0; bay < FACADE.bays; bay++) {
    const door = bay === 2;
    const [x, y, w, h] = [bay * CELL + (door ? 72 : 40), base + 44, door ? 112 : 176, 212];
    c.fillStyle = door ? '#33453d' : ['#2d3339', '#4b2f2b', '#000', '#2c3a48'][bay]!;
    c.beginPath();
    if (door) c.roundRect(x, y, w, h, [56, 56, 0, 0]);
    else c.rect(x, y, w, h);
    c.fill();
    if (door) {
      c.fillStyle = 'rgba(0,0,0,.35)';
      c.fillRect(x + w / 2 - 2, y + 30, 4, h);
      c.strokeStyle = 'rgba(0,0,0,.3)';
      c.lineWidth = 4;
      for (const side of [12, 62]) for (const at of [70, 142]) c.strokeRect(x + side, y + at, 38, 58);
    } else {
      pane(c, x + 12, y + 40, w - 24, h - 74, random);
      c.fillStyle = 'rgba(240,232,214,.5)';
      c.fillRect(x + 34, y + 14, w - 68, 10);
    }
  }
}

/** Muro enlucido con ventanas sencillas. El color lo pone cada edificio. */
function plainFacade(c: CanvasRenderingContext2D): void {
  const random = randomFrom(19);
  c.fillStyle = '#f0eeea';
  c.fillRect(0, 0, TILE, TILE);
  weather(c, TILE, TILE, 9, 0.075);
  for (let row = 0; row < FACADE.rows; row++) {
    for (let bay = 0; bay < FACADE.bays; bay++) {
      const ground = row === FACADE.rows - 1;
      const door = ground && bay === 1;
      const [w, h] = door ? [92, 190] : [104, 124];
      const [x, y] = [bay * CELL + (CELL - w) / 2, row * CELL + (door ? CELL - h : 58)];
      c.fillStyle = 'rgba(255,255,255,.75)';
      c.fillRect(x - 11, y - 11, w + 22, h + (door ? 11 : 20));
      if (door) {
        c.fillStyle = '#5a4b3d';
        c.fillRect(x, y, w, h);
        c.fillStyle = 'rgba(0,0,0,.28)';
        c.fillRect(x + 12, y + 18, w - 24, 66);
        c.fillRect(x + 12, y + 100, w - 24, 74);
        c.fillRect(x, y, w, 9);
        continue;
      }
      pane(c, x, y, w, h, random);
      sash(c, x, y, w, h, '#e9e7e2', 0);
      // Persiana a medio bajar.
      if (random() < 0.3) {
        const down = h * (0.2 + random() * 0.5);
        c.fillStyle = '#cfcbc2';
        c.fillRect(x + 4, y + 4, w - 8, down);
        c.fillStyle = 'rgba(0,0,0,.14)';
        for (let at = y + 10; at < y + down; at += 8) c.fillRect(x + 4, at, w - 8, 2);
      }
      c.fillStyle = '#dcd8d0';
      c.fillRect(x - 15, y + h + 2, w + 30, 9);
      c.fillStyle = 'rgba(50,42,32,.36)';
      c.fillRect(x - 13, y + h + 11, w + 28, 8);
      // Los chorretones que deja la lluvia bajo el alféizar.
      c.fillStyle = 'rgba(70,58,44,.07)';
      c.fillRect(x - 6, y + h + 19, 12, 40);
      c.fillRect(x + w - 8, y + h + 19, 10, 30);
    }
  }
}

/** Bandas de cristal y hormigón, para los edificios altos. */
function glassFacade(c: CanvasRenderingContext2D): void {
  const random = randomFrom(43);
  c.fillStyle = '#d9d8d4';
  c.fillRect(0, 0, TILE, TILE);
  weather(c, TILE, TILE, 3, 0.05);
  for (let row = 0; row < FACADE.rows; row++) {
    const y = row * CELL + 52;
    for (let bay = 0; bay < FACADE.bays * 2; bay++) pane(c, (bay * CELL) / 2 + 6, y, CELL / 2 - 12, 156, random);
    c.fillStyle = '#8d9194';
    for (let bay = 0; bay < FACADE.bays * 2; bay++) c.fillRect((bay * CELL) / 2 - 6, y, 12, 156);
    c.fillStyle = 'rgba(30,30,34,.35)';
    c.fillRect(0, y + 156, TILE, 7);
  }
}

/** Cinc de una mansarda: juntas alzadas y una buhardilla por vano. */
function mansard(c: CanvasRenderingContext2D, size: number): void {
  const random = randomFrom(12);
  c.fillStyle = '#dfe3e6';
  c.fillRect(0, 0, size, size);
  weather(c, size, size, 8, 0.09);
  const seam = size / 16;
  for (let x = 0; x < size; x += seam) {
    c.fillStyle = 'rgba(48,56,64,.42)';
    c.fillRect(x, 0, 3, size);
    c.fillStyle = 'rgba(255,255,255,.4)';
    c.fillRect(x + 3, 0, 2, size);
  }
  const cell = size / 2;
  for (let bay = 0; bay < 2; bay++) {
    const [x, y, w, h] = [bay * cell + cell * 0.31, size * 0.2, cell * 0.38, size * 0.68];
    c.fillStyle = 'rgba(28,34,40,.4)';
    c.fillRect(x + w, y + 8, 20, h);
    c.fillStyle = '#f2ede1';
    c.fillRect(x - 13, y - 9, w + 26, h + 9);
    c.beginPath();
    c.ellipse(x + w / 2, y - 7, w / 2 + 17, size * 0.09, 0, Math.PI, 0);
    c.fillStyle = '#b9c0c5';
    c.fill();
    pane(c, x, y, w, h, random);
    sash(c, x, y, w, h, '#e4e1d8', 1);
  }
}

/** Juntas en las dos direcciones, casi blancas: valen para tejas, chapa o losas, según el color. */
function roofing(c: CanvasRenderingContext2D, size: number): void {
  c.fillStyle = '#eeeeee';
  c.fillRect(0, 0, size, size);
  weather(c, size, size, 27, 0.12);
  for (let at = 0; at < size; at += size / 8) {
    c.fillStyle = 'rgba(30,30,30,.3)';
    c.fillRect(at, 0, 3, size);
    c.fillStyle = 'rgba(30,30,30,.13)';
    c.fillRect(0, at, size, 3);
  }
}

export function buildingTextures(anisotropy: number): Record<FacadeKind | 'mansard' | 'roof', Texture> {
  const draw = (size: number, paint: (c: CanvasRenderingContext2D, size: number) => void): Texture => {
    const { canvas, c } = sheet(size, size);
    paint(c, size);
    return finish(canvas, anisotropy);
  };
  return {
    stone: draw(TILE, stoneFacade), plain: draw(TILE, plainFacade), glass: draw(TILE, glassFacade),
    mansard: draw(512, mansard), roof: draw(256, roofing),
  };
}

/** Celosía de hierro: dos montantes y sus cruces, con huecos por los que se ve el cielo. */
export function latticeTexture(anisotropy: number): Texture {
  const size = 256;
  const { c } = sheet(size, size);
  c.strokeStyle = c.fillStyle = '#fff';
  c.fillRect(0, 0, 26, size);
  c.fillRect(size - 26, 0, 26, size);
  c.fillRect(0, 0, size, 20);
  c.lineWidth = 17;
  for (const [from, to] of [[0, size], [size, 0]] as const) {
    c.beginPath();
    c.moveTo(from, 0);
    c.lineTo(to, size);
    c.stroke();
  }
  c.lineWidth = 7;
  for (const [ax, ay, bx, by] of [[128, 0, 0, 128], [128, 0, 256, 128], [0, 128, 128, 256], [256, 128, 128, 256]] as const) {
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(bx, by);
    c.stroke();
  }
  return opaqueEdges(c, size, size, anisotropy);
}

/** Da color a lo transparente, para que los bordes no salgan negros al reducir la imagen. */
function opaqueEdges(c: CanvasRenderingContext2D, width: number, height: number, anisotropy: number): Texture {
  const { data } = c.getImageData(0, 0, width, height);
  const mean = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 200) continue;
    count++;
    for (let k = 0; k < 3; k++) mean[k]! += data[i + k]!;
  }
  const flipped = new Uint8Array(data.length);
  for (let row = 0; row < height; row++) flipped.set(data.subarray(row * width * 4, (row + 1) * width * 4), (height - 1 - row) * width * 4);
  for (let i = 0; i < flipped.length; i += 4) {
    if (flipped[i + 3]! > 24) continue;
    for (let k = 0; k < 3; k++) flipped[i + k] = mean[k]! / (count || 1);
  }
  const texture = new DataTexture(flipped, width, height);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.generateMipmaps = true;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

/** Cuadros de la textura de los árboles, de izquierda a derecha. */
export const FOLIAGE = { frames: 4, leaves: 0, cluster: 1, tree: 2, conifer: 3 } as const;

/** Hojas opacas, un ramillete, y un árbol y una conífera enteros para los que están lejos. */
export function foliageTexture(anisotropy: number): Texture {
  const size = 256;
  const { c } = sheet(size * FOLIAGE.frames, size);
  const random = randomFrom(5);
  const leaf = (x: number, y: number, r: number, light: number): void => {
    const v = Math.round(255 * Math.min(1, light));
    c.fillStyle = `rgb(${v},${v},${Math.round(v * 0.84)})`;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.52, random() * 7, 0, 7);
    c.fill();
  };
  const inside = (frame: number, paint: () => void): void => {
    c.save();
    c.beginPath();
    c.rect(frame * size, 0, size, size);
    c.clip();
    c.translate(frame * size, 0);
    paint();
    c.restore();
  };
  inside(FOLIAGE.leaves, () => {
    c.fillStyle = '#77776a';
    c.fillRect(0, 0, size, size);
    for (let i = 0; i < 5200; i++) leaf(random() * size, random() * size, 2.5 + random() * 3, 0.5 + 0.42 * random());
  });
  inside(FOLIAGE.cluster, () => {
    for (let i = 0; i < 380; i++) {
      const [a, r] = [random() * 7, Math.sqrt(random())];
      const edge = 0.78 + 0.22 * Math.sin(a * 5 + 1);
      leaf(128 + Math.cos(a) * r * 108 * edge, 128 + Math.sin(a) * r * 108 * edge, 5.5 + random() * 5, 0.5 + 0.5 * random());
    }
  });
  const trunk = (from: number): void => {
    c.fillStyle = '#6d6257';
    c.beginPath();
    c.moveTo(122, from);
    c.lineTo(134, from);
    c.lineTo(136, size);
    c.lineTo(120, size);
    c.fill();
  };
  inside(FOLIAGE.tree, () => {
    trunk(150);
    // Copas de varios bultos; más claro por arriba.
    const lobes = [[128, 92, 78], [80, 120, 52], [178, 116, 54], [104, 62, 46], [156, 66, 48], [128, 140, 56]] as const;
    for (let i = 0; i < 1700; i++) {
      const [x, y, r] = lobes[i % lobes.length]!;
      const [a, away] = [random() * 7, Math.sqrt(random()) * r];
      const [px, py] = [x + Math.cos(a) * away, y + Math.sin(a) * away];
      leaf(px, py, 5 + random() * 5, 0.94 - 0.0022 * py + 0.24 * (random() - 0.5) - 0.12 * (1 - away / r));
    }
  });
  inside(FOLIAGE.conifer, () => {
    trunk(200);
    for (let i = 0; i < 1500; i++) {
      const t = Math.sqrt(random());
      const tier = 0.72 + 0.28 * ((t * 8) % 1);
      leaf(128 + (random() * 2 - 1) * 74 * t * tier, 8 + t * 224, 4 + random() * 5, 0.5 + 0.4 * random());
    }
  });
  return opaqueEdges(c, size * FOLIAGE.frames, size, anisotropy);
}
