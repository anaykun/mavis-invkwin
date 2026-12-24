import type {
	BusinessProfile,
	DocumentType,
	InvoiceKwitansiDoc,
	LineItem,
	PaperSize,
	TemplateId,
	ThemeColor
} from '#lib/types/document';
import { calculateDocumentTotals } from '#lib/utils/currency';
import { generateDocumentId } from '#lib/utils/id-generator';
import {
	getDefaultTemplateForType,
	sanitizePaperSizeFor,
	sanitizeStatusForType,
	sanitizeTemplateForType
} from '#lib/utils/templates';

const browser = typeof window !== 'undefined';

const STORAGE_ACTIVE_KEY = 'mavis_invkwin_active_v2';
const STORAGE_HISTORY_KEY = 'mavis_invkwin_history_v2';
const STORAGE_PROFILE_KEY = 'mavis_invkwin_profile_v2';
const STORAGE_THEME_KEY = 'mavis_invkwin_theme_v1';

function todayISO(offsetDays = 0): string {
	const d = new Date();
	d.setDate(d.getDate() + offsetDays);
	const yyyy = d.getFullYear();
	const mm = String(d.getMonth() + 1).padStart(2, '0');
	const dd = String(d.getDate()).padStart(2, '0');
	return `${yyyy}-${mm}-${dd}`;
}

