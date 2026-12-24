<script lang="ts">
	import { docStore } from '#lib/stores/document.svelte';
	import { PAPER_SIZE_META } from '#lib/utils/templates';
	import InvoiceDocument from './InvoiceDocument.svelte';
	import KwitansiDocument from './KwitansiDocument.svelte';
	import StrukDocument from './StrukDocument.svelte';

	interface Props {
		mode?: 'preview' | 'print';
	}

	let { mode = 'preview' }: Props = $props();

	let containerWidth = $state(794);
	let paperMeta = $derived(PAPER_SIZE_META[docStore.doc.paperSize] ?? PAPER_SIZE_META.A4);
	let scale = $derived(
		paperMeta.widthPx <= containerWidth - 16
			? 1
			: Math.max(0.35, (containerWidth - 16) / paperMeta.widthPx)
	);
	let dynamicPageCss = $derived(`<style>@media print { ${paperMeta.pageCss} }</style>`);
</script>

<svelte:head>
	{#if mode === 'print'}
		{@html dynamicPageCss}
	{/if}
</svelte:head>

{#if mode === 'preview'}
	<div bind:clientWidth={containerWidth} class="w-full overflow-hidden print:hidden">
		<div
			class="mx-auto origin-top transition-transform duration-150"
			style="width: {paperMeta.widthPx}px; transform: scale({scale});"
		>
			<div
				class="flex flex-col rounded-lg border border-border bg-white shadow-xl"
				style="min-height: {paperMeta.minHeightCss};"
			>
				{#if docStore.doc.type === 'invoice'}
					<InvoiceDocument doc={docStore.doc} totals={docStore.totals} />
				{:else if docStore.doc.type === 'kwitansi'}
					<KwitansiDocument doc={docStore.doc} />
				{:else}
					<StrukDocument doc={docStore.doc} totals={docStore.totals} />
				{/if}
			</div>
		</div>
	</div>
{:else}
	<div
		id="print-sheet"
		class="hidden print:flex print:flex-col"
		style="min-height: {paperMeta.minHeightCss};"
	>
		{#if docStore.doc.type === 'invoice'}
			<InvoiceDocument doc={docStore.doc} totals={docStore.totals} />
		{:else if docStore.doc.type === 'kwitansi'}
			<KwitansiDocument doc={docStore.doc} />
		{:else}
			<StrukDocument doc={docStore.doc} totals={docStore.totals} />
		{/if}
	</div>
{/if}
