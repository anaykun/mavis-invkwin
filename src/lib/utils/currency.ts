import type { DiscountType, LineItem } from '../types/document';

export interface CalculationInput {
	items: Pick<LineItem, 'qty' | 'unitPrice'>[];
	discountType: DiscountType;
	discountValue: number;
	taxEnabled: boolean;
	taxRate: number;
	dpAmount: number;
}

export interface CalculationResult {
	subtotal: number;
	discountAmount: number;
	taxableBase: number;
	taxAmount: number;
	grandTotal: number;
	dpAmount: number;
	amountDue: number;
}

function clamp(value: number, min: number, max: number): number {
	if (!Number.isFinite(value)) return min;
	return Math.min(Math.max(value, min), max);
}

/**
 * Menghitung total per baris item (qty * unitPrice), dibulatkan ke IDR integer.
 */
export function calculateLineTotal(qty: number, unitPrice: number): number {
	const safeQty = Number.isFinite(qty) ? Math.max(0, qty) : 0;
	const safePrice = Number.isFinite(unitPrice) ? Math.max(0, unitPrice) : 0;
	return Math.round(safeQty * safePrice);
}

/**
 * Menghitung rincian keuangan Invoice secara deterministik:
 * Subtotal -> Diskon (persen/nominal) -> DPP -> Pajak opsional -> Grand Total -> Pengurang DP -> Sisa Tagihan.
 */
export function calculateDocumentTotals(input: CalculationInput): CalculationResult {
	const subtotal = input.items.reduce(
		(acc, item) => acc + calculateLineTotal(item.qty, item.unitPrice),
		0
	);

	let discountAmount = 0;
	if (input.discountType === 'percent') {
		const pct = clamp(input.discountValue, 0, 100);
		discountAmount = Math.round(subtotal * (pct / 100));
	} else {
		discountAmount = clamp(Math.round(input.discountValue || 0), 0, subtotal);
	}

	const taxableBase = Math.max(0, subtotal - discountAmount);

	const safeTaxRate = clamp(input.taxRate, 0, 100);
	const taxAmount = input.taxEnabled ? Math.round(taxableBase * (safeTaxRate / 100)) : 0;

	const grandTotal = taxableBase + taxAmount;
	const dpAmount = clamp(Math.round(input.dpAmount || 0), 0, grandTotal);
	const amountDue = Math.max(0, grandTotal - dpAmount);

	return {
		subtotal,
		discountAmount,
		taxableBase,
		taxAmount,
		grandTotal,
		dpAmount,
		amountDue
	};
}

/**
 * Format angka menjadi Rupiah Indonesia yang konsisten (mis. Rp 1.500.000).
 */
export function formatIDR(amount: number): string {
	const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
	const absFormatted = Math.abs(safe)
		.toString()
		.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
	return safe < 0 ? `-Rp ${absFormatted}` : `Rp ${absFormatted}`;
}
