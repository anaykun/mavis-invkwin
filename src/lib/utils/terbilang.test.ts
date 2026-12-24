import { describe, expect, it } from 'vitest';
import { terbilang } from './terbilang';

describe('terbilang', () => {
	it('menangani angka 0 dan angka dasar', () => {
		expect(terbilang(0)).toBe('nol rupiah');
		expect(terbilang(0, { suffix: '' })).toBe('nol');
		expect(terbilang(1)).toBe('satu rupiah');
		expect(terbilang(11)).toBe('sebelas rupiah');
		expect(terbilang(12)).toBe('dua belas rupiah');
	});

	it('menangani ratusan dan seratus', () => {
		expect(terbilang(100)).toBe('seratus rupiah');
		expect(terbilang(101)).toBe('seratus satu rupiah');
		expect(terbilang(111)).toBe('seratus sebelas rupiah');
		expect(terbilang(250)).toBe('dua ratus lima puluh rupiah');
	});

	it('menangani ribuan termasuk 1.000, 1.500, dan 11.000', () => {
		expect(terbilang(1000)).toBe('seribu rupiah');
		expect(terbilang(1500)).toBe('seribu lima ratus rupiah');
		expect(terbilang(11000)).toBe('sebelas ribu rupiah');
		expect(terbilang(12500)).toBe('dua belas ribu lima ratus rupiah');
		expect(terbilang(100000)).toBe('seratus ribu rupiah');
	});

	it('menangani jutaan', () => {
		expect(terbilang(2_000_000)).toBe('dua juta rupiah');
		expect(terbilang(125_750_500)).toBe(
			'seratus dua puluh lima juta tujuh ratus lima puluh ribu lima ratus rupiah'
		);
	});

	it('menangani angka miliar', () => {
		expect(terbilang(1_000_000_000)).toBe('satu miliar rupiah');
		expect(terbilang(2_500_000_000)).toBe('dua miliar lima ratus juta rupiah');
		expect(terbilang(12_345_678_901)).toBe(
			'dua belas miliar tiga ratus empat puluh lima juta enam ratus tujuh puluh delapan ribu sembilan ratus satu rupiah'
		);
	});

	it('membulatkan angka desimal ke bilangan bulat terdekat', () => {
		expect(terbilang(1500.4)).toBe('seribu lima ratus rupiah');
		expect(terbilang(1500.6)).toBe('seribu lima ratus satu rupiah');
		expect(terbilang(99.9)).toBe('seratus rupiah');
	});

	it('mendukung opsi capitalize dan angka negatif', () => {
		expect(terbilang(1500, { capitalize: true })).toBe('Seribu lima ratus rupiah');
		expect(terbilang(-5000)).toBe('minus lima ribu rupiah');
	});
});
