import jsQR from 'jsqr';

export interface SvgTraceOptions {
	maxDim?: number;
	threshold?: number;
	color?: string;
}

/**
 * Mengubah buffer piksel RGBA menjadi SVG vektor hitam/warna tunggal dengan background transparan
 * dan auto-crop margin putih di sekeliling gambar (cocok untuk tanda tangan & logo monokrom).
 */
export function bitmapToSvgDataUrl(
	pixels: Uint8ClampedArray,
	width: number,
	height: number,
	options: { threshold?: number; color?: string } = {}
): string {
	const threshold = options.threshold ?? 165;
	const color = options.color ?? '#0f172a';

	const isDark = (x: number, y: number): boolean => {
		const idx = (y * width + x) * 4;
		const a = pixels[idx + 3];
		if (a < 32) return false;
		const lum = 0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2];
		return lum < threshold;
	};

	let minX = width;
	let minY = height;
	let maxX = -1;
	let maxY = -1;

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (isDark(x, y)) {
				if (x < minX) minX = x;
				if (y < minY) minY = y;
				if (x > maxX) maxX = x;
				if (y > maxY) maxY = y;
			}
		}
	}

	if (maxX < minX || maxY < minY) {
		return '';
	}

	const cropW = maxX - minX + 1;
	const cropH = maxY - minY + 1;
	const segments: string[] = [];

	for (let y = minY; y <= maxY; y++) {
		let x = minX;
		while (x <= maxX) {
			if (!isDark(x, y)) {
				x++;
				continue;
			}
			const startX = x;
			while (x <= maxX && isDark(x, y)) {
				x++;
			}
			const runLen = x - startX;
			const relX = startX - minX;
			const relY = y - minY;
			segments.push(`M${relX} ${relY}h${runLen}v1h-${runLen}z`);
		}
	}

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cropW} ${cropH}" shape-rendering="crispEdges"><path fill="${color}" d="${segments.join('')}"/></svg>`;
	return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error('Gagal memuat gambar'));
		img.src = dataUrl;
	});
}

/**
 * Mengonversi DataURL gambar raster (PNG/JPG) menjadi SVG vektor transparan di browser.
 */
export async function rasterDataUrlToSvg(
	dataUrl: string,
	options: SvgTraceOptions = {}
): Promise<string> {
	if (!dataUrl || dataUrl.startsWith('data:image/svg+xml')) {
		return dataUrl;
	}

	const img = await loadImage(dataUrl);
	const maxDim = options.maxDim ?? 220;
	const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
	const w = Math.max(1, Math.round(img.width * scale));
	const h = Math.max(1, Math.round(img.height * scale));

	const canvas = document.createElement('canvas');
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext('2d');
	if (!ctx) return dataUrl;

	// Isi putih dulu agar PNG transparan dengan latar gelap tetap terukur akurat
	ctx.fillStyle = '#ffffff';
	ctx.fillRect(0, 0, w, h);
	ctx.drawImage(img, 0, 0, w, h);

	const imageData = ctx.getImageData(0, 0, w, h);
	const traced = bitmapToSvgDataUrl(imageData.data, w, h, {
		threshold: options.threshold ?? 165,
		color: options.color ?? '#0f172a'
	});

	return traced || dataUrl;
}

/**
 * Mendecode string QRIS/QR dari gambar upload agar bisa dirender ulang sebagai SVG vektor murni.
 */
export async function decodeQrFromDataUrl(dataUrl: string): Promise<string | null> {
	if (!dataUrl) return null;
	const img = await loadImage(dataUrl);
	const maxDim = 640;
	const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
	const w = Math.max(1, Math.round(img.width * scale));
	const h = Math.max(1, Math.round(img.height * scale));

	const canvas = document.createElement('canvas');
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext('2d');
	if (!ctx) return null;

	ctx.fillStyle = '#ffffff';
	ctx.fillRect(0, 0, w, h);
	ctx.drawImage(img, 0, 0, w, h);

	const imageData = ctx.getImageData(0, 0, w, h);
	const decoded = jsQR(imageData.data, w, h, { inversionAttempts: 'attemptBoth' });
	return decoded?.data ? decoded.data : null;
}
