<script lang="ts">
	import type { InvoiceKwitansiDoc } from '#lib/types/document';
	import type { CalculationResult } from '#lib/utils/currency';
	import { calculateLineTotal, formatIDR } from '#lib/utils/currency';
	import { getThemePalette } from '#lib/utils/theme';
	import QrisVector from './QrisVector.svelte';
	import StatusWatermark from './StatusWatermark.svelte';

	interface Props {
		doc: InvoiceKwitansiDoc;
		totals: CalculationResult;
	}

	let { doc, totals }: Props = $props();

	let is58 = $derived(doc.paperSize === '58mm');
	let cashPaid = $derived(doc.payment.cashPaid || 0);
	let paymentMethod = $derived(doc.payment.paymentMethod || 'Tunai');
	let change = $derived(Math.max(0, cashPaid - totals.grandTotal));
	let paidDisplay = $derived(cashPaid > 0 ? cashPaid : totals.grandTotal);
	let changeDisplay = $derived(cashPaid > 0 ? change : 0);
	let theme = $derived(getThemePalette(doc.themeColor));

	let isModernFont = $derived(
		doc.template === 'str-modern' ||
			doc.template === 'str-clean' ||
			doc.template === 'str-cafe' ||
			doc.template === 'str-service'
	);
	let isBoldHeader = $derived(doc.template === 'str-bold' || doc.template === 'str-cafe');
	let isBoxed = $derived(doc.template === 'str-boxed' || doc.template === 'str-service');
	let isEco = $derived(doc.template === 'str-eco' || doc.template === 'str-retail');
	let isResi = $derived(doc.template === 'str-resi');
	let isClean = $derived(doc.template === 'str-clean' || doc.template === 'str-modern');
	let dividerClass = $derived(
		isClean ? 'border-b border-slate-200' : 'border-b border-dashed border-slate-400'
	);
</script>

<div
	class="relative bg-white text-slate-900 print:p-1 {isModernFont ? 'font-sans' : 'font-mono'} {is58 ||
	isEco
		? 'p-2.5 text-[10px]'
		: 'p-4 text-[11px]'}"
	style="-webkit-print-color-adjust: exact; print-color-adjust: exact;"
