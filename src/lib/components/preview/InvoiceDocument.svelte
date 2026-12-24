<script lang="ts">
	import type { InvoiceKwitansiDoc } from '#lib/types/document';
	import type { CalculationResult } from '#lib/utils/currency';
	import { calculateLineTotal, formatIDR } from '#lib/utils/currency';
	import { terbilang } from '#lib/utils/terbilang';
	import { getThemePalette } from '#lib/utils/theme';
	import QrisVector from './QrisVector.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import StatusWatermark from './StatusWatermark.svelte';

	interface Props {
		doc: InvoiceKwitansiDoc;
		totals: CalculationResult;
	}

	let { doc, totals }: Props = $props();

	function formatDateID(iso: string): string {
		if (!iso) return '-';
		const [y, m, d] = iso.split('-').map(Number);
		if (!y || !m || !d) return iso;
		const months = [
			'Januari',
			'Februari',
			'Maret',
			'April',
			'Mei',
			'Juni',
			'Juli',
			'Agustus',
			'September',
			'Oktober',
			'November',
			'Desember'
		];
		return `${d} ${months[m - 1] ?? ''} ${y}`;
	}

	let terbilangText = $derived(
		terbilang(totals.amountDue > 0 ? totals.amountDue : totals.grandTotal, { capitalize: true })
	);

	let isA5 = $derived(doc.paperSize === 'A5' || doc.paperSize === 'B5');
	let theme = $derived(getThemePalette(doc.themeColor));
	let finalPayable = $derived(totals.dpAmount > 0 ? totals.amountDue : totals.grandTotal);
	let finalLabel = $derived(totals.dpAmount > 0 ? 'Sisa Tagihan' : 'Total Tagihan');
	let watermarkStatus = $derived((doc.statusDisplay ?? 'both') === 'badge' ? 'none' : doc.status);
	let badgeStatus = $derived((doc.statusDisplay ?? 'both') === 'background' ? 'none' : doc.status);
</script>

<div
	class="relative flex flex-1 flex-col justify-between bg-white text-slate-900 print:p-0 {isA5
		? 'p-5 text-[11px]'
		: 'p-8 text-xs'}"
	style="-webkit-print-color-adjust: exact; print-color-adjust: exact;"
