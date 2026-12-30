import { expect, it } from 'vitest';
import { planets, position, track, velocity } from './model';

it('sitúa el baricentro Tierra-Luna en la eclíptica de J2000, en UA', () => {
  const [x,y,z] = position('earth',0);
  expect(x).toBeCloseTo(-.17717, 4);
  expect(y).toBeCloseTo(.96721, 4);
  expect(z).toBeCloseTo(0, 5);
});

it('mantiene las ocho órbitas en orden y separa los dos marcos de referencia', () => {
  expect(planets).toHaveLength(8);
  for (const date of [0, 9800, 18000]) {
    let last = 0;
    for (const id of planets) {
      const current = position(id,date);
      expect(Math.hypot(...current)).toBeGreaterThan(last);
      last = Math.hypot(...current);
      expect(track(id,date,0,true,false)).toEqual(current);
      const old = track(id,date,120,false,false);
      expect(old).toEqual(position(id,date-120));
      track(id,date,120,true,false).forEach((value,i)=>{
        expect(value-old[i]!).toBeCloseTo(-120*velocity[i]!,8);
      });
    }
  }
});

it('recorre unas 52 UA al año en el marco galáctico y explicita la compresión visual', () => {
  const distance = (visual:boolean) => Math.hypot(...track('sun',0,365.25,true,visual));
  expect(distance(false)).toBeCloseTo(51.9,1);
  expect(distance(true)*40).toBeCloseTo(distance(false));
  expect(Math.hypot(...track('sun',0,365.25,false,false))).toBe(0);
});
