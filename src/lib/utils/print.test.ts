import { describe, expect, it } from 'vitest';
import { buildPdfTitle, sanitizeFilenameSegment } from './print';

describe('print utils', () => {
	it('membersihkan segmen nama file dari karakter ilegal dan spasi', () => {
		expect(sanitizeFilenameSegment('PT Maju Bersama')).toBe('PT-Maju-Bersama');
		expect(sanitizeFilenameSegment('CV. Sejahtera / Abadi: 2026')).toBe('CV.-Sejahtera-Abadi-2026');
		expect(sanitizeFilenameSegment('   ', 'Fallback')).toBe('Fallback');
	});

	it('membentuk judul PDF rapi untuk Invoice dan Kwitansi', () => {
		expect(buildPdfTitle('INV-2026-001', 'PT Maju')).toBe('INV-2026-001_PT-Maju');
		expect(buildPdfTitle('KWT20261224ABCD165000WXYZ', 'PT Maju Jaya')).toBe(
			'KWT20261224ABCD165000WXYZ_PT-Maju-Jaya'
		);
	});
});