>
	<StatusWatermark status={doc.status} thermal={true} />

	<div class="relative z-10 {isEco ? 'space-y-1.5' : 'space-y-2.5'}">
		<!-- Store Header -->
		{#if isBoldHeader}
			<div class="rounded-md p-2.5 text-center {theme.bgSolid}">
				{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo" class="mx-auto mb-1 h-8 w-8 rounded bg-white p-0.5 object-contain" />{/if}
				<p class="text-xs font-bold uppercase">{doc.sender.name || 'TOKO MAVIS'}</p>
				{#if doc.sender.address}<p class="mt-0.5 text-[9px] opacity-85">{doc.sender.address}</p>{/if}
				{#if doc.sender.phone}<p class="text-[9px] opacity-80">Telp: {doc.sender.phone}</p>{/if}
			</div>
		{:else if isResi}
			<div class="border-b-2 border-slate-900 pb-2 text-center">
				<p class="text-[10px] font-bold tracking-widest text-slate-500 uppercase">RESI TRANSAKSI</p>
				<p class="mt-0.5 text-xs font-black">{doc.id}</p>
				<p class="mt-1 text-[11px] font-bold uppercase">{doc.sender.name || 'TOKO MAVIS'}</p>
				{#if doc.sender.phone}<p class="text-[9px] text-slate-600">{doc.sender.phone}</p>{/if}
			</div>
		{:else}
			<div class="{dividerClass} pb-2 text-center">
				{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo" class="mx-auto mb-1 h-9 w-9 object-contain" />{/if}
				<p class="text-xs font-bold uppercase">{doc.sender.name || 'TOKO MAVIS'}</p>
				{#if doc.sender.address}<p class="mt-0.5 text-[9px] leading-tight text-slate-600">{doc.sender.address}</p>{/if}
				{#if doc.sender.phone}<p class="text-[9px] text-slate-600">Telp: {doc.sender.phone}</p>{/if}
			</div>
		{/if}

		<!-- Receipt Meta (No, Tgl, Kasir - tanpa Plg) -->
		<div class="space-y-0.5 {dividerClass} pb-2 text-[10px]">
			{#if !isResi}
				<div class="flex justify-between"><span>No:</span><span class="font-semibold">{doc.id}</span></div>
			{/if}
			<div class="flex justify-between"><span>Tgl:</span><span>{doc.issueDate}</span></div>
			<div class="flex justify-between"><span>Kasir:</span><span>{doc.signature.name || 'Ahmad Fauzi'}</span></div>
		</div>

		<!-- Items -->
		<div class="{isEco ? 'space-y-1' : 'space-y-1.5'} {dividerClass} pb-2">
			{#each doc.items as item (item.id)}
				{#if doc.template === 'str-retail' || isEco}
					<div class="flex justify-between gap-2 text-[10px]">
						<span class="truncate font-medium">{item.description || '-'} ({item.qty}x)</span>
						<span class="shrink-0 font-semibold tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</span>
					</div>
				{:else}
					<div>
						<p class="font-semibold leading-tight">{item.description || '-'}</p>
						<div class="flex justify-between text-[10px] text-slate-700">
							<span>{item.qty} {item.unit || 'x'} @ {formatIDR(item.unitPrice)}</span>
							<span class="font-semibold text-slate-900 tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</span>
						</div>
					</div>
				{/if}
			{/each}
		</div>

		<!-- Totals & Payment Method & Change -->
		<div
			class="space-y-1 pb-2 text-[10px] {isBoxed
				? 'rounded border border-slate-300 bg-slate-50/70 p-2'
				: dividerClass}"
		>
			<div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">{formatIDR(totals.subtotal)}</span></div>
			{#if totals.discountAmount > 0}<div class="flex justify-between"><span>Diskon</span><span class="tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
			{#if doc.taxEnabled}<div class="flex justify-between"><span>PPN ({doc.taxRate}%)</span><span class="tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}

			{#if doc.template === 'str-modern'}
				<div class="mt-1 flex justify-between rounded px-2 py-1.5 text-xs font-bold {theme.bgSolid}">
					<span>TOTAL</span><span class="tabular-nums">{formatIDR(totals.grandTotal)}</span>
				</div>
			{:else}
				<div class="flex justify-between border-t border-slate-300 pt-1 text-xs font-bold">
					<span>TOTAL</span><span class="tabular-nums">{formatIDR(totals.grandTotal)}</span>
				</div>
			{/if}

			<div class="flex justify-between pt-0.5"><span>Metode Bayar</span><span class="font-semibold">{paymentMethod}</span></div>
			<div class="flex justify-between"><span>Bayar ({paymentMethod})</span><span class="tabular-nums">{formatIDR(paidDisplay)}</span></div>
			<div class="flex justify-between font-bold"><span>Kembali</span><span class="tabular-nums">{formatIDR(changeDisplay)}</span></div>
		</div>

		<!-- Payment Methods (Bank & QRIS) -->
		{#if doc.payment.enableQris || (doc.payment.enableBank && doc.payment.accountNumber)}
			<div class="print-avoid-break flex flex-col items-center gap-2 {dividerClass} pb-2 text-center">
				<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={is58 ? 68 : 82} />
				{#if doc.payment.enableBank && doc.payment.accountNumber}
					<div class="text-[9px] text-slate-700"><p class="font-bold">{doc.payment.bankName}</p><p>{doc.payment.accountNumber} ({doc.payment.accountHolder})</p></div>
				{/if}
			</div>
		{/if}

		<!-- Footer -->
		<div class="pt-1 text-center text-[9px] text-slate-600">
			<p class="font-semibold text-slate-800">
				{doc.template === 'str-service' ? 'Simpan struk ini untuk pengambilan.' : 'Terima kasih atas kunjungan Anda!'}
			</p>
			{#if doc.notes}<p class="mt-0.5 leading-tight">{doc.notes}</p>{/if}
		</div>
	</div>
</div>
