const SATUAN = [
	'',
	'satu',
	'dua',
	'tiga',
	'empat',
	'lima',
	'enam',
	'tujuh',
	'delapan',
	'sembilan',
	'sepuluh',
	'sebelas'
] as const;

function terbilangInteger(n: number): string {
	if (n < 12) {
		return SATUAN[n];
	}
	if (n < 20) {
		return `${terbilangInteger(n - 10)} belas`;
	}
	if (n < 100) {
		const puluh = Math.floor(n / 10);
		const sisa = n % 10;
		return sisa === 0
			? `${terbilangInteger(puluh)} puluh`
			: `${terbilangInteger(puluh)} puluh ${terbilangInteger(sisa)}`;
	}
	if (n < 200) {
		const sisa = n - 100;
		return sisa === 0 ? 'seratus' : `seratus ${terbilangInteger(sisa)}`;
	}
	if (n < 1000) {
		const ratus = Math.floor(n / 100);
		const sisa = n % 100;
		return sisa === 0
			? `${terbilangInteger(ratus)} ratus`
			: `${terbilangInteger(ratus)} ratus ${terbilangInteger(sisa)}`;
	}
	if (n < 2000) {
		const sisa = n - 1000;
		return sisa === 0 ? 'seribu' : `seribu ${terbilangInteger(sisa)}`;
	}
	if (n < 1_000_000) {
		const ribu = Math.floor(n / 1000);
		const sisa = n % 1000;
		return sisa === 0
			? `${terbilangInteger(ribu)} ribu`
			: `${terbilangInteger(ribu)} ribu ${terbilangInteger(sisa)}`;
	}
	if (n < 1_000_000_000) {
		const juta = Math.floor(n / 1_000_000);
		const sisa = n % 1_000_000;
		return sisa === 0
			? `${terbilangInteger(juta)} juta`
			: `${terbilangInteger(juta)} juta ${terbilangInteger(sisa)}`;
	}
	if (n < 1_000_000_000_000) {
		const miliar = Math.floor(n / 1_000_000_000);
		const sisa = n % 1_000_000_000;
		return sisa === 0
			? `${terbilangInteger(miliar)} miliar`
			: `${terbilangInteger(miliar)} miliar ${terbilangInteger(sisa)}`;
	}
	if (n < 1_000_000_000_000_000) {
		const triliun = Math.floor(n / 1_000_000_000_000);
		const sisa = n % 1_000_000_000_000;
		return sisa === 0
			? `${terbilangInteger(triliun)} triliun`
			: `${terbilangInteger(triliun)} triliun ${terbilangInteger(sisa)}`;
	}

	throw new RangeError('Angka terlalu besar untuk dikonversi ke terbilang');
}

export interface TerbilangOptions {
	suffix?: string;
	capitalize?: boolean;
}

/**
 * Mengonversi angka nominal ke teks terbilang Bahasa Indonesia.
 * Angka desimal dibulatkan ke bilangan bulat terdekat (standar IDR).
 */
export function terbilang(amount: number, options: TerbilangOptions = {}): string {
	const { suffix = 'rupiah', capitalize = false } = options;

	if (!Number.isFinite(amount)) {
		return '';
	}

	const rounded = Math.round(amount);
	let result: string;

	if (rounded === 0) {
		result = 'nol';
	} else if (rounded < 0) {
		result = `minus ${terbilangInteger(Math.abs(rounded))}`;
	} else {
		result = terbilangInteger(rounded);
	}

	if (suffix) {
		result = `${result} ${suffix}`.trim();
	}

	if (capitalize && result.length > 0) {
		return result.charAt(0).toUpperCase() + result.slice(1);
	}

	return result;
}
