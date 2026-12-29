import { LoadingManager, RepeatWrapping, type Texture, type WebGLRenderer } from 'three';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import transcoderScript from 'three/examples/jsm/libs/basis/basis_transcoder.js?url';
import transcoderBinary from 'three/examples/jsm/libs/basis/basis_transcoder.wasm?url';

export interface TextureLoading {
  /** Carga una textura KTX2 y la deja lista en la gráfica. Con `repeat`, continúa por el lado contrario. */
  load: (url: string, options?: { repeat?: boolean; anisotropy?: number }) => Promise<Texture>;
}

/** Texturas comprimidas: se descomprimen en segundo plano al formato que admita cada gráfica. */
export function createTextureLoading(renderer: WebGLRenderer): TextureLoading {
  // KTX2Loader pide el descompresor por su nombre; aquí se le da la dirección que le pone Vite.
  const manager = new LoadingManager().setURLModifier((url) => {
    if (url.endsWith('basis_transcoder.js')) return transcoderScript;
    return url.endsWith('basis_transcoder.wasm') ? transcoderBinary : url;
  });
  const loader = new KTX2Loader(manager).detectSupport(renderer);
  return {
    load: async (url, { repeat = false, anisotropy = 1 } = {}) => {
      const texture = await loader.loadAsync(url);
      if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.anisotropy = Math.min(anisotropy, renderer.capabilities.getMaxAnisotropy());
      renderer.initTexture(texture);
      return texture;
    },
  };
}