function uid(): string {
	if (typeof crypto !== 'undefined' && crypto.randomUUID) {
		return crypto.randomUUID();
	}
	return `item_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createDefaultProfile(): BusinessProfile {
	return {
		sender: {
			name: 'PT Mavis Digital Nusantara',
			address: 'Jl. Sudirman Kav. 52-53, Jakarta Selatan 12190',
			phone: '+62 812-3456-7890',
			email: 'finance@mavisdigital.id',
			npwp: '01.234.567.8-901.000'
		},
		logoDataUrl: '',
		payment: {
			enableBank: true,
			bankName: 'Bank Central Asia (BCA)',
			accountNumber: '8820-1234-5678',
			accountHolder: 'Ahmad Fauzi',
			enableQris: true,
			qrisMode: 'generate',
			qrisPayload:
				'00020101021126580014ID.CO.QRIS.WWW011893600014000000000102150000000000000010303UMI51440014ID.CO.QRIS.WWW0215ID10200000000010303UMI5204549953033605802ID5921MAVIS DIGITAL STUDIO6007JAKARTA6105121906304ABCD',
			qrisImageDataUrl: '',
			paymentMethod: 'Tunai',
			cashPaid: 0
		},
		signature: {
			name: 'Ahmad Fauzi',
			title: 'Finance Director',
			city: 'Jakarta',
			imageDataUrl: ''
		},
		defaultTaxEnabled: true,
		defaultTaxRate: 11,
		defaultNotes:
			'Mohon cantumkan nomor invoice pada berita transfer. Pembayaran dapat dilakukan melalui Transfer Bank atau QRIS.'
	};
}

export function createEmptyDoc(
	type: DocumentType = 'invoice',
	profile: BusinessProfile = createDefaultProfile()
): InvoiceKwitansiDoc {
	const items: LineItem[] = [
		{
			id: uid(),
			description: 'Jasa Pengembangan Aplikasi Web & UI/UX',
			qty: 1,
			unit: 'paket',
			unitPrice: 5_000_000
		},
		{
			id: uid(),
			description: 'Setup Server, Domain & SSL (1 Tahun)',
			qty: 1,
			unit: 'tahun',
			unitPrice: 750_000
		}
	];

	const defaultPaper: PaperSize = type === 'struk' ? '80mm' : 'A4';

	return {
		id: generateDocumentId(type),
		type,
		template: getDefaultTemplateForType(type),
		themeColor: 'slate',
		paperSize: defaultPaper,
		status: type === 'struk' ? 'none' : type === 'kwitansi' ? 'paid' : 'unpaid',
		statusDisplay: 'both',
		issueDate: todayISO(0),
		dueDate: todayISO(14),
		referenceInvoiceId: '',
		sender: { ...profile.sender },
		logoDataUrl: profile.logoDataUrl,
		client: {
			name: 'PT Maju Bersama Sejahtera',
			address: 'Jl. Gatot Subroto No. 88, Bandung 40262',
			phone: '+62 811-9876-5432',
			email: 'ap@majubersama.co.id',
			npwp: ''
		},
		items,
		discountType: 'percent',
		discountValue: 0,
		taxEnabled: profile.defaultTaxEnabled,
		taxRate: profile.defaultTaxRate,
		dpAmount: 0,
		kwitansiAmount: 5_750_000,
		kwitansiPurpose: 'Pembayaran Jasa Pengembangan Aplikasi Web & Setup Server',
		payment: { ...profile.payment },
		signature: { ...profile.signature },
		notes: profile.defaultNotes,
		updatedAt: new Date().toISOString()
	};
}

function loadJson<T>(key: string, fallback: T): T {
	if (!browser) return fallback;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return fallback;
		return JSON.parse(raw) as T;
	} catch {
		return fallback;
	}
}

function saveJson<T>(key: string, value: T): void {
	if (!browser) return;
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Ignore quota errors
	}
}

class DocumentStore {
	profile = $state<BusinessProfile>(createDefaultProfile());
	doc = $state<InvoiceKwitansiDoc>(createEmptyDoc('invoice'));
	history = $state<InvoiceKwitansiDoc[]>([]);
	darkMode = $state<boolean>(false);
	toastMessage = $state<string | null>(null);

	totals = $derived(
		calculateDocumentTotals({
			items: this.doc.items,
			discountType: this.doc.discountType,
			discountValue: this.doc.discountValue,
			taxEnabled: this.doc.taxEnabled,
			taxRate: this.doc.taxRate,
			dpAmount: this.doc.dpAmount
		})
	);

	constructor() {
		if (browser) {
			const savedProfile = loadJson<BusinessProfile | null>(STORAGE_PROFILE_KEY, null);
			if (savedProfile) {
				this.profile = {
					...createDefaultProfile(),
					...savedProfile,
					payment: {
						...createDefaultProfile().payment,
						...savedProfile.payment
					},
					signature: {
						...createDefaultProfile().signature,
						...savedProfile.signature
					}
				};
			}
			const savedDoc = loadJson<InvoiceKwitansiDoc | null>(STORAGE_ACTIVE_KEY, null);
			if (savedDoc) {
				const docType = savedDoc.type || 'invoice';
				const tpl = sanitizeTemplateForType(docType, savedDoc.template);
				this.doc = {
					...createEmptyDoc(docType, this.profile),
					...savedDoc,
					template: tpl,
					paperSize: sanitizePaperSizeFor(docType, tpl, savedDoc.paperSize),
					status: sanitizeStatusForType(docType, savedDoc.status),
					statusDisplay: savedDoc.statusDisplay ?? 'both',
					payment: {
						...this.profile.payment,
						...savedDoc.payment
					},
					signature: {
						...this.profile.signature,
						...savedDoc.signature
					}
				};
			} else {
				this.doc = createEmptyDoc('invoice', this.profile);
			}
			this.history = loadJson<InvoiceKwitansiDoc[]>(STORAGE_HISTORY_KEY, []);

			const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
			this.darkMode = savedTheme === 'dark';
			this.applyThemeClass();
		}
	}

	private applyThemeClass() {
		if (!browser) return;
		document.documentElement.classList.toggle('dark', this.darkMode);
	}

	toggleDarkMode() {
		this.darkMode = !this.darkMode;
		if (browser) {
			localStorage.setItem(STORAGE_THEME_KEY, this.darkMode ? 'dark' : 'light');
		}
		this.applyThemeClass();
	}

	persistActive() {
		this.doc.updatedAt = new Date().toISOString();
		saveJson(STORAGE_ACTIVE_KEY, this.doc);
	}

	notify(message: string) {
		this.toastMessage = message;
		setTimeout(() => {
			if (this.toastMessage === message) {
				this.toastMessage = null;
			}
		}, 2800);
	}

	setTemplate(template: TemplateId) {
		this.doc.template = sanitizeTemplateForType(this.doc.type, template);
		this.doc.paperSize = sanitizePaperSizeFor(
			this.doc.type,
			this.doc.template,
			this.doc.paperSize
		);
		this.persistActive();
	}

	setThemeColor(themeColor: ThemeColor) {
		this.doc.themeColor = themeColor;
		this.persistActive();
	}

	setPaperSize(paperSize: PaperSize) {
		this.doc.paperSize = paperSize;
		this.persistActive();
	}

	switchType(nextType: DocumentType) {
		if (this.doc.type === nextType) return;
		this.doc.type = nextType;
		this.doc.id = generateDocumentId(nextType);
		this.doc.template = sanitizeTemplateForType(nextType, this.doc.template);
		this.doc.paperSize = sanitizePaperSizeFor(nextType, this.doc.template, this.doc.paperSize);

		if (nextType === 'struk') {
			this.doc.status = 'none';
		} else if (nextType === 'kwitansi') {
			this.doc.status = sanitizeStatusForType('kwitansi', this.doc.status);
			if (!this.doc.kwitansiAmount || this.doc.kwitansiAmount <= 0) {
				this.doc.kwitansiAmount = this.totals.amountDue || this.totals.grandTotal;
			}
		} else if (nextType === 'invoice') {
			this.doc.status = sanitizeStatusForType('invoice', this.doc.status);
		}
		this.persistActive();
	}

	enforceFreeTier() {
		let changed = false;
		if (this.doc.template !== 'classic') {
			this.doc.template = 'classic';
			changed = true;
		}
		if (this.doc.paperSize !== 'A4') {
			this.doc.paperSize = 'A4';
			changed = true;
		}
		if (this.doc.type === 'struk') {
			this.doc.type = 'invoice';
			this.doc.id = generateDocumentId('invoice');
			changed = true;
		}
		if (changed) this.persistActive();
	}

	regenerateId() {
		this.doc.id = generateDocumentId(this.doc.type);
		this.persistActive();
	}

	addItem() {
		this.doc.items.push({
			id: uid(),
			description: '',
			qty: 1,
			unit: 'pcs',
			unitPrice: 0
		});
		this.persistActive();
	}

	removeItem(id: string) {
		if (this.doc.items.length <= 1) {
			this.notify('Minimal harus ada 1 item.');
			return;
		}
		this.doc.items = this.doc.items.filter((item) => item.id !== id);
		this.persistActive();
	}

	duplicateItem(id: string) {
		const idx = this.doc.items.findIndex((item) => item.id === id);
		if (idx === -1) return;
		const copy = { ...this.doc.items[idx], id: uid() };
		this.doc.items.splice(idx + 1, 0, copy);
		this.persistActive();
	}

	createNewDoc(type: DocumentType = this.doc.type) {
		const currentTemplate = this.doc.template;
		const currentPaper = this.doc.paperSize;
		this.doc = createEmptyDoc(type, this.profile);
		this.doc.template = currentTemplate;
		this.doc.paperSize = currentPaper;
		this.persistActive();
		this.notify(`Dokumen ${type.toUpperCase()} baru dibuat.`);
	}

	createKwitansiFromCurrentInvoice(mode: 'full' | 'dp' | 'due' = 'due') {
		const snapshot = $state.snapshot(this.doc);
		const totals = calculateDocumentTotals({
			items: snapshot.items,
			discountType: snapshot.discountType,
			discountValue: snapshot.discountValue,
			taxEnabled: snapshot.taxEnabled,
			taxRate: snapshot.taxRate,
			dpAmount: snapshot.dpAmount
		});

		const amount =
			mode === 'dp'
				? totals.dpAmount || totals.grandTotal
				: mode === 'full'
					? totals.grandTotal
					: totals.amountDue || totals.grandTotal;

		const itemSummary = snapshot.items
			.map((i) => i.description.trim())
			.filter(Boolean)
			.slice(0, 3)
			.join(', ');

		this.doc = {
			...snapshot,
			id: generateDocumentId('kwitansi'),
			type: 'kwitansi',
			template: getDefaultTemplateForType('kwitansi'),
			status: 'paid',
			issueDate: todayISO(0),
			referenceInvoiceId: snapshot.id,
			kwitansiAmount: amount,
			kwitansiPurpose:
				mode === 'dp'
					? `Pembayaran Uang Muka (DP) untuk ${itemSummary || snapshot.id}`
					: `Pelunasan Invoice ${snapshot.id}${itemSummary ? ` (${itemSummary})` : ''}`,
			updatedAt: new Date().toISOString()
		};
		this.persistActive();
		this.notify('Kwitansi berhasil dibuat dari data Invoice!');
	}

	saveToHistory() {
		const snapshot = structuredClone($state.snapshot(this.doc));
		snapshot.updatedAt = new Date().toISOString();
		const idx = this.history.findIndex((h) => h.id === snapshot.id);
		if (idx >= 0) {
			this.history[idx] = snapshot;
		} else {
			this.history.unshift(snapshot);
		}
		saveJson(STORAGE_HISTORY_KEY, this.history);
		this.persistActive();
		this.notify(`Dokumen ${snapshot.id} tersimpan ke Riwayat.`);
	}

	loadFromHistory(id: string) {
		const found = this.history.find((h) => h.id === id);
		if (!found) return;
		const loaded = structuredClone($state.snapshot(found));
		loaded.template = sanitizeTemplateForType(loaded.type, loaded.template);
		loaded.paperSize = sanitizePaperSizeFor(loaded.type, loaded.template, loaded.paperSize);
		loaded.status = sanitizeStatusForType(loaded.type, loaded.status);
		this.doc = loaded;
		this.persistActive();
		this.notify(`Memuat dokumen ${found.id}.`);
	}

	duplicateFromHistory(id: string) {
		const found = this.history.find((h) => h.id === id);
		if (!found) return;
		const copy = structuredClone($state.snapshot(found));
		copy.id = generateDocumentId(copy.type);
		copy.issueDate = todayISO(0);
		copy.updatedAt = new Date().toISOString();
		this.doc = copy;
		this.persistActive();
		this.notify(`Dokumen diduplikasi dengan ID baru ${copy.id}.`);
	}

	deleteFromHistory(id: string) {
		this.history = this.history.filter((h) => h.id !== id);
		saveJson(STORAGE_HISTORY_KEY, this.history);
		this.notify('Dokumen dihapus dari Riwayat.');
	}

	saveProfileFromCurrentDoc() {
		const snap = $state.snapshot(this.doc);
		this.profile = {
			sender: structuredClone(snap.sender),
			logoDataUrl: snap.logoDataUrl,
			payment: structuredClone(snap.payment),
			signature: structuredClone(snap.signature),
			defaultTaxEnabled: snap.taxEnabled,
			defaultTaxRate: snap.taxRate,
			defaultNotes: snap.notes
		};
		saveJson(STORAGE_PROFILE_KEY, this.profile);
		this.notify('Profil bisnis disimpan sebagai default.');
	}

	exportHistoryJson(): string {
		return JSON.stringify(
			{
				exportedAt: new Date().toISOString(),
				profile: $state.snapshot(this.profile),
				history: $state.snapshot(this.history)
			},
			null,
			2
		);
	}

	importHistoryJson(raw: string): boolean {
		try {
			const parsed = JSON.parse(raw) as {
				profile?: BusinessProfile;
				history?: InvoiceKwitansiDoc[];
			};
			if (parsed.profile) {
				this.profile = parsed.profile;
				saveJson(STORAGE_PROFILE_KEY, this.profile);
			}
			if (Array.isArray(parsed.history)) {
				const existingIds = new Set(this.history.map((h) => h.id));
				const merged = [
					...this.history,
					...parsed.history.filter((item) => item?.id && !existingIds.has(item.id))
				];
				this.history = merged;
				saveJson(STORAGE_HISTORY_KEY, this.history);
			}
			this.notify('Data backup berhasil diimpor.');
			return true;
		} catch {
			this.notify('Format file JSON tidak valid.');
			return false;
		}
	}
}

export const docStore = new DocumentStore();
