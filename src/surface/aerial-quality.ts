import { MeshBasicMaterial, SRGBColorSpace, LinearFilter, LinearMipmapLinearFilter } from 'three';
import type { Material, MeshStandardMaterial } from 'three';
import type { Tile } from '3d-tiles-renderer/core';

export const qualities = [
  { error: 12, moving: 28, bytes: 96, tiles: 300, ratio: 1, pixels: 1440, anisotropy: 2 },
  { error: 5, moving: 20, bytes: 192, tiles: 600, ratio: 1.5, pixels: 2560, anisotropy: 4 },
  { error: 2, moving: 12, bytes: 320, tiles: 1000, ratio: 2, pixels: 3840, anisotropy: 8 },
] as const;
export const signedLongitude = (value: number) => ((value + 180) % 360 + 360) % 360 - 180;

// A renderer traversal leaf can still have finer, unloaded children. Only actual terminal
// content establishes the end of the hierarchy. This says nothing about texture texel density.
export function finestVisible(tiles: Iterable<Tile>, progress: number) {
  const visible = [...tiles];
  return progress === 1 && visible.length > 0 && visible.every(tile =>
    tile.internal.hasRenderableContent && !tile.children?.length && !tile.internal.hasUnrenderableContent);
}

export function imageryMaterial(source: Material, anisotropy: number) {
  const original = source as MeshStandardMaterial;
  const map = original.map ?? null;
  if (map) {
    map.colorSpace = SRGBColorSpace;
    map.magFilter = LinearFilter;
    map.minFilter = map.generateMipmaps ? LinearMipmapLinearFilter : LinearFilter;
    map.anisotropy = anisotropy;
    map.needsUpdate = true;
  }
  return new MeshBasicMaterial({
    map, color: original.color?.clone() ?? 0xffffff,
    vertexColors: original.vertexColors, side: original.side,
    transparent: original.transparent, opacity: original.opacity,
    alphaTest: original.alphaTest, alphaMap: original.alphaMap ?? null, toneMapped: false,
  });
}
