import {
  ImageBitmapLoader,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  type WebGLRenderer,
} from 'three';
import type { PlanetLook } from './looks';

export interface PlanetTextures {
  surface: Texture;
  normal: Texture | null;
  roughness: Texture | null;
  clouds: Texture | null;
  rings: Texture | null;
}

/** `detailed` elige la superficie grande en lugar de la de 2048 píxeles. */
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

/**
 * Carga la superficie grande y la deja lista en la gráfica. El navegador la descomprime en segundo
 * plano: con 8192 píxeles, `TextureLoader` congelaría la página.
 */
export async function loadLargeSurface(url: string, renderer: WebGLRenderer): Promise<Texture> {
  const loader = new ImageBitmapLoader();
  loader.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const texture = new Texture(await loader.loadAsync(url));
  texture.flipY = false; // ya viene dada la vuelta
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texture.needsUpdate = true;
  renderer.initTexture(texture);
  return texture;
}
