import type { DocumentType } from '../types/document';

// Alphanumeric uppercase tanpa karakter ambigu (0, O, 1, I, L)
const SAFE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const PREFIX_MAP: Record<DocumentType, string> = {
	invoice: 'INV',
	kwitansi: 'KWT',
	struk: 'STR'
};

function pad2(n: number): string {
	return n.toString().padStart(2, '0');
}

function randomDigits(length = 2): string {
	const bytes = new Uint8Array(length);
	if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
		globalThis.crypto.getRandomValues(bytes);
	} else {
		for (let i = 0; i < length; i++) {
			bytes[i] = Math.floor(Math.random() * 256);
		}
	}
	let result = '';
	for (let i = 0; i < length; i++) {
		result += (bytes[i] % 10).toString();
	}
	return result;
}

function randomCode(length = 4): string {
	const bytes = new Uint8Array(length);
	if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
		globalThis.crypto.getRandomValues(bytes);
	} else {
		for (let i = 0; i < length; i++) {
			bytes[i] = Math.floor(Math.random() * 256);
		}
	}
	let result = '';
	for (let i = 0; i < length; i++) {
		result += SAFE_ALPHABET[bytes[i] % SAFE_ALPHABET.length];
	}
	return result;
}

/**
 * Menghasilkan ID dokumen sesuai spesifikasi:
 * <PREFIX><RANDOM_INT_2><YYYYMMDD><RANDOM_4><HH24MMSS><RANDOM_4>
 * Contoh: INV4720261224K7M2172500P9AB
 */
export function generateDocumentId(
	type: DocumentType,
	date: Date = new Date(),
	randomLength = 4,
	randomIntLength = 2
): string {
	const prefix = PREFIX_MAP[type] ?? 'INV';
	const rInt = randomDigits(randomIntLength);
	const yyyy = date.getFullYear().toString();
	const mm = pad2(date.getMonth() + 1);
	const dd = pad2(date.getDate());
	const hh = pad2(date.getHours());
	const min = pad2(date.getMinutes());
	const ss = pad2(date.getSeconds());

	const r1 = randomCode(randomLength);
	const r2 = randomCode(randomLength);

	return `${prefix}${rInt}${yyyy}${mm}${dd}${r1}${hh}${min}${ss}${r2}`;
}

export function isValidDocumentId(id: string, type?: DocumentType): boolean {
	const prefixPattern = type ? PREFIX_MAP[type] : '(INV|KWT|STR)';
	const regex = new RegExp(`^${prefixPattern}\\d{2}\\d{8}[A-Z2-9]{4}\\d{6}[A-Z2-9]{4}$`);
	return regex.test(id);
}
