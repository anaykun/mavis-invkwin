<script lang="ts">
	import type { DocumentStatus } from '#lib/types/document';

	interface Props {
		status: DocumentStatus;
		compact?: boolean;
		thermal?: boolean;
	}

	let { status, compact = false, thermal = false }: Props = $props();

	const STAMP_MAP: Record<Exclude<DocumentStatus, 'none'>, { label: string; sub: string; cls: string }> = {
		paid: {
			label: 'PAID',
			sub: 'LUNAS',
			cls: 'border-emerald-600 text-emerald-700 bg-emerald-500/5'
		},
		unpaid: {
			label: 'UNPAID',
			sub: 'BELUM BAYAR',
			cls: 'border-rose-600 text-rose-700 bg-rose-500/5'
		},
		dp: {
			label: 'DP PAID',
			sub: 'UANG MUKA',
			cls: 'border-blue-600 text-blue-700 bg-blue-500/5'
		},
		overdue: {
			label: 'OVERDUE',
			sub: 'JATUH TEMPO',
			cls: 'border-red-700 text-red-800 bg-red-600/5'
		},
		draft: {
			label: 'DRAFT',
			sub: 'BELUM FINAL',
			cls: 'border-slate-500 text-slate-600 bg-slate-500/5'
		}
	};

	let stamp = $derived(status === 'none' ? null : STAMP_MAP[status]);
</script>

{#if stamp}
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden select-none"
		style="-webkit-print-color-adjust: exact; print-color-adjust: exact;"
	>
		<div
			class="rounded-2xl border-double text-center opacity-[0.21] mix-blend-multiply {stamp.cls} {thermal
				? 'border-4 px-4 py-1.5'
				: compact
					? 'border-[5px] px-7 py-3'
					: 'border-[6px] px-12 py-5'}"
			style="transform: rotate(-35deg); -webkit-print-color-adjust: exact; print-color-adjust: exact;"
		>
			<p
				class="font-black leading-none tracking-[0.2em] {thermal
					? 'text-3xl'
					: compact
						? 'text-5xl'
						: 'text-7xl'}"
			>
				{stamp.label}
			</p>
			<p
				class="mt-1 font-extrabold tracking-[0.35em] {thermal
					? 'text-[9px]'
					: compact
						? 'text-xs'
						: 'text-base'}"
			>
				{stamp.sub}
			</p>
		</div>
	</div>
{/if}
