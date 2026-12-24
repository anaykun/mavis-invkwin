export function sanitizeFilenameSegment(input: string, fallback = 'Client'): string {
	const cleaned = input
		.trim()
		.replace(/[\\/:*?"<>|]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '');
	return cleaned || fallback;
}

export function buildPdfTitle(docId: string, clientName: string): string {
	const safeId = sanitizeFilenameSegment(docId, 'DOKUMEN');
	const safeClient = sanitizeFilenameSegment(clientName, 'Klien');
	return `${safeId}_${safeClient}`;
}

/**
 * Mengubah document.title sementara sebelum memanggil window.print()
 * agar nama file PDF otomatis rapi, lalu mengembalikan title asli via afterprint + fallback timer.
 */
export function printDocument(docId: string, clientName: string): void {
	if (typeof window === 'undefined' || typeof document === 'undefined') return;

	const originalTitle = document.title;
	const pdfTitle = buildPdfTitle(docId, clientName);
	let restored = false;

	const restore = () => {
		if (restored) return;
		restored = true;
		document.title = originalTitle;
	};

	document.title = pdfTitle;
	window.addEventListener('afterprint', restore, { once: true });
	setTimeout(restore, 3000);

	window.print();
}
