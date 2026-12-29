// Comprime una imagen en KTX2 (ETC1S). A diferencia de WebP o JPEG, también ocupa poco en la gráfica.
import { encodeToKTX2 } from 'ktx2-encoder';
import sharp from 'sharp';

const decode = async (png) => {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data: new Uint8Array(data), width: info.width, height: info.height };
};

/** `png`: la imagen en un Buffer. `kind`: 'colour', 'grey' (sus valores se leen tal cual) o 'normal' (relieve). */
export async function compress(png, kind, quality) {
  return encodeToKTX2(new Uint8Array(png), {
    imageDecoder: decode,
    isUASTC: false,
    qualityLevel: quality,
    compressionLevel: 3,
    generateMipmap: true,
    isNormalMap: kind === 'normal',
    isPerceptual: kind === 'colour',
    isSetKTX2SRGBTransferFunc: kind === 'colour',
    isYFlip: true,
  });
}
