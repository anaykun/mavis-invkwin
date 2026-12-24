import type { DocumentStatus, DocumentType, PaperSize } from '#lib/types/document';

export interface TemplateOption {
	id: string;
	label: string;
	description: string;
}

export const INVOICE_TEMPLATES: TemplateOption[] = [
	{ id: 'inv-classic', label: '1. Classic Executive', description: 'Header horizontal standar & footer 2 kolom' },
	{ id: 'inv-sidebar', label: '2. Sidebar Split', description: 'Panel vertikal kiri info usaha & pembayaran' },
	{ id: 'inv-banner', label: '3. Centered Banner', description: 'Banner atas rata tengah & footer 3 kolom' },
	{ id: 'inv-ledger', label: '4. Ledger Akuntansi', description: 'Bingkai penuh dengan garis sel vertikal' },
	{ id: 'inv-minimal', label: '5. Swiss Minimalist', description: 'Tipografi besar bersih tanpa kotak berat' },
	{ id: 'inv-stripe', label: '6. Left Accent Stripe', description: 'Garis aksen tebal di sisi kiri dokumen' },
	{ id: 'inv-duotone', label: '7. Header Duotone', description: 'Header 2 blok kontras & ringkasan kanan' },
	{ id: 'inv-compact', label: '8. Compact Zebra', description: 'Padat untuk banyak item dengan baris zebra' },
	{ id: 'inv-formal', label: '9. Kop Surat Resmi', description: 'Gaya kop surat Indonesia bergaris ganda' },
	{ id: 'inv-cards', label: '10. Modular Cards', description: 'Setiap blok dibungkus kartu membulat' }
];

export const KWITANSI_TEMPLATES: TemplateOption[] = [
	{ id: 'kwt-classic', label: '1. Kwitansi Klasik', description: 'Bingkai kotak formal & baris garis putus-putus' },
	{ id: 'kwt-sidebar', label: '2. Sidebar Warna', description: 'Panel kiri penuh warna tema & konten kanan' },
	{ id: 'kwt-bank', label: '3. Gaya Cek / Bank', description: 'Proporsi ala cek bank & kotak nominal kanan' },
	{ id: 'kwt-modern', label: '4. Modern Clean', description: 'Garis aksen atas tebal & tipografi lega' },
	{ id: 'kwt-voucher', label: '5. Voucher Kas', description: 'Format voucher akuntansi dengan kotak verifikasi' },
	{ id: 'kwt-banner', label: '6. Banner Resmi', description: 'Header banner penuh berwarna di bagian atas' },
	{ id: 'kwt-double', label: '7. Bingkai Ganda', description: 'Border ganda klasik ala tanda terima resmi' },
	{ id: 'kwt-minimal', label: '8. Minimalis Eksekutif', description: 'Tipografi bersih fokus pada Terbilang & Nominal' },
	{ id: 'kwt-compact', label: '9. Compact Half-Page', description: 'Tata letak ringkas hemat ruang untuk A5' },
	{ id: 'kwt-cards', label: '10. Modular Cards', description: 'Kartu terpisah untuk Penerima, Terbilang & Nominal' }
];

export const STRUK_TEMPLATES: TemplateOption[] = [
	{ id: 'str-classic', label: '1. Kasir Klasik', description: 'Monospace klasik dengan garis putus-putus' },
	{ id: 'str-modern', label: '2. Modern POS', description: 'Sans-serif bersih dengan total blok gelap' },
	{ id: 'str-cafe', label: '3. Cafe / Resto', description: 'Header besar & nomor struk menonjol' },
	{ id: 'str-retail', label: '4. Minimarket Retail', description: 'Format kolom sejajar padat untuk banyak item' },
	{ id: 'str-bold', label: '5. Bold Header', description: 'Nama toko dalam blok hitam penuh di atas' },
	{ id: 'str-clean', label: '6. Clean Minimal', description: 'Pemisah garis halus tanpa garis putus berlebih' },
	{ id: 'str-boxed', label: '7. Kotak Terstruktur', description: 'Total & metode bayar dibingkai kotak tipis' },
	{ id: 'str-service', label: '8. Jasa / Laundry', description: 'Menampilkan detail layanan & catatan menonjol' },
	{ id: 'str-resi', label: '9. Resi / Kurir', description: 'Format resi ringkas dengan ID besar di atas' },
	{ id: 'str-eco', label: '10. Eco Hemat Kertas', description: 'Font ekstra rapat & margin minimal' }
];

export function getTemplatesForType(type: DocumentType): TemplateOption[] {
	if (type === 'kwitansi') return KWITANSI_TEMPLATES;
	if (type === 'struk') return STRUK_TEMPLATES;
	return INVOICE_TEMPLATES;
}

export function getDefaultTemplateForType(type: DocumentType): string {
	return getTemplatesForType(type)[0].id;
}

export function sanitizeTemplateForType(type: DocumentType, templateId: string): string {
	const list = getTemplatesForType(type);
	return list.some((t) => t.id === templateId) ? templateId : list[0].id;
}

export const STATUS_BY_TYPE: Record<DocumentType, DocumentStatus[]> = {
	invoice: ['none', 'unpaid', 'dp', 'paid', 'overdue', 'draft'],
	kwitansi: ['none', 'paid', 'dp', 'draft'],
	struk: ['none', 'paid']
};

