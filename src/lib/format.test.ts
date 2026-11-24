import { describe, expect, test } from 'bun:test';
import { fmtTime, licLabel, stripHtml } from './format.ts';

describe('fmtTime', () => {
	test('format detik menjadi m:ss', () => {
		expect(fmtTime(0)).toBe('0:00');
		expect(fmtTime(65)).toBe('1:05');
		expect(fmtTime(600)).toBe('10:00');
	});

	test('nol untuk nilai invalid', () => {
		expect(fmtTime(-1)).toBe('0:00');
		expect(fmtTime(NaN)).toBe('0:00');
		expect(fmtTime(Infinity)).toBe('0:00');
	});
});

describe('licLabel', () => {
	test('URL lisensi Creative Commons', () => {
		expect(licLabel('https://creativecommons.org/licenses/by-nc-sa/4.0/')).toBe('CC BY-NC-SA 4.0');
		expect(licLabel('http://creativecommons.org/publicdomain/zero/1.0/')).toBe('CC0');
	});

	test('kode lisensi singkat dan kosong', () => {
		expect(licLabel('cc-by')).toBe('CC BY');
		expect(licLabel(null)).toBeNull();
	});
});

describe('stripHtml', () => {
	test('buang tag dan dekode entitas umum', () => {
		expect(stripHtml('<p>Elang <b>Jawa</b> &amp; leukopsis</p>')).toBe('Elang Jawa & leukopsis');
	});
});