>
	<StatusWatermark status={watermarkStatus} compact={isA5} />

	{#if doc.template === 'inv-sidebar'}
		<!-- 2. SIDEBAR SPLIT -->
		<div class="relative z-10 grid flex-1 grid-cols-12 gap-6">
			<aside class="col-span-4 flex flex-col justify-between rounded-xl border p-4 {theme.softBg} {theme.softBorder}">
				<div class="space-y-5">
					<div>
						{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo" class="mb-2.5 h-12 w-12 rounded object-contain" />{/if}
						<h2 class="text-sm font-bold text-slate-900">{doc.sender.name || 'Nama Usaha'}</h2>
						{#if doc.sender.address}<p class="mt-1 text-[11px] whitespace-pre-line text-slate-600">{doc.sender.address}</p>{/if}
						<div class="mt-1.5 space-y-0.5 text-[10px] text-slate-600">
							{#if doc.sender.phone}<p>{doc.sender.phone}</p>{/if}
							{#if doc.sender.email}<p>{doc.sender.email}</p>{/if}
							{#if doc.sender.npwp}<p>NPWP: {doc.sender.npwp}</p>{/if}
						</div>
					</div>
					<div class="border-t border-slate-200 pt-4">
						<p class="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Ditagihkan Kepada</p>
						<p class="mt-1 text-xs font-bold text-slate-900">{doc.client.name || '-'}</p>
						{#if doc.client.address}<p class="mt-0.5 text-[11px] whitespace-pre-line text-slate-600">{doc.client.address}</p>{/if}
						{#if doc.client.phone}<p class="mt-1 text-[10px] text-slate-600">{doc.client.phone}</p>{/if}
					</div>
				</div>
				<div class="print-avoid-break mt-6 space-y-3 border-t border-slate-200 pt-4">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={80} />
					{#if doc.payment.enableBank && doc.payment.accountNumber}
						<div class="text-[11px] text-slate-600">
							<p class="text-[9px] font-bold tracking-wider text-slate-500 uppercase">Transfer Bank</p>
							<p class="font-semibold text-slate-900">{doc.payment.bankName}</p>
							<p class="font-mono font-bold text-slate-900">{doc.payment.accountNumber}</p>
							{#if doc.payment.accountHolder}<p>a.n. {doc.payment.accountHolder}</p>{/if}
						</div>
					{/if}
				</div>
			</aside>

			<div class="col-span-8 flex flex-col justify-between">
				<div>
					<div class="flex items-start justify-between border-b-2 pb-4 {theme.borderAccent}">
						<div>
							<h1 class="text-3xl font-black tracking-tight {theme.textAccent}">INVOICE</h1>
							<StatusBadge status={badgeStatus} />
							<p class="mt-1 font-mono text-xs font-semibold text-slate-700">{doc.id}</p>
						</div>
						<div class="text-right text-[11px] text-slate-600">
							<p>Terbit: <strong class="text-slate-900">{formatDateID(doc.issueDate)}</strong></p>
							{#if doc.dueDate}<p>Tempo: <strong class="text-slate-900">{formatDateID(doc.dueDate)}</strong></p>{/if}
						</div>
					</div>
					<table class="mt-4 w-full border-collapse text-left text-xs">
						<thead>
							<tr class="border-b-2 {theme.borderAccent} {theme.textAccent}">
								<th class="py-2 pr-2 font-bold">Deskripsi</th>
								<th class="w-12 py-2 text-right font-bold">Qty</th>
								<th class="w-24 py-2 text-right font-bold">Harga</th>
								<th class="w-28 py-2 text-right font-bold">Jumlah</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-slate-200">
							{#each doc.items as item (item.id)}
								<tr>
									<td class="py-2 pr-2 font-medium">{item.description || '-'}</td>
									<td class="py-2 text-right tabular-nums">{item.qty}</td>
									<td class="py-2 text-right tabular-nums">{formatIDR(item.unitPrice)}</td>
									<td class="py-2 text-right font-semibold tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</td>
								</tr>
							{/each}
						</tbody>
					</table>
					<div class="print-avoid-break mt-4 flex justify-end">
						<div class="w-60 space-y-1.5 text-xs">
							<div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">{formatIDR(totals.subtotal)}</span></div>
							{#if totals.discountAmount > 0}<div class="flex justify-between text-rose-700"><span>Diskon</span><span class="tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
							{#if doc.taxEnabled}<div class="flex justify-between"><span>PPN ({doc.taxRate}%)</span><span class="tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}
							{#if totals.dpAmount > 0}<div class="flex justify-between text-emerald-700"><span>DP</span><span class="tabular-nums">-{formatIDR(totals.dpAmount)}</span></div>{/if}
							<div class="flex justify-between rounded px-3 py-2 font-bold {theme.bgSolid}">
								<span>{finalLabel}</span><span class="tabular-nums">{formatIDR(finalPayable)}</span>
							</div>
						</div>
					</div>
					<p class="mt-3 rounded border border-slate-200 bg-slate-50/80 p-2 text-[11px] italic">Terbilang: "{terbilangText}"</p>
				</div>
				<div class="print-avoid-break mt-6 flex items-end justify-between border-t border-slate-200 pt-4">
					<p class="max-w-xs text-[10px] text-slate-500">{doc.notes}</p>
					<div class="min-w-[140px] text-center">
						<p class="text-[11px] text-slate-600">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
						<div class="my-1.5 flex h-12 items-center justify-center">
							{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}
						</div>
						<p class="border-t border-slate-400 pt-1 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
					</div>
				</div>
			</div>
		</div>

	{:else if doc.template === 'inv-banner'}
		<!-- 3. CENTERED BANNER -->
		<div class="relative z-10 flex flex-1 flex-col justify-between">
			<div>
				<header class="-mx-8 -mt-8 mb-6 px-8 py-6 text-center print:mx-0 print:mt-0 {theme.bgSolid}">
					{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo" class="mx-auto mb-2 h-12 w-12 rounded bg-white p-1 object-contain" />{/if}
					<h2 class="text-lg font-bold tracking-wide uppercase">{doc.sender.name || 'Nama Usaha'}</h2>
					{#if doc.sender.address}<p class="mt-0.5 text-[11px] opacity-85">{doc.sender.address}</p>{/if}
					<div class="mt-3 inline-flex items-center gap-3 rounded-full bg-white/15 px-4 py-1 text-xs">
						<span class="font-extrabold tracking-widest uppercase">INVOICE</span>
						<span>•</span>
						<span class="font-mono font-semibold">{doc.id}</span>
					</div>
					<div><StatusBadge status={badgeStatus} inverted={true} /></div>
				</header>

				<div class="grid grid-cols-3 gap-3 text-xs">
					<div class="rounded-lg border border-slate-200 p-3">
						<p class="text-[10px] font-bold text-slate-500 uppercase">Ditagihkan Kepada</p>
						<p class="mt-1 font-bold">{doc.client.name || '-'}</p>
						{#if doc.client.address}<p class="mt-0.5 text-[11px] text-slate-600">{doc.client.address}</p>{/if}
					</div>
					<div class="rounded-lg border border-slate-200 p-3">
						<p class="text-[10px] font-bold text-slate-500 uppercase">Tanggal</p>
						<p class="mt-1 text-[11px]">Terbit: <strong>{formatDateID(doc.issueDate)}</strong></p>
						{#if doc.dueDate}<p class="mt-0.5 text-[11px]">Tempo: <strong>{formatDateID(doc.dueDate)}</strong></p>{/if}
					</div>
					<div class="rounded-lg border p-3 text-right {theme.softBg} {theme.softBorder}">
						<p class="text-[10px] font-bold text-slate-500 uppercase">{finalLabel}</p>
						<p class="mt-1 text-lg font-extrabold tabular-nums {theme.textAccent}">{formatIDR(finalPayable)}</p>
					</div>
				</div>

				<table class="mt-5 w-full border-collapse text-left text-xs">
					<thead>
						<tr class="{theme.bgSolid}">
							<th class="w-10 px-3 py-2 text-center">No</th>
							<th class="px-3 py-2">Deskripsi</th>
							<th class="w-16 px-3 py-2 text-right">Qty</th>
							<th class="w-28 px-3 py-2 text-right">Harga</th>
							<th class="w-32 px-3 py-2 text-right">Jumlah</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-200">
						{#each doc.items as item, idx (item.id)}
							<tr>
								<td class="px-3 py-2 text-center text-slate-500">{idx + 1}</td>
								<td class="px-3 py-2 font-medium">{item.description || '-'}</td>
								<td class="px-3 py-2 text-right tabular-nums">{item.qty} {item.unit}</td>
								<td class="px-3 py-2 text-right tabular-nums">{formatIDR(item.unitPrice)}</td>
								<td class="px-3 py-2 text-right font-semibold tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</td>
							</tr>
						{/each}
					</tbody>
				</table>

				<div class="print-avoid-break mt-4 flex items-start justify-between gap-6">
					<div class="flex-1 rounded border border-slate-200 bg-slate-50 p-3 text-[11px]">
						<p class="font-bold text-slate-500 uppercase">Terbilang</p>
						<p class="mt-0.5 font-semibold italic">"{terbilangText}"</p>
					</div>
					<div class="w-64 space-y-1.5 text-xs">
						<div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">{formatIDR(totals.subtotal)}</span></div>
						{#if totals.discountAmount > 0}<div class="flex justify-between text-rose-700"><span>Diskon</span><span class="tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
						{#if doc.taxEnabled}<div class="flex justify-between"><span>PPN ({doc.taxRate}%)</span><span class="tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}
						{#if totals.dpAmount > 0}<div class="flex justify-between text-emerald-700"><span>DP</span><span class="tabular-nums">-{formatIDR(totals.dpAmount)}</span></div>{/if}
						<div class="flex justify-between rounded px-2.5 py-1.5 font-bold {theme.bgSolid}">
							<span>{finalLabel}</span><span class="tabular-nums">{formatIDR(finalPayable)}</span>
						</div>
					</div>
				</div>
			</div>

			<footer class="print-avoid-break mt-6 grid grid-cols-3 items-end gap-4 border-t border-slate-200 pt-4 text-[11px]">
				<div class="text-slate-600"><p class="font-bold text-slate-800">Catatan</p><p class="mt-0.5">{doc.notes || '-'}</p></div>
				<div class="flex items-center justify-center gap-3">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={68} />
					{#if doc.payment.enableBank && doc.payment.accountNumber}
						<div><p class="font-bold">{doc.payment.bankName}</p><p class="font-mono font-bold">{doc.payment.accountNumber}</p><p>a.n. {doc.payment.accountHolder}</p></div>
					{/if}
				</div>
				<div class="text-center">
					<p class="text-slate-600">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
					<div class="my-1.5 flex h-12 items-center justify-center">
						{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}
					</div>
					<p class="border-t border-slate-400 pt-1 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
				</div>
			</footer>
		</div>

	{:else if doc.template === 'inv-ledger'}
		<!-- 4. LEDGER AKUNTANSI -->
		<div class="relative z-10 flex flex-1 flex-col justify-between border-2 {theme.borderAccent}">
			<div>
				<div class="grid grid-cols-12 border-b-2 {theme.borderAccent}">
					<div class="col-span-7 border-r border-slate-300 p-4">
						<div class="flex items-center gap-3">
							{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo" class="h-11 w-11 object-contain" />{/if}
							<div>
								<h2 class="text-base font-bold">{doc.sender.name || 'Nama Usaha'}</h2>
								<p class="text-[11px] text-slate-600">{doc.sender.address}</p>
								<p class="text-[10px] text-slate-500">{doc.sender.phone}</p>
							</div>
						</div>
					</div>
					<div class="col-span-5 p-4 text-right {theme.softBg}">
						<h1 class="text-2xl font-black tracking-tight {theme.textAccent}">INVOICE</h1>
						<StatusBadge status={badgeStatus} />
						<p class="mt-1 font-mono text-[11px] font-bold">{doc.id}</p>
						<p class="mt-1 text-[11px]">Tgl: {formatDateID(doc.issueDate)} | Tempo: {formatDateID(doc.dueDate)}</p>
					</div>
				</div>
				<div class="border-b border-slate-300 px-4 py-2.5 text-xs">
					<span class="font-bold text-slate-500 uppercase">Ditagihkan Kepada: </span>
					<span class="font-bold">{doc.client.name || '-'}</span>
					{#if doc.client.address}<span class="text-slate-600"> — {doc.client.address}</span>{/if}
				</div>
				<table class="w-full border-collapse text-left text-xs">
					<thead>
						<tr class="border-b border-slate-300 {theme.bgSolid}">
							<th class="w-10 border-r border-white/20 px-2.5 py-2 text-center">No</th>
							<th class="border-r border-white/20 px-2.5 py-2">Uraian Barang / Jasa</th>
							<th class="w-14 border-r border-white/20 px-2.5 py-2 text-right">Qty</th>
							<th class="w-16 border-r border-white/20 px-2.5 py-2 text-center">Sat</th>
							<th class="w-28 border-r border-white/20 px-2.5 py-2 text-right">Harga</th>
							<th class="w-32 px-2.5 py-2 text-right">Jumlah</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-300">
						{#each doc.items as item, idx (item.id)}
							<tr class="divide-x divide-slate-300">
								<td class="px-2.5 py-2 text-center">{idx + 1}</td>
								<td class="px-2.5 py-2 font-medium">{item.description || '-'}</td>
								<td class="px-2.5 py-2 text-right tabular-nums">{item.qty}</td>
								<td class="px-2.5 py-2 text-center">{item.unit || '-'}</td>
								<td class="px-2.5 py-2 text-right tabular-nums">{formatIDR(item.unitPrice)}</td>
								<td class="px-2.5 py-2 text-right font-semibold tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<div class="print-avoid-break grid grid-cols-12 border-t-2 {theme.borderAccent}">
				<div class="col-span-7 flex flex-col justify-between border-r border-slate-300 p-3.5">
					<p class="text-[11px]"><strong class="text-slate-500 uppercase">Terbilang:</strong> <em class="font-semibold">"{terbilangText}"</em></p>
					<div class="mt-3 flex items-center gap-3">
						<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={68} />
						{#if doc.payment.enableBank && doc.payment.accountNumber}
							<div class="text-[11px]"><p class="font-bold">{doc.payment.bankName}</p><p class="font-mono font-bold">{doc.payment.accountNumber}</p><p>a.n. {doc.payment.accountHolder}</p></div>
						{/if}
					</div>
				</div>
				<div class="col-span-5 flex flex-col justify-between p-3.5 text-xs">
					<div class="space-y-1">
						<div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">{formatIDR(totals.subtotal)}</span></div>
						{#if totals.discountAmount > 0}<div class="flex justify-between text-rose-700"><span>Diskon</span><span class="tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
						{#if doc.taxEnabled}<div class="flex justify-between"><span>PPN ({doc.taxRate}%)</span><span class="tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}
						{#if totals.dpAmount > 0}<div class="flex justify-between text-emerald-700"><span>DP</span><span class="tabular-nums">-{formatIDR(totals.dpAmount)}</span></div>{/if}
						<div class="mt-1 flex justify-between border-t border-slate-300 pt-1.5 font-bold {theme.textAccent}">
							<span>{finalLabel}</span><span class="tabular-nums">{formatIDR(finalPayable)}</span>
						</div>
					</div>
					<div class="mt-4 text-center text-[11px]">
						<p>{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
						<div class="my-1 flex h-10 items-center justify-center">
							{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-10 object-contain" />{/if}
						</div>
						<p class="border-t border-slate-400 pt-0.5 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
					</div>
				</div>
			</div>
		</div>

	{:else if doc.template === 'inv-minimal'}
		<!-- 5. SWISS MINIMALIST -->
		<div class="relative z-10 flex flex-1 flex-col justify-between">
			<div>
				<div class="flex items-start justify-between pb-8">
					<div>
						<h1 class="text-5xl font-extralight tracking-tight {theme.textAccent}">INVOICE</h1>
						<StatusBadge status={badgeStatus} />
						<p class="mt-2 font-mono text-xs text-slate-500">{doc.id}</p>
					</div>
					<div class="text-right">
						{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo" class="ml-auto mb-2 h-10 w-10 object-contain" />{/if}
						<p class="text-sm font-bold">{doc.sender.name}</p>
						<p class="text-[11px] text-slate-500">{doc.sender.address}</p>
						<p class="text-[11px] text-slate-500">{doc.sender.email}</p>
					</div>
				</div>
				<div class="grid grid-cols-3 gap-6 border-y border-slate-200 py-4 text-xs">
					<div><p class="text-[10px] tracking-widest text-slate-400 uppercase">Klien</p><p class="mt-1 font-bold">{doc.client.name}</p><p class="text-[11px] text-slate-500">{doc.client.address}</p></div>
					<div><p class="text-[10px] tracking-widest text-slate-400 uppercase">Tanggal</p><p class="mt-1">Terbit: {formatDateID(doc.issueDate)}</p><p>Tempo: {formatDateID(doc.dueDate)}</p></div>
					<div class="text-right"><p class="text-[10px] tracking-widest text-slate-400 uppercase">{finalLabel}</p><p class="mt-1 text-xl font-bold tabular-nums {theme.textAccent}">{formatIDR(finalPayable)}</p></div>
				</div>
				<table class="mt-6 w-full text-left text-xs">
					<thead><tr class="border-b border-slate-900 text-[10px] tracking-widest text-slate-500 uppercase"><th class="py-2">Item</th><th class="py-2 text-right">Qty</th><th class="py-2 text-right">Harga</th><th class="py-2 text-right">Total</th></tr></thead>
					<tbody class="divide-y divide-slate-100">
						{#each doc.items as item (item.id)}
							<tr><td class="py-3 font-medium">{item.description || '-'}</td><td class="py-3 text-right tabular-nums">{item.qty} {item.unit}</td><td class="py-3 text-right tabular-nums">{formatIDR(item.unitPrice)}</td><td class="py-3 text-right font-semibold tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</td></tr>
						{/each}
					</tbody>
				</table>
				<div class="print-avoid-break mt-6 flex justify-between gap-8 border-t border-slate-200 pt-4">
					<p class="max-w-sm text-[11px] italic text-slate-500">"{terbilangText}"</p>
					<div class="w-60 space-y-1 text-xs">
						<div class="flex justify-between text-slate-500"><span>Subtotal</span><span class="tabular-nums">{formatIDR(totals.subtotal)}</span></div>
						{#if totals.discountAmount > 0}<div class="flex justify-between text-rose-600"><span>Diskon</span><span class="tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
						{#if doc.taxEnabled}<div class="flex justify-between text-slate-500"><span>PPN ({doc.taxRate}%)</span><span class="tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}
						{#if totals.dpAmount > 0}<div class="flex justify-between text-emerald-600"><span>DP</span><span class="tabular-nums">-{formatIDR(totals.dpAmount)}</span></div>{/if}
						<div class="flex justify-between border-t border-slate-900 pt-2 text-sm font-bold"><span>{finalLabel}</span><span class="tabular-nums">{formatIDR(finalPayable)}</span></div>
					</div>
				</div>
			</div>
			<footer class="print-avoid-break mt-8 flex items-end justify-between border-t border-slate-100 pt-4">
				<div class="flex items-center gap-4">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={74} />
					{#if doc.payment.enableBank && doc.payment.accountNumber}
						<div class="text-[11px] text-slate-600"><p class="font-bold text-slate-900">{doc.payment.bankName}</p><p class="font-mono">{doc.payment.accountNumber}</p><p>a.n. {doc.payment.accountHolder}</p></div>
					{/if}
				</div>
				<div class="text-right text-xs">
					<p class="text-slate-500">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
					<div class="my-1.5 flex h-12 justify-end">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}</div>
					<p class="font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
				</div>
			</footer>
		</div>

	{:else if doc.template === 'inv-stripe'}
		<!-- 6. LEFT ACCENT STRIPE -->
		<div class="relative z-10 flex flex-1 flex-col justify-between border-l-8 pl-6 {theme.borderAccent}">
			<div>
				<div class="flex items-start justify-between">
					<div>
						<h1 class="text-3xl font-black tracking-tight {theme.textAccent}">INVOICE</h1>
						<StatusBadge status={badgeStatus} />
						<p class="mt-1 font-mono text-xs font-semibold text-slate-600">{doc.id}</p>
					</div>
					<div class="text-right">
						<h2 class="text-base font-bold">{doc.sender.name}</h2>
						<p class="text-[11px] text-slate-600">{doc.sender.address}</p>
						<p class="text-[11px] text-slate-500">{doc.sender.phone} · {doc.sender.email}</p>
					</div>
				</div>
				<div class="mt-5 grid grid-cols-2 gap-4 rounded-lg p-4 {theme.softBg}">
					<div><p class="text-[10px] font-bold uppercase text-slate-500">Ditagihkan Kepada</p><p class="mt-1 font-bold">{doc.client.name}</p><p class="text-[11px] text-slate-600">{doc.client.address}</p></div>
					<div class="text-right"><p class="text-[10px] font-bold uppercase text-slate-500">Jatuh Tempo</p><p class="mt-1 font-bold">{formatDateID(doc.dueDate || doc.issueDate)}</p><p class="mt-1 text-lg font-extrabold {theme.textAccent}">{formatIDR(finalPayable)}</p></div>
				</div>
				<table class="mt-5 w-full border-collapse text-left text-xs">
					<thead><tr class="border-b-2 {theme.borderAccent}"><th class="py-2">No</th><th class="py-2">Deskripsi</th><th class="py-2 text-right">Qty</th><th class="py-2 text-right">Harga</th><th class="py-2 text-right">Total</th></tr></thead>
					<tbody class="divide-y divide-slate-200">
						{#each doc.items as item, idx (item.id)}
							<tr><td class="py-2.5 text-slate-500">{idx + 1}</td><td class="py-2.5 font-medium">{item.description || '-'}</td><td class="py-2.5 text-right tabular-nums">{item.qty} {item.unit}</td><td class="py-2.5 text-right tabular-nums">{formatIDR(item.unitPrice)}</td><td class="py-2.5 text-right font-bold tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</td></tr>
						{/each}
					</tbody>
				</table>
				<div class="print-avoid-break mt-5 flex justify-between gap-6">
					<div class="flex-1 text-[11px] text-slate-600"><p class="font-bold text-slate-800">Terbilang:</p><p class="italic">"{terbilangText}"</p><p class="mt-2">{doc.notes}</p></div>
					<div class="w-60 space-y-1.5 rounded-lg border p-3 text-xs {theme.softBorder}">
						<div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">{formatIDR(totals.subtotal)}</span></div>
						{#if totals.discountAmount > 0}<div class="flex justify-between text-rose-700"><span>Diskon</span><span class="tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
						{#if doc.taxEnabled}<div class="flex justify-between"><span>PPN ({doc.taxRate}%)</span><span class="tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}
						{#if totals.dpAmount > 0}<div class="flex justify-between text-emerald-700"><span>DP</span><span class="tabular-nums">-{formatIDR(totals.dpAmount)}</span></div>{/if}
						<div class="flex justify-between rounded px-2.5 py-1.5 font-bold {theme.bgSolid}"><span>{finalLabel}</span><span class="tabular-nums">{formatIDR(finalPayable)}</span></div>
					</div>
				</div>
			</div>
			<footer class="print-avoid-break mt-6 flex items-end justify-between border-t border-slate-200 pt-4">
				<div class="flex items-center gap-4">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={76} />
					{#if doc.payment.enableBank && doc.payment.accountNumber}
						<div class="text-[11px]"><p class="font-bold">{doc.payment.bankName}</p><p class="font-mono font-bold">{doc.payment.accountNumber}</p><p>a.n. {doc.payment.accountHolder}</p></div>
					{/if}
				</div>
				<div class="min-w-[150px] text-center">
					<p class="text-[11px] text-slate-600">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
					<div class="my-1.5 flex h-12 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}</div>
					<p class="border-t border-slate-400 pt-1 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
				</div>
			</footer>
		</div>

	{:else if doc.template === 'inv-duotone'}
		<!-- 7. HEADER DUOTONE -->
		<div class="relative z-10 flex flex-1 flex-col justify-between">
			<div>
				<div class="grid grid-cols-12 overflow-hidden rounded-xl border border-slate-200">
					<div class="col-span-7 p-5 {theme.bgSolid}">
						<h2 class="text-lg font-bold">{doc.sender.name}</h2>
						<p class="mt-1 text-[11px] opacity-85">{doc.sender.address}</p>
						<p class="mt-1 text-[10px] opacity-75">{doc.sender.phone} | {doc.sender.email}</p>
					</div>
					<div class="col-span-5 p-5 text-right {theme.softBg}">
						<h1 class="text-2xl font-black {theme.textAccent}">INVOICE</h1>
						<StatusBadge status={badgeStatus} />
						<p class="mt-1 font-mono text-[11px] font-bold">{doc.id}</p>
						<p class="mt-1 text-lg font-extrabold tabular-nums {theme.textAccent}">{formatIDR(finalPayable)}</p>
					</div>
				</div>
				<div class="mt-4 flex justify-between text-xs px-1">
					<div><span class="font-bold text-slate-500 uppercase">Kepada: </span><strong>{doc.client.name}</strong> ({doc.client.address})</div>
					<div>Terbit: <strong>{formatDateID(doc.issueDate)}</strong></div>
				</div>
				<table class="mt-4 w-full border-collapse text-left text-xs">
					<thead><tr class="{theme.bgSolid}"><th class="px-3 py-2">No</th><th class="px-3 py-2">Deskripsi</th><th class="px-3 py-2 text-right">Qty</th><th class="px-3 py-2 text-right">Harga</th><th class="px-3 py-2 text-right">Total</th></tr></thead>
					<tbody class="divide-y divide-slate-200">
						{#each doc.items as item, idx (item.id)}
							<tr><td class="px-3 py-2 text-slate-500">{idx + 1}</td><td class="px-3 py-2 font-medium">{item.description || '-'}</td><td class="px-3 py-2 text-right tabular-nums">{item.qty}</td><td class="px-3 py-2 text-right tabular-nums">{formatIDR(item.unitPrice)}</td><td class="px-3 py-2 text-right font-semibold tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</td></tr>
						{/each}
					</tbody>
				</table>
				<div class="print-avoid-break mt-4 flex justify-between gap-6">
					<div class="flex-1 rounded bg-slate-50 p-3 text-[11px]"><p class="font-bold text-slate-500 uppercase">Terbilang</p><p class="italic font-semibold">"{terbilangText}"</p></div>
					<div class="w-60 space-y-1 text-xs">
						<div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">{formatIDR(totals.subtotal)}</span></div>
						{#if totals.discountAmount > 0}<div class="flex justify-between text-rose-700"><span>Diskon</span><span class="tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
						{#if doc.taxEnabled}<div class="flex justify-between"><span>PPN ({doc.taxRate}%)</span><span class="tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}
						{#if totals.dpAmount > 0}<div class="flex justify-between text-emerald-700"><span>DP</span><span class="tabular-nums">-{formatIDR(totals.dpAmount)}</span></div>{/if}
						<div class="flex justify-between rounded px-2.5 py-1.5 font-bold {theme.bgSolid}"><span>{finalLabel}</span><span class="tabular-nums">{formatIDR(finalPayable)}</span></div>
					</div>
				</div>
			</div>
			<footer class="print-avoid-break mt-6 flex items-end justify-between border-t border-slate-200 pt-4">
				<div class="flex items-center gap-4">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={76} />
					{#if doc.payment.enableBank && doc.payment.accountNumber}
						<div class="text-[11px]"><p class="font-bold">{doc.payment.bankName}</p><p class="font-mono font-bold">{doc.payment.accountNumber}</p><p>a.n. {doc.payment.accountHolder}</p></div>
					{/if}
				</div>
				<div class="min-w-[150px] text-center">
					<p class="text-[11px] text-slate-600">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
					<div class="my-1.5 flex h-12 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}</div>
					<p class="border-t border-slate-400 pt-1 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
				</div>
			</footer>
		</div>

	{:else if doc.template === 'inv-compact'}
		<!-- 8. COMPACT ZEBRA -->
		<div class="relative z-10 flex flex-1 flex-col justify-between text-[11px]">
			<div>
				<div class="flex items-center justify-between border-b pb-3 {theme.borderAccent}">
					<div><h2 class="text-sm font-bold">{doc.sender.name}</h2><p class="text-[10px] text-slate-500">{doc.sender.address} · {doc.sender.phone}</p></div>
					<div class="text-right"><span class="text-xl font-black {theme.textAccent}">INVOICE</span> <StatusBadge status={badgeStatus} /><p class="font-mono text-[10px]">{doc.id}</p></div>
				</div>
				<div class="my-3 flex justify-between rounded bg-slate-50 px-3 py-2">
					<div><strong>Kepada:</strong> {doc.client.name} — {doc.client.address}</div>
					<div><strong>Tgl:</strong> {formatDateID(doc.issueDate)} | <strong>Tempo:</strong> {formatDateID(doc.dueDate)}</div>
				</div>
				<table class="w-full border-collapse text-left">
					<thead><tr class="{theme.bgSolid}"><th class="px-2 py-1.5">No</th><th class="px-2 py-1.5">Item / Jasa</th><th class="px-2 py-1.5 text-right">Qty</th><th class="px-2 py-1.5 text-right">Harga</th><th class="px-2 py-1.5 text-right">Jumlah</th></tr></thead>
					<tbody>
						{#each doc.items as item, idx (item.id)}
							<tr class="even:bg-slate-50"><td class="px-2 py-1.5">{idx + 1}</td><td class="px-2 py-1.5 font-medium">{item.description || '-'}</td><td class="px-2 py-1.5 text-right tabular-nums">{item.qty} {item.unit}</td><td class="px-2 py-1.5 text-right tabular-nums">{formatIDR(item.unitPrice)}</td><td class="px-2 py-1.5 text-right font-semibold tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</td></tr>
						{/each}
					</tbody>
				</table>
				<div class="print-avoid-break mt-3 flex justify-between gap-4 border-t pt-3">
					<div class="flex-1"><p class="italic">Terbilang: "{terbilangText}"</p><p class="mt-1 text-[10px] text-slate-500">{doc.notes}</p></div>
					<div class="w-56 space-y-1">
						<div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">{formatIDR(totals.subtotal)}</span></div>
						{#if totals.discountAmount > 0}<div class="flex justify-between text-rose-700"><span>Diskon</span><span class="tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
						{#if doc.taxEnabled}<div class="flex justify-between"><span>PPN ({doc.taxRate}%)</span><span class="tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}
						{#if totals.dpAmount > 0}<div class="flex justify-between text-emerald-700"><span>DP</span><span class="tabular-nums">-{formatIDR(totals.dpAmount)}</span></div>{/if}
						<div class="flex justify-between rounded px-2 py-1 font-bold {theme.bgSolid}"><span>{finalLabel}</span><span class="tabular-nums">{formatIDR(finalPayable)}</span></div>
					</div>
				</div>
			</div>
			<footer class="print-avoid-break mt-4 flex items-end justify-between border-t pt-3">
				<div class="flex items-center gap-3">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={64} />
					{#if doc.payment.enableBank && doc.payment.accountNumber}<div><p class="font-bold">{doc.payment.bankName}</p><p class="font-mono font-bold">{doc.payment.accountNumber}</p><p>a.n. {doc.payment.accountHolder}</p></div>{/if}
				</div>
				<div class="min-w-[130px] text-center"><p>{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p><div class="my-1 flex h-10 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-10 object-contain" />{/if}</div><p class="border-t border-slate-400 pt-0.5 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p></div>
			</footer>
		</div>

	{:else if doc.template === 'inv-formal'}
		<!-- 9. KOP SURAT RESMI -->
		<div class="relative z-10 flex flex-1 flex-col justify-between font-serif">
			<div>
				<header class="flex items-center gap-4 border-b-4 border-double pb-4 {theme.borderAccent}">
					{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo" class="h-16 w-16 object-contain" />{/if}
					<div class="flex-1 text-center">
						<h2 class="text-xl font-bold tracking-wide uppercase {theme.textAccent}">{doc.sender.name}</h2>
						<p class="text-xs text-slate-700">{doc.sender.address}</p>
						<p class="text-[11px] text-slate-600">Telp: {doc.sender.phone} | Email: {doc.sender.email}</p>
					</div>
				</header>
				<div class="my-4 text-center">
					<h1 class="text-2xl font-bold tracking-widest underline">INVOICE</h1>
					<div><StatusBadge status={badgeStatus} /></div>
					<p class="mt-1 font-mono text-xs">Nomor: {doc.id}</p>
				</div>
				<div class="mb-4 flex justify-between text-xs">
					<div><p>Kepada Yth,</p><p class="font-bold">{doc.client.name}</p><p>{doc.client.address}</p></div>
					<div class="text-right"><p>Tanggal: {formatDateID(doc.issueDate)}</p><p>Jatuh Tempo: {formatDateID(doc.dueDate)}</p></div>
				</div>
				<table class="w-full border border-slate-800 border-collapse text-left text-xs font-sans">
					<thead><tr class="{theme.bgSolid}"><th class="border border-slate-700 px-2.5 py-2 text-center">No</th><th class="border border-slate-700 px-2.5 py-2">Uraian</th><th class="border border-slate-700 px-2.5 py-2 text-right">Qty</th><th class="border border-slate-700 px-2.5 py-2 text-right">Harga</th><th class="border border-slate-700 px-2.5 py-2 text-right">Total</th></tr></thead>
					<tbody>
						{#each doc.items as item, idx (item.id)}
							<tr><td class="border border-slate-300 px-2.5 py-2 text-center">{idx + 1}</td><td class="border border-slate-300 px-2.5 py-2">{item.description || '-'}</td><td class="border border-slate-300 px-2.5 py-2 text-right tabular-nums">{item.qty} {item.unit}</td><td class="border border-slate-300 px-2.5 py-2 text-right tabular-nums">{formatIDR(item.unitPrice)}</td><td class="border border-slate-300 px-2.5 py-2 text-right font-semibold tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</td></tr>
						{/each}
					</tbody>
				</table>
				<div class="print-avoid-break mt-4 flex justify-between gap-6 font-sans text-xs">
					<div class="flex-1"><p class="font-bold">Terbilang:</p><p class="italic">"{terbilangText}"</p><p class="mt-2 text-[11px] text-slate-600">{doc.notes}</p></div>
					<div class="w-60 space-y-1">
						<div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">{formatIDR(totals.subtotal)}</span></div>
						{#if totals.discountAmount > 0}<div class="flex justify-between"><span>Diskon</span><span class="tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
						{#if doc.taxEnabled}<div class="flex justify-between"><span>PPN ({doc.taxRate}%)</span><span class="tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}
						{#if totals.dpAmount > 0}<div class="flex justify-between"><span>DP</span><span class="tabular-nums">-{formatIDR(totals.dpAmount)}</span></div>{/if}
						<div class="flex justify-between border-t-2 border-slate-800 pt-1 font-bold"><span>{finalLabel}</span><span class="tabular-nums">{formatIDR(finalPayable)}</span></div>
					</div>
				</div>
			</div>
			<footer class="print-avoid-break mt-6 flex items-end justify-between font-sans text-xs">
				<div class="flex items-center gap-3">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={74} />
					{#if doc.payment.enableBank && doc.payment.accountNumber}<div><p class="font-bold">{doc.payment.bankName}</p><p class="font-mono font-bold">{doc.payment.accountNumber}</p><p>a.n. {doc.payment.accountHolder}</p></div>{/if}
				</div>
				<div class="min-w-[160px] text-center"><p>{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p><div class="my-1.5 flex h-14 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-14 object-contain" />{/if}</div><p class="border-t border-slate-800 pt-1 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p></div>
			</footer>
		</div>

	{:else if doc.template === 'inv-cards'}
		<!-- 10. MODULAR CARDS -->
		<div class="relative z-10 flex flex-1 flex-col justify-between space-y-4">
			<div class="space-y-4">
				<div class="flex items-center justify-between rounded-2xl border p-4 {theme.softBg} {theme.softBorder}">
					<div class="flex items-center gap-3">
						{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo" class="h-12 w-12 rounded-xl bg-white p-1 object-contain" />{/if}
						<div><h2 class="text-base font-bold">{doc.sender.name}</h2><p class="text-[11px] text-slate-600">{doc.sender.address}</p></div>
					</div>
					<div class="text-right">
						<h1 class="text-2xl font-black {theme.textAccent}">INVOICE</h1>
						<StatusBadge status={badgeStatus} />
						<p class="mt-1 font-mono text-[11px]">{doc.id}</p>
					</div>
				</div>
				<div class="grid grid-cols-2 gap-3">
					<div class="rounded-2xl border border-slate-200 p-4"><p class="text-[10px] font-bold uppercase text-slate-400">Klien</p><p class="mt-1 font-bold">{doc.client.name}</p><p class="text-[11px] text-slate-600">{doc.client.address}</p></div>
					<div class="rounded-2xl border border-slate-200 p-4 text-right"><p class="text-[10px] font-bold uppercase text-slate-400">{finalLabel}</p><p class="mt-1 text-2xl font-black {theme.textAccent}">{formatIDR(finalPayable)}</p><p class="text-[11px] text-slate-500">Tempo: {formatDateID(doc.dueDate)}</p></div>
				</div>
				<div class="overflow-hidden rounded-2xl border border-slate-200">
					<table class="w-full text-left text-xs">
						<thead><tr class="{theme.bgSolid}"><th class="px-3.5 py-2.5">Deskripsi</th><th class="px-3.5 py-2.5 text-right">Qty</th><th class="px-3.5 py-2.5 text-right">Harga</th><th class="px-3.5 py-2.5 text-right">Total</th></tr></thead>
						<tbody class="divide-y divide-slate-200">
							{#each doc.items as item (item.id)}
								<tr><td class="px-3.5 py-2.5 font-medium">{item.description || '-'}</td><td class="px-3.5 py-2.5 text-right tabular-nums">{item.qty} {item.unit}</td><td class="px-3.5 py-2.5 text-right tabular-nums">{formatIDR(item.unitPrice)}</td><td class="px-3.5 py-2.5 text-right font-bold tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</td></tr>
							{/each}
						</tbody>
					</table>
				</div>
			</div>
			<div class="print-avoid-break grid grid-cols-12 gap-3">
				<div class="col-span-7 flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={72} />
					<div class="text-[11px]">
						{#if doc.payment.enableBank && doc.payment.accountNumber}<p class="font-bold">{doc.payment.bankName} · {doc.payment.accountNumber}</p><p class="text-slate-600">a.n. {doc.payment.accountHolder}</p>{/if}
						<p class="mt-1 italic text-slate-500">"{terbilangText}"</p>
					</div>
				</div>
				<div class="col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 p-4 text-xs">
					<div class="space-y-1">
						<div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">{formatIDR(totals.subtotal)}</span></div>
						{#if totals.discountAmount > 0}<div class="flex justify-between text-rose-700"><span>Diskon</span><span class="tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
						{#if doc.taxEnabled}<div class="flex justify-between"><span>PPN ({doc.taxRate}%)</span><span class="tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}
						<div class="flex justify-between font-bold {theme.textAccent}"><span>{finalLabel}</span><span class="tabular-nums">{formatIDR(finalPayable)}</span></div>
					</div>
					<p class="mt-3 text-right text-[11px] font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
				</div>
			</div>
		</div>

	{:else}
		<!-- 1. CLASSIC EXECUTIVE (Default inv-classic) -->
		<div class="relative z-10">
			<header class="flex items-start justify-between gap-6 border-b-2 pb-5 {theme.borderAccent}">
				<div class="flex items-start gap-4">
					{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo Perusahaan" class="h-14 w-14 shrink-0 rounded-md object-contain" />{/if}
					<div class="space-y-1">
						<h2 class="text-lg font-bold tracking-tight text-slate-900">{doc.sender.name || 'Nama Usaha / Pengirim'}</h2>
						{#if doc.sender.address}<p class="max-w-xs text-xs leading-relaxed whitespace-pre-line text-slate-600">{doc.sender.address}</p>{/if}
						<div class="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
							{#if doc.sender.phone}<span>Telp: {doc.sender.phone}</span>{/if}
							{#if doc.sender.email}<span>Email: {doc.sender.email}</span>{/if}
							{#if doc.sender.npwp}<span>NPWP: {doc.sender.npwp}</span>{/if}
						</div>
					</div>
				</div>
				<div class="text-right">
					<h1 class="text-3xl font-extrabold tracking-tight {theme.textAccent}">INVOICE</h1>
					<StatusBadge status={badgeStatus} />
					<p class="mt-1 font-mono text-xs font-semibold text-slate-700">{doc.id}</p>
					<div class="mt-3 space-y-0.5 text-xs text-slate-600">
						<div><span>Tanggal Terbit:</span> <span class="font-medium text-slate-900">{formatDateID(doc.issueDate)}</span></div>
						{#if doc.dueDate}<div><span>Jatuh Tempo:</span> <span class="font-medium text-slate-900">{formatDateID(doc.dueDate)}</span></div>{/if}
					</div>
				</div>
			</header>

			<section class="mt-5 grid grid-cols-2 gap-4">
				<div class="rounded-lg border p-3.5 {theme.softBg} {theme.softBorder}">
					<p class="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Ditagihkan Kepada</p>
					<p class="mt-1 text-sm font-bold text-slate-900">{doc.client.name || 'Nama Klien'}</p>
					{#if doc.client.address}<p class="mt-1 text-xs leading-relaxed whitespace-pre-line text-slate-600">{doc.client.address}</p>{/if}
					<div class="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
						{#if doc.client.phone}<span>{doc.client.phone}</span>{/if}
						{#if doc.client.email}<span>{doc.client.email}</span>{/if}
					</div>
				</div>
				<div class="flex flex-col justify-between rounded-lg border border-slate-200 bg-white/80 p-3.5">
					<div>
						<p class="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Ringkasan Tagihan</p>
						<p class="mt-1 text-2xl font-extrabold tracking-tight tabular-nums {theme.textAccent}">{formatIDR(finalPayable)}</p>
						<p class="mt-0.5 text-[11px] text-slate-500">{totals.dpAmount > 0 ? 'Sisa tagihan setelah dikurangi DP' : 'Total tagihan'}</p>
					</div>
					{#if doc.taxEnabled}<p class="text-[11px] text-slate-600">Termasuk PPN {doc.taxRate}% ({formatIDR(totals.taxAmount)})</p>{/if}
				</div>
			</section>

			<section class="mt-5">
				<table class="w-full border-collapse text-left text-xs">
					<thead>
						<tr class="{theme.bgSolid}">
							<th class="w-10 px-3 py-2.5 text-center font-semibold">No</th>
							<th class="px-3 py-2.5 font-semibold">Deskripsi Item / Jasa</th>
							<th class="w-14 px-3 py-2.5 text-right font-semibold">Qty</th>
							<th class="w-18 px-3 py-2.5 text-center font-semibold">Satuan</th>
							<th class="w-28 px-3 py-2.5 text-right font-semibold">Harga Satuan</th>
							<th class="w-32 px-3 py-2.5 text-right font-semibold">Jumlah</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-200">
						{#each doc.items as item, idx (item.id)}
							<tr>
								<td class="px-3 py-2.5 text-center text-slate-500 tabular-nums">{idx + 1}</td>
								<td class="px-3 py-2.5 font-medium text-slate-900">{item.description || '-'}</td>
								<td class="px-3 py-2.5 text-right text-slate-700 tabular-nums">{item.qty}</td>
								<td class="px-3 py-2.5 text-center text-slate-600">{item.unit || '-'}</td>
								<td class="px-3 py-2.5 text-right text-slate-700 tabular-nums">{formatIDR(item.unitPrice)}</td>
								<td class="px-3 py-2.5 text-right font-semibold text-slate-900 tabular-nums">{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</section>

			<section class="print-avoid-break mt-5 grid grid-cols-12 gap-5">
				<div class="col-span-7 space-y-3">
					<div class="rounded-lg border border-slate-200 bg-slate-50/90 p-3">
						<p class="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Terbilang</p>
						<p class="mt-1 text-xs font-semibold italic text-slate-800">"{terbilangText}"</p>
					</div>
					{#if doc.notes}
						<div class="text-[11px] leading-relaxed text-slate-600">
							<p class="font-semibold text-slate-800">Catatan:</p>
							<p class="mt-0.5 whitespace-pre-line">{doc.notes}</p>
						</div>
					{/if}
				</div>
				<div class="col-span-5 space-y-2 rounded-lg border border-slate-200 bg-white/90 p-3.5 text-xs">
					<div class="flex justify-between text-slate-600"><span>Subtotal</span><span class="font-medium text-slate-900 tabular-nums">{formatIDR(totals.subtotal)}</span></div>
					{#if totals.discountAmount > 0}<div class="flex justify-between text-rose-700"><span>Diskon {doc.discountType === 'percent' ? `(${doc.discountValue}%)` : ''}</span><span class="font-medium tabular-nums">-{formatIDR(totals.discountAmount)}</span></div>{/if}
					{#if doc.taxEnabled}<div class="flex justify-between text-slate-600"><span>PPN ({doc.taxRate}%)</span><span class="font-medium text-slate-900 tabular-nums">{formatIDR(totals.taxAmount)}</span></div>{/if}
					<div class="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900"><span>Grand Total</span><span class="tabular-nums">{formatIDR(totals.grandTotal)}</span></div>
					{#if totals.dpAmount > 0}<div class="flex justify-between text-emerald-700"><span>Uang Muka (DP)</span><span class="font-medium tabular-nums">-{formatIDR(totals.dpAmount)}</span></div>{/if}
					<div class="mt-1 flex justify-between rounded-md px-3 py-2 text-sm font-bold {theme.bgSolid}"><span>{finalLabel}</span><span class="tabular-nums">{formatIDR(finalPayable)}</span></div>
				</div>
			</section>
		</div>

		<footer class="print-avoid-break relative z-10 mt-6 flex items-end justify-between gap-6 border-t border-slate-200 pt-5">
			<div class="flex flex-wrap items-start gap-4">
				<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={isA5 ? 72 : 88} />
				{#if doc.payment.enableBank && (doc.payment.bankName || doc.payment.accountNumber)}
					<div class="space-y-1 text-xs text-slate-600">
						<p class="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Transfer Bank</p>
						{#if doc.payment.bankName}<p class="font-semibold text-slate-900">{doc.payment.bankName}</p>{/if}
						{#if doc.payment.accountNumber}<p class="font-mono text-sm font-bold text-slate-900">{doc.payment.accountNumber}</p>{/if}
						{#if doc.payment.accountHolder}<p>a.n. {doc.payment.accountHolder}</p>{/if}
					</div>
				{/if}
			</div>
			<div class="min-w-[170px] text-center text-xs">
				<p class="text-slate-600">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
				{#if doc.signature.title}<p class="mt-0.5 text-[11px] text-slate-500">{doc.signature.title}</p>{/if}
				<div class="my-2 flex h-14 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="Tanda Tangan" class="max-h-14 max-w-[150px] object-contain" />{/if}</div>
				<p class="border-t border-slate-400 pt-1 font-bold text-slate-900">{doc.signature.name || 'Ahmad Fauzi'}</p>
			</div>
		</footer>
	{/if}
</div>
