// Prepara el relieve y las fotos de Ío, Europa, Ganímedes, Calisto, Encélado y Titán con lo que baja
// scripts/download-outer-moons.mjs. Uso: node scripts/prepare-outer-moons-surface.mjs [luna...]
//
// - Europa: relieve medido del USGS (un punto cada 62 m). Encélado: medido cada 200 m, completado con una foto.
// - Ganímedes y Calisto: calculado aquí con las sombras de una foto (ver scripts/photo-relief.mjs).
// - Ío: la foto es real; el relieve, inventado. Titán: todo inventado.
// En todas se inventa lo menor que unos 40 m, y lo que queda fuera de los datos.
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { clamp, frame, hills, margins, mix, onGround, prepareMoon, RADIAN, ridges, small, smooth, sunAt, wave, within } from './moon-surface.mjs';
import { createGrid, noise } from './place-files.mjs';
import { reliefFromPhoto } from './photo-relief.mjs';
import { createCamera, direction, readCassini, readGalileo } from './spacecraft-photo.mjs';

async function readMap(file) {
  const { data, info } = await sharp(file, { limitInputPixels: false }).raw({ depth: 'float' }).toBuffer({ resolveWithObject: true });
  const all = new Float32Array(data.buffer, data.byteOffset, data.length / 4);
  return createGrid(Float32Array.from({ length: info.width * info.height }, (_, i) => (all[i * info.channels] > -1e6 ? all[i * info.channels] : NaN)), info.width);
}

