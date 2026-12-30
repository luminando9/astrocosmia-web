import { expect, it } from 'vitest';
import { MeshStandardMaterial, Texture, SRGBColorSpace } from 'three';
import type { Tile } from '3d-tiles-renderer/core';
import { finestVisible, imageryMaterial, signedLongitude } from './aerial-quality';
it('normalizes western longitudes and the date line', () => {
  expect(signedLongitude(248.97775)).toBeCloseTo(-111.02225);
  expect(signedLongitude(-111.02225)).toBeCloseTo(-111.02225);
  expect(signedLongitude(180)).toBe(-180);
});
it('requires terminal renderable tiles and completed loading', () => {
  const tile = { internal: { hasRenderableContent: true, hasUnrenderableContent: false }, children: [] } as unknown as Tile;
  expect(finestVisible([], 1)).toBe(false);
  expect(finestVisible([tile], .5)).toBe(false);
  expect(finestVisible([tile], 1)).toBe(true);
  expect(finestVisible([{ ...tile, children: [tile] }], 1)).toBe(false);
});
it('preserves base color while removing lighting and tone mapping', () => {
  const texture = new Texture();
  const source = new MeshStandardMaterial({ color: '#808080', map: texture });
  const material = imageryMaterial(source, 4);
  expect(material.isMeshBasicMaterial).toBe(true);
  expect(material.color.equals(source.color)).toBe(true);
  expect(material.map).toBe(texture);
  expect(texture.colorSpace).toBe(SRGBColorSpace);
  expect(material.toneMapped).toBe(false);
});
