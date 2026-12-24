import { describe, expect, it } from 'vitest';
import { generateDocumentId, isValidDocumentId } from './id-generator';

describe('id-generator', () => {
	it('menghasilkan format INV+RANDOMINT+YYYYMMDD+RANDOM+HH24MMSS+RANDOM untuk invoice', () => {
		const fixedDate = new Date(2026, 11, 24, 16, 5, 9); // 2026-12-24 16:05:09
		const id = generateDocumentId('invoice', fixedDate);

		expect(id.startsWith('INV')).toBe(true);
		expect(/^\d{2}$/.test(id.slice(3, 5))).toBe(true);
		expect(id.slice(5, 13)).toBe('20261224');
		expect(id.slice(17, 23)).toBe('160509');
		expect(isValidDocumentId(id, 'invoice')).toBe(true);
		expect(isValidDocumentId(id, 'kwitansi')).toBe(false);
	});

	it('menghasilkan format KWT dan STR dengan random int di awal', () => {
		const fixedDate = new Date(2026, 0, 5, 8, 30, 45);
		const kwt = generateDocumentId('kwitansi', fixedDate);
		const str = generateDocumentId('struk', fixedDate);

		expect(isValidDocumentId(kwt, 'kwitansi')).toBe(true);
		expect(isValidDocumentId(str, 'struk')).toBe(true);
		expect(kwt.slice(5, 13)).toBe('20260105');
		expect(kwt.slice(17, 23)).toBe('083045');
	});

	it('menghasilkan ID yang unik pada pemanggilan berulang', () => {
		const fixedDate = new Date(2026, 11, 24, 16, 5, 9);
		const ids = new Set(Array.from({ length: 50 }, () => generateDocumentId('invoice', fixedDate)));
		expect(ids.size).toBe(50);
	});
});
