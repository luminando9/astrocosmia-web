import { RepeatWrapping, SRGBColorSpace, TextureLoader, type Texture } from 'three';
import type { PlanetLook } from './looks';

export interface PlanetTextures {
  surface: Texture;
  normal: Texture | null;
  roughness: Texture | null;
  clouds: Texture | null;
  rings: Texture | null;
}

/** `detailed` elige la superficie de 4096 píxeles en lugar de la de 2048. */
export async function loadTextures(
  images: PlanetLook['images'],
  detailed: boolean,
): Promise<PlanetTextures> {
  const loader = new TextureLoader();
  const load = async (url: string): Promise<Texture> => {
    const texture = await loader.loadAsync(url);
    texture.anisotropy = 4;
    return texture;
  };
  const [surface, normal, roughness, clouds, rings] = await Promise.all([
    load(detailed ? images.surfaceLarge : images.surfaceSmall),
    images.normal ? load(images.normal) : null,
    images.roughness ? load(images.roughness) : null,
    images.clouds ? load(images.clouds) : null,
    images.rings ? load(images.rings) : null,
  ]);
  surface.colorSpace = SRGBColorSpace;
  if (rings) {
    rings.colorSpace = SRGBColorSpace;
    // La tira solo varía a lo ancho: con anisotropía, los surcos finos producen moteado.
    rings.anisotropy = 1;
  }
  // Permite desplazar las nubes alrededor del planeta.
  if (clouds) clouds.wrapS = RepeatWrapping;
  return { surface, normal, roughness, clouds, rings };
}
