import { expect, it } from 'vitest';
import { pageUrl } from './index';

it.each([
  ['es', 'earth', '/'],
  ['es', 'sun', '/sun/'],
  ['es', 'mercury', '/mercury/'],
  ['en', 'venus', '/en/venus/'],
  ['es', 'mars', '/mars/'],
  ['fr', 'moon', '/fr/moon/'],
  ['fr', 'earth', '/fr/'],
  ['en', 'mars', '/en/mars/'],
  ['fr', 'jupiter', '/fr/jupiter/'],
  ['es', 'io', '/io/'],
  ['fr', 'europa', '/fr/europa/'],
  ['es', 'saturn', '/saturn/'],
  ['en', 'titan', '/en/titan/'],
  ['en', 'uranus', '/en/uranus/'],
  ['es', 'phobos', '/phobos/'],
  ['fr', 'oberon', '/fr/oberon/'],
  ['fr', 'neptune', '/fr/neptune/'],
  ['fr', 'triton', '/fr/triton/'],
  ['en', 'pluto', '/en/pluto/'],
  ['es', 'charon', '/charon/'],
] as const)('%s + %s está en %s', (locale, body, url) => {
  expect(pageUrl(locale, body)).toBe(url);
});
