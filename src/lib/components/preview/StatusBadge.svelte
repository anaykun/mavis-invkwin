<script lang="ts">
	import type { DocumentStatus } from '#lib/types/document';

	interface Props {
		status: DocumentStatus;
		inverted?: boolean;
	}

	let { status, inverted = false }: Props = $props();

	const BADGE_MAP: Record<Exclude<DocumentStatus, 'none'>, { label: string; cls: string }> = {
		paid: {
			label: 'PAID / LUNAS',
			cls: 'border-emerald-300 bg-emerald-50 text-emerald-800'
		},
		unpaid: {
			label: 'UNPAID / BELUM BAYAR',
			cls: 'border-rose-300 bg-rose-50 text-rose-800'
		},
		dp: {
			label: 'DP PAID / UANG MUKA',
			cls: 'border-blue-300 bg-blue-50 text-blue-800'
		},
		overdue: {
			label: 'OVERDUE / JATUH TEMPO',
			cls: 'border-red-300 bg-red-50 text-red-800'
		},
		draft: {
			label: 'DRAFT',
			cls: 'border-slate-300 bg-slate-100 text-slate-700'
		}
	};

	let badge = $derived(status === 'none' ? null : BADGE_MAP[status]);
</script>

{#if badge}
	<span
		class="mt-1.5 inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase {inverted
			? 'border-white/40 bg-white/15 text-white'
			: badge.cls}"
		style="-webkit-print-color-adjust: exact; print-color-adjust: exact;"
	>
		{badge.label}
	</span>
{/if}
