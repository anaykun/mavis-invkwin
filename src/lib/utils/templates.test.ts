import { describe, expect, it } from 'vitest';
import {
	getPaperSizesFor,
	getTemplatesForType,
	sanitizePaperSizeFor,
	sanitizeStatusForType,
	sanitizeTemplateForType
} from './templates';

describe('templates & status sanitization', () => {
	it('menyediakan masing-masing 10 template unik untuk Invoice, Kwitansi, dan Struk', () => {
		const inv = getTemplatesForType('invoice');
		const kwt = getTemplatesForType('kwitansi');
		const str = getTemplatesForType('struk');

		expect(inv).toHaveLength(10);
		expect(kwt).toHaveLength(10);
		expect(str).toHaveLength(10);

		expect(new Set(inv.map((t) => t.id)).size).toBe(10);
		expect(new Set(kwt.map((t) => t.id)).size).toBe(10);
		expect(new Set(str.map((t) => t.id)).size).toBe(10);
	});

	it('memastikan Kwitansi tidak pernah memiliki status UNPAID atau OVERDUE', () => {
		expect(sanitizeStatusForType('kwitansi', 'unpaid')).toBe('paid');
		expect(sanitizeStatusForType('kwitansi', 'overdue')).toBe('paid');
		expect(sanitizeStatusForType('kwitansi', 'dp')).toBe('dp');
		expect(sanitizeStatusForType('kwitansi', 'none')).toBe('none');
	});

	it('memastikan Struk hanya menerima status none atau paid', () => {
		expect(sanitizeStatusForType('struk', 'unpaid')).toBe('none');
		expect(sanitizeStatusForType('struk', 'overdue')).toBe('none');
		expect(sanitizeStatusForType('struk', 'paid')).toBe('paid');
	});

	it('melakukan fallback template ke default tipe dokumen jika ID tidak cocok', () => {
		expect(sanitizeTemplateForType('kwitansi', 'inv-classic')).toBe('kwt-classic');
		expect(sanitizeTemplateForType('struk', 'kwt-bank')).toBe('str-classic');
		expect(sanitizeTemplateForType('invoice', 'inv-cards')).toBe('inv-cards');
	});

	it('memfilter ukuran kertas sesuai tipe dokumen dan template', () => {
		const strukSizes = getPaperSizesFor('struk', 'str-classic').map((p) => p.id);
		expect(strukSizes).toEqual(['80mm', '76mm', '58mm']);

		const kwtCompactSizes = getPaperSizesFor('kwitansi', 'kwt-compact').map((p) => p.id);
		expect(kwtCompactSizes[0]).toBe('Half-A4');
		expect(kwtCompactSizes).toContain('A5');

		expect(sanitizePaperSizeFor('struk', 'str-classic', 'A4')).toBe('80mm');
		expect(sanitizePaperSizeFor('invoice', 'inv-classic', '58mm')).toBe('A4');
	});
});
