import type { ThemeColor } from '#lib/types/document';

export interface ThemePalette {
	bgSolid: string;
	textAccent: string;
	borderAccent: string;
	softBg: string;
	softBorder: string;
}

export const THEME_PALETTES: Record<ThemeColor, ThemePalette> = {
	slate: {
		bgSolid: 'bg-slate-900 text-white',
		textAccent: 'text-slate-900',
		borderAccent: 'border-slate-900',
		softBg: 'bg-slate-50/80',
		softBorder: 'border-slate-200'
	},
	indigo: {
		bgSolid: 'bg-indigo-700 text-white',
		textAccent: 'text-indigo-700',
		borderAccent: 'border-indigo-700',
		softBg: 'bg-indigo-50/50',
		softBorder: 'border-indigo-200'
	},
	emerald: {
		bgSolid: 'bg-emerald-700 text-white',
		textAccent: 'text-emerald-700',
		borderAccent: 'border-emerald-700',
		softBg: 'bg-emerald-50/50',
		softBorder: 'border-emerald-200'
	},
	rose: {
		bgSolid: 'bg-rose-700 text-white',
		textAccent: 'text-rose-700',
		borderAccent: 'border-rose-700',
		softBg: 'bg-rose-50/50',
		softBorder: 'border-rose-200'
	},
	amber: {
		bgSolid: 'bg-amber-700 text-white',
		textAccent: 'text-amber-700',
		borderAccent: 'border-amber-700',
		softBg: 'bg-amber-50/50',
		softBorder: 'border-amber-200'
	}
};

export function getThemePalette(color?: ThemeColor): ThemePalette {
	return THEME_PALETTES[color ?? 'slate'] ?? THEME_PALETTES.slate;
}