export function sanitizeStatusForType(type: DocumentType, status: DocumentStatus): DocumentStatus {
	const allowed = STATUS_BY_TYPE[type];
	if (allowed.includes(status)) return status;
	if (type === 'kwitansi') return 'paid';
	if (type === 'struk') return 'none';
	return 'unpaid';
}

export interface PaperSizeMeta {
	id: PaperSize;
	label: string;
	widthPx: number;
	minHeightCss: string;
	pageCss: string;
	compact: boolean;
	thermal: boolean;
}

export const PAPER_SIZE_META: Record<PaperSize, PaperSizeMeta> = {
	A4: {
		id: 'A4',
		label: 'A4 (210 × 297 mm)',
		widthPx: 794,
		minHeightCss: '273mm',
		pageCss: '@page { size: A4 portrait; margin: 12mm; }',
		compact: false,
		thermal: false
	},
	Letter: {
		id: 'Letter',
		label: 'Letter (216 × 279 mm)',
		widthPx: 816,
		minHeightCss: '255mm',
		pageCss: '@page { size: letter portrait; margin: 12mm; }',
		compact: false,
		thermal: false
	},
	F4: {
		id: 'F4',
		label: 'F4 / Folio (215 × 330 mm)',
		widthPx: 812,
		minHeightCss: '306mm',
		pageCss: '@page { size: 215mm 330mm; margin: 12mm; }',
		compact: false,
		thermal: false
	},
	Legal: {
		id: 'Legal',
		label: 'Legal (216 × 356 mm)',
		widthPx: 816,
		minHeightCss: '332mm',
		pageCss: '@page { size: legal portrait; margin: 12mm; }',
		compact: false,
		thermal: false
	},
	B5: {
		id: 'B5',
		label: 'B5 (176 × 250 mm)',
		widthPx: 665,
		minHeightCss: '230mm',
		pageCss: '@page { size: B5 portrait; margin: 10mm; }',
		compact: true,
		thermal: false
	},
	A5: {
		id: 'A5',
		label: 'A5 (148 × 210 mm)',
		widthPx: 559,
		minHeightCss: '194mm',
		pageCss: '@page { size: A5 portrait; margin: 8mm; }',
		compact: true,
		thermal: false
	},
	'Half-A4': {
		id: 'Half-A4',
		label: 'Setengah A4 / Kwitansi (210 × 148 mm)',
		widthPx: 794,
		minHeightCss: '132mm',
		pageCss: '@page { size: 210mm 148mm; margin: 8mm; }',
		compact: true,
		thermal: false
	},
	'80mm': {
		id: '80mm',
		label: 'Thermal 80 mm',
		widthPx: 302,
		minHeightCss: 'auto',
		pageCss: '@page { size: 80mm auto; margin: 3mm; }',
		compact: true,
		thermal: true
	},
	'76mm': {
		id: '76mm',
		label: 'Thermal / Kasir 76 mm',
		widthPx: 287,
		minHeightCss: 'auto',
		pageCss: '@page { size: 76mm auto; margin: 3mm; }',
		compact: true,
		thermal: true
	},
	'58mm': {
		id: '58mm',
		label: 'Thermal 58 mm',
		widthPx: 219,
		minHeightCss: 'auto',
		pageCss: '@page { size: 58mm auto; margin: 2mm; }',
		compact: true,
		thermal: true
	}
};

export function getPaperSizesFor(type: DocumentType, templateId: string): PaperSizeMeta[] {
	if (type === 'struk') {
		return [PAPER_SIZE_META['80mm'], PAPER_SIZE_META['76mm'], PAPER_SIZE_META['58mm']];
	}
	if (type === 'kwitansi') {
		if (templateId === 'kwt-compact' || templateId === 'kwt-bank' || templateId === 'kwt-voucher') {
			return [
				PAPER_SIZE_META['Half-A4'],
				PAPER_SIZE_META.A5,
				PAPER_SIZE_META.A4,
				PAPER_SIZE_META.B5
			];
		}
		return [
			PAPER_SIZE_META.A4,
			PAPER_SIZE_META['Half-A4'],
			PAPER_SIZE_META.A5,
			PAPER_SIZE_META.B5,
			PAPER_SIZE_META.Letter,
			PAPER_SIZE_META.F4
		];
	}
	// Invoice
	if (templateId === 'inv-compact') {
		return [
			PAPER_SIZE_META.A4,
			PAPER_SIZE_META.A5,
			PAPER_SIZE_META.B5,
			PAPER_SIZE_META.Letter,
			PAPER_SIZE_META.F4,
			PAPER_SIZE_META.Legal
		];
	}
	return [
		PAPER_SIZE_META.A4,
		PAPER_SIZE_META.Letter,
		PAPER_SIZE_META.F4,
		PAPER_SIZE_META.Legal,
		PAPER_SIZE_META.B5,
		PAPER_SIZE_META.A5
	];
}

export function sanitizePaperSizeFor(
	type: DocumentType,
	templateId: string,
	paperSize: PaperSize
): PaperSize {
	const allowed = getPaperSizesFor(type, templateId);
	if (allowed.some((p) => p.id === paperSize)) {
		return paperSize;
	}
	return allowed[0].id;
}
