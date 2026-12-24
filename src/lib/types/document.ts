export type DocumentType = 'invoice' | 'kwitansi' | 'struk';

export type DiscountType = 'percent' | 'nominal';

export type DocumentStatus = 'none' | 'draft' | 'unpaid' | 'dp' | 'paid' | 'overdue';

export type StatusDisplayMode = 'both' | 'background' | 'badge';

export type TemplateId = string;

export type ThemeColor = 'slate' | 'indigo' | 'emerald' | 'rose' | 'amber';

export type PaperSize =
	| 'A4'
	| 'A5'
	| 'Letter'
	| 'F4'
	| 'Legal'
	| 'B5'
	| 'Half-A4'
	| '80mm'
	| '76mm'
	| '58mm';

export interface LineItem {
	id: string;
	description: string;
	qty: number;
	unit: string;
	unitPrice: number;
}

export interface PartyInfo {
	name: string;
	address: string;
	phone: string;
	email: string;
	npwp?: string;
}

export interface PaymentInfo {
	enableBank: boolean;
	bankName: string;
	accountNumber: string;
	accountHolder: string;
	enableQris: boolean;
	qrisMode: 'generate' | 'upload';
	qrisPayload: string;
	qrisImageDataUrl: string;
	paymentMethod?: string;
	cashPaid?: number;
}

export interface SignatureInfo {
	name: string;
	title: string;
	city: string;
	imageDataUrl: string;
}

export interface BusinessProfile {
	sender: PartyInfo;
	logoDataUrl: string;
	payment: PaymentInfo;
	signature: SignatureInfo;
	defaultTaxEnabled: boolean;
	defaultTaxRate: number;
	defaultNotes: string;
}

export interface InvoiceKwitansiDoc {
	id: string;
	type: DocumentType;
	template: TemplateId;
	themeColor: ThemeColor;
	paperSize: PaperSize;
	status: DocumentStatus;
	statusDisplay?: StatusDisplayMode;
	issueDate: string;
	dueDate: string;
	referenceInvoiceId?: string;
	sender: PartyInfo;
	logoDataUrl: string;
	client: PartyInfo;
	items: LineItem[];
	discountType: DiscountType;
	discountValue: number;
	taxEnabled: boolean;
	taxRate: number;
	dpAmount: number;
	kwitansiAmount: number;
	kwitansiPurpose: string;
	payment: PaymentInfo;
	signature: SignatureInfo;
	notes: string;
	updatedAt: string;
}
