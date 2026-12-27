import { expect, it } from 'vitest';
import { byName } from '../src/core/search';

const list = ['Cart UOM', 'UOM Selector / 1', 'UOM selector', 'Košík', 'Button'].map(name => ({ name }));
const names = (typed: string) => byName(list, typed).map(x => x.name);

it('finds a name without looking at capitals, accents or word order', () => {
  expect(names('uom')).toEqual(['UOM selector', 'UOM Selector / 1', 'Cart UOM']);
  expect(names('selector uom')).toEqual(['UOM selector', 'UOM Selector / 1']);
  expect(names('kosik')).toEqual(['Košík']);
  expect(names('zzz')).toEqual([]);
});
