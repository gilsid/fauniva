import { expect, test } from 'bun:test';
import { getJson } from './http.ts';

test('request bersamaan ke URL sama hanya fetch sekali', async () => {
	const original = globalThis.fetch;
	let calls = 0;
	globalThis.fetch = (async () => {
		calls++;
		return new Response(JSON.stringify({ calls }));
	}) as unknown as typeof fetch;
	try {
		const url = 'https://example.test/dedup';
		const [a, b] = await Promise.all([getJson<{ calls: number }>(url), getJson<{ calls: number }>(url)]);
		expect(calls).toBe(1);
		expect(a).toEqual({ calls: 1 });
		expect(b).toEqual(a);
	} finally {
		globalThis.fetch = original;
	}
});

test('fetch gagal menghasilkan null, bukan melempar', async () => {
	const original = globalThis.fetch;
	globalThis.fetch = (async () => {
		throw new Error('offline');
	}) as unknown as typeof fetch;
	try {
		expect(await getJson('https://example.test/offline')).toBeNull();
	} finally {
		globalThis.fetch = original;
	}
});

test('kegagalan di-cache negatif 60 detik', async () => {
	const original = globalThis.fetch;
	let calls = 0;
	globalThis.fetch = (async () => {
		calls++;
		return new Response('nope', { status: 503 });
	}) as unknown as typeof fetch;
	try {
		const url = 'https://example.test/negative';
		expect(await getJson(url)).toBeNull();
		expect(await getJson(url)).toBeNull();
		expect(calls).toBe(1);
	} finally {
		globalThis.fetch = original;
	}
});