const MOONS = {
  io: {
    folder: 'io-plain',
    prepare: async (source) => {
      const shot = await readGalileo(source, 'C0539931900R');
      const centre = frame(shot.target, shot.radius)(1440, 60);
      const ground = onGround(shot, frame(centre, shot.radius));
      const plain = (x, z) => 0.42 + 0.35 * wave(x, z, 420, 41) + 0.3 * wave(x, z, 130, 42);
      const tone = (x, z) => {
        const share = ground.shareAt(x, z);
        return (share > 0 ? share * clamp((ground.toneAt(x, z) - 40) / 160) : 0) + (1 - share) * plain(x, z);
      };
      const height = (x, z) => {
        // Capas con bordes irregulares, de unos metros.
        const broad = hills(x, z, 34, 520, 43) + hills(x, z, 9, 110, 47);
        const layer = 7 + 5 * noise(x / 400, z / 400, 45);
        const part = broad / layer;
        const stepped = (Math.floor(part) + smooth((part - Math.floor(part) - 0.62) / 0.38)) * layer;
        return mix(broad, stepped, 0.75) + small(x, z, 0.8);
      };
      return { shot, centre, height, far: height, tone, stones: [0.35, 0.97] };
    },
  },
  europa: {
    folder: 'yelland',
    prepare: async (source) => {
      const [relief, sharpest, wide] = await Promise.all(
        ['Yelland_Ridges', '12ESWEDGE_01_GalileoSSI_Equi', '12ESWEDGE_02_GalileoSSI_Equi'].map((name) => readMap(`${source}${name}.tif`)));
      const radius = 1560800;
      const metres = radius * RADIAN;
      const centre = { latitude: -456832 / metres, longitude: 180 - 464156 / metres };
      const geographic = frame(centre, radius);
      const on = (map, west, north, size) => (x, z) => {
        const { latitude, longitude } = geographic(x, z);
        return [((longitude - 180) * metres - west) / size - 0.5, (north - latitude * metres) / size - 0.5];
      };
      const [toRelief, toSharp, toWide] = [
        on(relief, -467411.6506, -454409.9999, 61.814749), on(sharpest, -518724, -453120, 12), on(wide, -494425, -350125, 25)];
      const middle = relief.cubic(...toRelief(0, 0));
      const reliefEdge = margins(relief);
      const outside = (x, z) => middle + ridges(x, z, 90, 900, 51) + hills(x, z, 60, 2600, 53);
      const measured = (x, z) => {
        const at = toRelief(x, z);
        const inside = reliefEdge.linear(...at);
        const share = inside > 4 ? smooth((inside - 4) / 8) : 0;
        return (share > 0 ? share * relief.cubic(...at) : 0) + (share < 1 ? (1 - share) * outside(x, z) : 0);
      };
      const maps = [[sharpest, margins(sharpest), toSharp, 0.33, 1.02], [wide, margins(wide), toWide, 0.3, 0.9]];
      const tone = (x, z) => {
        let value = 0.55 + 0.25 * wave(x, z, 300, 54);
        for (const [map, edge, to, low, high] of [...maps].reverse()) {
          const at = to(x, z);
          const inside = edge.linear(...at);
          const share = inside > 1 ? smooth((inside - 1) / 8) : 0;
          if (share > 0) value = mix(value, clamp((map.linear(...at) - low) / (high - low)), share);
        }
        return value;
      };
      return { centre, height: (x, z) => measured(x, z) + small(x, z, 1.4), far: measured, tone, stones: [0.4, 0.98] };
    },
  },
  ganymede: {
    folder: 'harpagia',
    planet: 'jupiter',
    prepare: async (source) => {
      const shot = await readGalileo(source, 'C0552443500R');
      const centre = frame(shot.target, shot.radius)(1450, 1900);
      const ground = onGround(shot, frame(centre, shot.radius));
      const outside = (x, z) => ridges(x, z, 160, 2300, 61) + hills(x, z, 120, 5200, 63);
      const inner = reliefFromPhoto({
        toneAt: (x, z) => (ground.shareAt(x, z) > 0.2 ? ground.toneAt(x, z) : NaN),
        sun: sunAt(centre, shot.subsolar), points: 601, spacing: 10, reach: 1300,
      });
      const relief = within(inner, 3000, outside);
      const tone = (x, z) => {
        const share = ground.shareAt(x, z);
        return (share > 0 ? share * clamp((ground.toneAt(x, z) - 3) / 85) ** 0.85 : 0) + (1 - share) * (0.4 + 0.25 * wave(x, z, 500, 64));
      };
      return { shot, centre, height: (x, z) => relief(x, z) + small(x, z, 1.2), far: relief, tone, stones: [0.4, 0.98] };
    },
  },
  callisto: {
    folder: 'asgard',
    prepare: async (source) => {
      const shot = await readGalileo(source, 'C0605145365R');
      const centre = frame(shot.target, shot.radius)(922, -3627);
      const ground = onGround(shot, frame(centre, shot.radius), 6);
      /** Fuera de la foto, colinas sueltas como las suyas: una por celda, o ninguna. */
      const knob = (x, z) => {
        const size = 1100;
        const [i, j] = [Math.round(x / size), Math.round(z / size)];
        if (noise(i, j, 71) < 0.42) return 0;
        const away = Math.hypot(x - (i + 0.5 * (noise(i, j, 72) - 0.5)) * size, z - (j + 0.5 * (noise(i, j, 73) - 0.5)) * size);
        const wide = 130 + 150 * noise(i, j, 74);
        return Math.max(0, 1 - away / wide + 0.5 * wave(x, z, 90, 75) + 0.25 * wave(x, z, 33, 76)) * (away < wide * 1.4 ? 1 : 0);
      };
      const outside = (x, z) => 88 * smooth(knob(x, z)) + hills(x, z, 14, 900, 77);
      // Donde la foto acaba se añaden poco a poco; dentro solo hay lo que ella muestra.
      const beyond = (x, z) => 1 - smooth(ground.shareAt(x, z) * 3);
      const inner = reliefFromPhoto({
        toneAt: (x, z) => (ground.shareAt(x, z) > 0.3 ? ground.toneAt(x, z) : NaN),
        sun: sunAt(centre, shot.subsolar), points: 501, spacing: 6, reach: 900, steepest: 36,
      });
      const photographed = within(inner, 1500, () => 0, 300);
      const relief = (x, z) => photographed(x, z) + beyond(x, z) * smooth((Math.abs(z) - 480) / 500 + Math.max(0, Math.abs(x) - 1300) / 500) * outside(x, z);
      const tone = (x, z) => {
        const share = ground.shareAt(x, z);
        const made = 0.35 + 0.08 * wave(x, z, 200, 78) + 0.55 * smooth(knob(x, z) * 2) * smooth((Math.abs(z) - 480) / 500 + Math.max(0, Math.abs(x) - 1300) / 500);
        return (share > 0 ? share * clamp(ground.toneAt(x, z) / 255) ** 0.6 : 0) + (1 - share) * made;
      };
      return { shot, centre, height: (x, z) => relief(x, z) + small(x, z, 0.8), far: relief, tone, stones: [0.6, 0.99] };
    },
  },
  enceladus: {
    folder: 'south-valley',
    planet: 'saturn',
    prepare: async (source) => {
      const name = 'n1637463361';
      const radius = 247620;
      const map = await readMap(`${source}Enceladus_Cassini_DEM_global_200m_schenk2024.tif`);
      const values = {};
      const flatten = (part) => Object.entries(part).forEach(([key, value]) => (value && typeof value === 'object' ? flatten(value) : (values[key.replace('SURFACEGEOenceladus_', '')] = Number(value))));
      flatten(JSON.parse(await readFile(`${source}co-iss-${name}.json`, 'utf8')));
      // La etiqueta no dice hacia dónde apuntaba la cámara. Se halló con los límites de latitud, longitud y luz que
      // da OPUS, y se comprobó con el relieve medido: la foto y él coinciden (correlación 0,56) al moverla 1060 m.
      const target = { latitude: -52.566, longitude: 324.353 };
      const shot = {
        photo: await readCassini(source, `${name.toUpperCase()}_1_CALIB`), radius, target,
        subsolar: { latitude: values.subsolarplanetocentriclatitude1, longitude: values.subsolarIAUeastlongitude1 },
        pixelAt: createCamera({
          from: direction(values.subobserverplanetocentriclatitude1, values.subobserverIAUeastlongitude1).map((part) => part * values.centerdistance1 * 1000),
          target: direction(target.latitude, target.longitude).map((part) => part * radius),
          north: 75.248, middle: [511.5, 511.5], pixelAngle: 5.9907e-6,
        }),
      };
      const centre = frame(target, radius)(3960, 1680);
      const [onPhoto, onMap] = [frame(centre, radius), frame(frame(centre, radius)(-1056, -96), radius)];
      const ground = onGround(shot, onPhoto);
      const size = 256200 * RADIAN;
      const measured = (x, z) => {
        const { latitude, longitude } = onMap(x, z);
        return 1000 * map.cubic(((((longitude % 360) + 360) % 360 - 180) * size + 805000) / 200 - 0.5, (402600 - latitude * size) / 200 - 0.5);
      };
      const inner = reliefFromPhoto({
        toneAt: (x, z) => (ground.shareAt(x, z) > 0.2 ? ground.toneAt(x, z) : NaN),
        sun: sunAt(centre, shot.subsolar), points: 601, spacing: 9, reach: 260, measuredAt: measured,
      });
      const relief = within(inner, 2700, measured);
      const bright = [];
      for (let z = -2500; z < 2500; z += 40) for (let x = -2500; x < 2500; x += 40) if (ground.shareAt(x, z) === 1) bright.push(ground.toneAt(x, z));
      bright.sort((a, b) => a - b);
      const [low, high] = [0.005, 0.995].map((share) => bright[Math.floor(share * bright.length)]);
      const middle = clamp((bright[bright.length >> 1] - low) / (high - low));
      const tone = (x, z) => {
        const share = ground.shareAt(x, z);
        return (share > 0 ? share * clamp((ground.toneAt(x, z) - low) / (high - low)) : 0) + (1 - share) * (middle + 0.12 * wave(x, z, 400, 81));
      };
      return { shot, centre: onMap(0, 0), height: (x, z) => relief(x, z) + small(x, z, 1.1), far: relief, tone, stones: [0.4, 0.98] };
    },
  },
  titan: {
    folder: 'huygens',
    prepare: async () => {
      // Llanura oscura con algún cauce seco y, al norte, colinas más claras: lo que vio Huygens, sin copiar sus formas.
      const channel = (x, z) => {
        const middle = 60 + 90 * Math.sin(z / 150) + 40 * Math.sin(z / 61 + 1);
        return smooth(1 - Math.abs(x - middle) / (26 + 14 * noise(z / 80, 0, 91)));
      };
      const upland = (x, z) => smooth((-z - 420 + 260 * wave(x, z, 420, 92)) / 900);
      const height = (x, z) => hills(x, z, 7, 320, 93) + small(x, z, 0.45) - 2.6 * channel(x, z) + upland(x, z) * (95 + ridges(x, z, 90, 640, 95) + hills(x, z, 60, 900, 97));
      const tone = (x, z) => 0.36 + 0.24 * wave(x, z, 75, 98) + 0.14 * wave(x, z, 22, 99) - 0.13 * channel(x, z) + 0.3 * upland(x, z);
      return { centre: { latitude: -10.573, longitude: 167.665 }, height, far: height, tone, stoneMap: (x, z) => channel(x, z) + 0.7 * noise(x / 26, z / 26, 100), stones: [0.35, 0.97] };
    },
  },
};

await Promise.all((process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(MOONS)).map((id) => prepareMoon(id, MOONS[id])));
