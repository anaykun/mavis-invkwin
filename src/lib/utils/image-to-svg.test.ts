import { describe, expect, it } from 'vitest';
import { bitmapToSvgDataUrl } from './image-to-svg';

describe('image-to-svg', () => {
	it('mengonversi piksel gelap menjadi SVG transparan dengan auto-crop', () => {
		// 4x3 image: white border, 2x1 dark bar in the middle (x=1..2, y=1)
		const w = 4;
		const h = 3;
		const pixels = new Uint8ClampedArray(w * h * 4).fill(255);

		for (const x of [1, 2]) {
			const idx = (1 * w + x) * 4;
			pixels[idx] = 0;
			pixels[idx + 1] = 0;
			pixels[idx + 2] = 0;
			pixels[idx + 3] = 255;
		}

		const svgUrl = bitmapToSvgDataUrl(pixels, w, h);
		expect(svgUrl.startsWith('data:image/svg+xml;utf8,')).toBe(true);
		const decoded = decodeURIComponent(svgUrl.replace('data:image/svg+xml;utf8,', ''));
		expect(decoded).toContain('viewBox="0 0 2 1"');
		expect(decoded).toContain('d="M0 0h2v1h-2z"');
	});

	it('mengembalikan string kosong jika gambar seluruhnya putih', () => {
		const pixels = new Uint8ClampedArray(2 * 2 * 4).fill(255);
		expect(bitmapToSvgDataUrl(pixels, 2, 2)).toBe('');
	});
});
