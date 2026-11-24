import { expect, test } from 'bun:test';
import { shuffle } from './shuffle.ts';

test('shuffle tidak mengubah array asli', () => {
	const input = [1, 2, 3, 4];
	const out = shuffle(input);
	expect(input).toEqual([1, 2, 3, 4]);
	expect(out.slice().sort()).toEqual([1, 2, 3, 4]);
});

test('shuffle menghasilkan permutasi yang berbeda-beda', () => {
	const seen = new Set<string>();
	for (let i = 0; i < 200; i++) seen.add(shuffle([1, 2, 3, 4, 5]).join(''));
	expect(seen.size).toBeGreaterThan(10);
});
