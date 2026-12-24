import { describe, expect, it } from 'vitest';
import { calculateDocumentTotals, calculateLineTotal, formatIDR } from './currency';

describe('currency', () => {
	it('menghitung total per baris item dengan aman', () => {
		expect(calculateLineTotal(2, 150_000)).toBe(300_000);
		expect(calculateLineTotal(1.5, 100_000)).toBe(150_000);
		expect(calculateLineTotal(-3, 100_000)).toBe(0);
	});

	it('menghitung diskon persen vs nominal secara akurat', () => {
		const items = [
			{ qty: 2, unitPrice: 500_000 },
			{ qty: 1, unitPrice: 250_000 }
		]; // subtotal = 1.250.000

		const percentResult = calculateDocumentTotals({
			items,
			discountType: 'percent',
			discountValue: 10,
			taxEnabled: false,
			taxRate: 11,
			dpAmount: 0
		});
		expect(percentResult.subtotal).toBe(1_250_000);
		expect(percentResult.discountAmount).toBe(125_000);
		expect(percentResult.taxableBase).toBe(1_125_000);
		expect(percentResult.grandTotal).toBe(1_125_000);

		const nominalResult = calculateDocumentTotals({
			items,
			discountType: 'nominal',
			discountValue: 150_000,
			taxEnabled: false,
			taxRate: 11,
			dpAmount: 0
		});
		expect(nominalResult.discountAmount).toBe(150_000);
		expect(nominalResult.grandTotal).toBe(1_100_000);
	});

	it('membatasi diskon agar tidak melebihi 100% atau subtotal', () => {
		const items = [{ qty: 1, unitPrice: 500_000 }];

		const overPercent = calculateDocumentTotals({
			items,
			discountType: 'percent',
			discountValue: 150,
			taxEnabled: true,
			taxRate: 11,
			dpAmount: 0
		});
		expect(overPercent.discountAmount).toBe(500_000);
		expect(overPercent.taxableBase).toBe(0);
		expect(overPercent.taxAmount).toBe(0);
		expect(overPercent.grandTotal).toBe(0);

		const overNominal = calculateDocumentTotals({
			items,
			discountType: 'nominal',
			discountValue: 999_000,
			taxEnabled: false,
			taxRate: 11,
			dpAmount: 0
		});
		expect(overNominal.discountAmount).toBe(500_000);
		expect(overNominal.grandTotal).toBe(0);
	});

	it('menghitung pajak opsional (PPN) dari DPP setelah diskon', () => {
		const items = [{ qty: 1, unitPrice: 1_000_000 }];

		const withTax = calculateDocumentTotals({
			items,
			discountType: 'percent',
			discountValue: 10, // diskon 100.000 -> DPP 900.000
			taxEnabled: true,
			taxRate: 11, // 11% dari 900.000 = 99.000
			dpAmount: 0
		});
		expect(withTax.taxableBase).toBe(900_000);
		expect(withTax.taxAmount).toBe(99_000);
		expect(withTax.grandTotal).toBe(999_000);
		expect(withTax.amountDue).toBe(999_000);

		const withoutTax = calculateDocumentTotals({
			items,
			discountType: 'percent',
			discountValue: 10,
			taxEnabled: false,
			taxRate: 11,
			dpAmount: 0
		});
		expect(withoutTax.taxAmount).toBe(0);
		expect(withoutTax.grandTotal).toBe(900_000);
	});

	it('menghitung pengurang DP dan sisa tagihan (amountDue)', () => {
		const items = [{ qty: 2, unitPrice: 1_000_000 }];

		const withDp = calculateDocumentTotals({
			items,
			discountType: 'nominal',
			discountValue: 0,
			taxEnabled: true,
			taxRate: 11, // grandTotal = 2.220.000
			dpAmount: 1_000_000
		});
		expect(withDp.grandTotal).toBe(2_220_000);
		expect(withDp.dpAmount).toBe(1_000_000);
		expect(withDp.amountDue).toBe(1_220_000);

		const overDp = calculateDocumentTotals({
			items,
			discountType: 'nominal',
			discountValue: 0,
			taxEnabled: false,
			taxRate: 11,
			dpAmount: 5_000_000
		});
		expect(overDp.dpAmount).toBe(2_000_000);
		expect(overDp.amountDue).toBe(0);
	});

	it('memformat Rupiah Indonesia dengan benar', () => {
		expect(formatIDR(0)).toBe('Rp 0');
		expect(formatIDR(1500)).toBe('Rp 1.500');
		expect(formatIDR(125_750_500)).toBe('Rp 125.750.500');
		expect(formatIDR(-25000)).toBe('-Rp 25.000');
	});
});
