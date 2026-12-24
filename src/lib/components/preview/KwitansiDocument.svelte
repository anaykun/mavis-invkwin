<script lang="ts">
	import type { InvoiceKwitansiDoc } from '#lib/types/document';
	import { formatIDR } from '#lib/utils/currency';
	import { terbilang } from '#lib/utils/terbilang';
	import { getThemePalette } from '#lib/utils/theme';
	import QrisVector from './QrisVector.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import StatusWatermark from './StatusWatermark.svelte';

	interface Props {
		doc: InvoiceKwitansiDoc;
	}

	let { doc }: Props = $props();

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

	let terbilangText = $derived(terbilang(doc.kwitansiAmount, { capitalize: true }));
	let isA5 = $derived(doc.paperSize === 'A5' || doc.paperSize === 'B5' || doc.paperSize === 'Half-A4');
	let theme = $derived(getThemePalette(doc.themeColor));
	let watermarkStatus = $derived((doc.statusDisplay ?? 'both') === 'badge' ? 'none' : doc.status);
	let badgeStatus = $derived((doc.statusDisplay ?? 'both') === 'background' ? 'none' : doc.status);
</script>

<div
	class="relative flex flex-1 flex-col justify-between bg-white text-slate-900 print:p-0 {isA5
		? 'p-5'
		: 'p-8'}"
	style="-webkit-print-color-adjust: exact; print-color-adjust: exact;"
>
	<StatusWatermark status={watermarkStatus} compact={isA5} />

	{#if doc.template === 'kwt-sidebar'}
		<!-- 2. SIDEBAR WARNA -->
		<div class="relative z-10 grid grid-cols-12 overflow-hidden rounded-xl border-2 {theme.borderAccent}">
			<div class="col-span-4 flex flex-col justify-between p-5 {theme.bgSolid}">
				<div>
					{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo" class="mb-3 h-12 w-12 rounded bg-white p-1 object-contain" />{/if}
					<p class="text-xs font-semibold uppercase tracking-widest opacity-80">Tanda Terima</p>
					<h1 class="mt-1 text-2xl font-black tracking-tight">KWITANSI</h1>
					<StatusBadge status={badgeStatus} inverted={true} />
					<p class="mt-2 font-mono text-[11px] opacity-90">{doc.id}</p>
					{#if doc.referenceInvoiceId}<p class="mt-1 text-[10px] opacity-80">Ref: {doc.referenceInvoiceId}</p>{/if}
				</div>
				<div class="mt-6 border-t border-white/20 pt-4 text-[11px]">
					<p class="font-bold">{doc.sender.name}</p>
					<p class="mt-0.5 opacity-85">{doc.sender.address}</p>
					<p class="mt-1 opacity-80">{doc.sender.phone}</p>
				</div>
			</div>
			<div class="col-span-8 flex flex-col justify-between bg-white/95 p-6 text-xs">
				<div class="space-y-3.5">
					<div><span class="text-[10px] font-bold text-slate-500 uppercase">Sudah Terima Dari</span><p class="text-sm font-bold">{doc.client.name || '-'}</p>{#if doc.client.address}<p class="text-slate-600">{doc.client.address}</p>{/if}</div>
					<div class="rounded-md border p-2.5 {theme.softBg} {theme.softBorder}"><span class="text-[10px] font-bold text-slate-500 uppercase">Uang Sejumlah</span><p class="mt-0.5 font-bold italic">"{terbilangText}"</p></div>
					<div><span class="text-[10px] font-bold text-slate-500 uppercase">Untuk Pembayaran</span><p class="mt-0.5 font-medium">{doc.kwitansiPurpose || '-'}</p></div>
				</div>
				<div class="print-avoid-break mt-6 flex items-end justify-between gap-4 border-t border-slate-200 pt-4">
					<div class="space-y-2">
						<div class="inline-block rounded-lg px-4 py-2 {theme.bgSolid}"><p class="text-[9px] uppercase opacity-80">Nominal</p><p class="text-lg font-extrabold tabular-nums">{formatIDR(doc.kwitansiAmount)}</p></div>
						<div class="flex items-center gap-3">
							<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={62} />
							{#if doc.payment.enableBank && doc.payment.accountNumber}<div class="text-[10px] text-slate-600"><p class="font-bold text-slate-900">{doc.payment.bankName}</p><p class="font-mono font-bold">{doc.payment.accountNumber}</p><p>a.n. {doc.payment.accountHolder}</p></div>{/if}
						</div>
					</div>
					<div class="min-w-[140px] text-center">
						<p class="text-slate-600">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
						<div class="my-1.5 flex h-12 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}</div>
						<p class="border-t border-slate-400 pt-1 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
					</div>
				</div>
			</div>
		</div>

	{:else if doc.template === 'kwt-bank'}
		<!-- 3. GAYA CEK / BANK -->
		<div class="relative z-10 border-2 p-6 {theme.borderAccent}">
			<div class="flex items-center justify-between border-b-2 border-slate-300 pb-3">
				<div class="flex items-center gap-3">
					{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo" class="h-10 w-10 object-contain" />{/if}
					<div><p class="text-sm font-bold uppercase">{doc.sender.name}</p><p class="text-[10px] text-slate-500">{doc.sender.address}</p></div>
				</div>
				<div class="text-right">
					<span class="font-mono text-xs font-bold text-slate-600">NO. {doc.id}</span>
					<div><StatusBadge status={badgeStatus} /></div>
				</div>
			</div>
			<div class="mt-4 flex items-center justify-between gap-4">
				<div><h1 class="text-xl font-black tracking-widest uppercase {theme.textAccent}">KWITANSI PEMBAYARAN</h1>{#if doc.referenceInvoiceId}<p class="text-[10px] text-slate-500">Ref. Invoice: {doc.referenceInvoiceId}</p>{/if}</div>
				<div class="rounded border-2 px-4 py-2 text-right {theme.borderAccent} {theme.softBg}">
					<span class="text-[9px] font-bold uppercase text-slate-500">Nominal (IDR)</span>
					<p class="text-xl font-black tabular-nums {theme.textAccent}">{formatIDR(doc.kwitansiAmount)}</p>
				</div>
			</div>
			<div class="mt-5 space-y-3 text-xs">
				<div class="flex gap-2 border-b border-slate-300 pb-1.5"><span class="w-36 font-semibold text-slate-600">Sudah Terima Dari :</span><span class="font-bold">{doc.client.name}</span></div>
				<div class="flex gap-2 border-b border-slate-300 pb-1.5"><span class="w-36 font-semibold text-slate-600">Terbilang :</span><span class="font-bold italic">"{terbilangText}"</span></div>
				<div class="flex gap-2 border-b border-slate-300 pb-1.5"><span class="w-36 font-semibold text-slate-600">Untuk Pembayaran :</span><span>{doc.kwitansiPurpose}</span></div>
			</div>
			<div class="print-avoid-break mt-6 flex items-end justify-between">
				<div class="flex items-center gap-3">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={64} />
					{#if doc.payment.enableBank && doc.payment.accountNumber}<div class="text-[10px] text-slate-600"><p class="font-bold">{doc.payment.bankName}</p><p class="font-mono font-bold">{doc.payment.accountNumber}</p><p>a.n. {doc.payment.accountHolder}</p></div>{/if}
				</div>
				<div class="min-w-[160px] text-center text-xs">
					<p>{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
					<div class="my-1.5 flex h-12 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}</div>
					<p class="border-t border-slate-400 pt-1 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
				</div>
			</div>
		</div>

	{:else if doc.template === 'kwt-modern'}
		<!-- 4. MODERN CLEAN -->
		<div class="relative z-10 border-t-8 pt-6 {theme.borderAccent}">
			<div class="flex items-start justify-between">
				<div>
					<h1 class="text-4xl font-light tracking-tight {theme.textAccent}">KWITANSI</h1>
					<StatusBadge status={badgeStatus} />
					<p class="mt-1 font-mono text-xs text-slate-500">{doc.id}</p>
				</div>
				<div class="text-right text-xs">
					<p class="font-bold">{doc.sender.name}</p>
					<p class="text-slate-500">{doc.sender.address}</p>
					<p class="text-slate-500">{doc.sender.phone}</p>
				</div>
			</div>
			<div class="mt-6 grid grid-cols-12 gap-4 border-y border-slate-200 py-5 text-xs">
				<div class="col-span-4 text-slate-500">Diterima Dari</div><div class="col-span-8 font-bold text-sm">{doc.client.name}</div>
				<div class="col-span-4 text-slate-500">Terbilang</div><div class="col-span-8 italic font-semibold">"{terbilangText}"</div>
				<div class="col-span-4 text-slate-500">Keperluan</div><div class="col-span-8">{doc.kwitansiPurpose}</div>
			</div>
			<div class="print-avoid-break mt-6 flex items-end justify-between">
				<div class="flex items-center gap-4">
					<div class="rounded-xl px-5 py-3 {theme.bgSolid}"><p class="text-[10px] opacity-80">TOTAL DITERIMA</p><p class="text-2xl font-black tabular-nums">{formatIDR(doc.kwitansiAmount)}</p></div>
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={70} />
				</div>
				<div class="text-right text-xs">
					<p class="text-slate-500">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
					<div class="my-1.5 flex h-12 justify-end">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}</div>
					<p class="font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
				</div>
			</div>
		</div>

	{:else if doc.template === 'kwt-voucher'}
		<!-- 5. VOUCHER KAS -->
		<div class="relative z-10 border-2 border-slate-800 text-xs">
			<div class="grid grid-cols-12 border-b-2 border-slate-800">
				<div class="col-span-8 border-r border-slate-800 p-3">
					<p class="font-bold uppercase">{doc.sender.name}</p>
					<p class="text-[10px] text-slate-600">{doc.sender.address}</p>
				</div>
				<div class="col-span-4 p-3 text-center {theme.softBg}">
					<p class="font-black tracking-wider {theme.textAccent}">VOUCHER KWITANSI</p>
					<StatusBadge status={badgeStatus} />
					<p class="mt-1 font-mono text-[10px]">{doc.id}</p>
				</div>
			</div>
			<div class="divide-y divide-slate-300">
				<div class="grid grid-cols-12"><div class="col-span-4 border-r border-slate-300 p-2.5 font-semibold bg-slate-50">Diterima Dari</div><div class="col-span-8 p-2.5 font-bold">{doc.client.name}</div></div>
				<div class="grid grid-cols-12"><div class="col-span-4 border-r border-slate-300 p-2.5 font-semibold bg-slate-50">Jumlah Angka</div><div class="col-span-8 p-2.5 text-base font-extrabold tabular-nums {theme.textAccent}">{formatIDR(doc.kwitansiAmount)}</div></div>
				<div class="grid grid-cols-12"><div class="col-span-4 border-r border-slate-300 p-2.5 font-semibold bg-slate-50">Terbilang</div><div class="col-span-8 p-2.5 italic font-semibold">"{terbilangText}"</div></div>
				<div class="grid grid-cols-12"><div class="col-span-4 border-r border-slate-300 p-2.5 font-semibold bg-slate-50">Keterangan</div><div class="col-span-8 p-2.5">{doc.kwitansiPurpose}</div></div>
			</div>
			<div class="print-avoid-break grid grid-cols-12 border-t-2 border-slate-800">
				<div class="col-span-7 flex items-center gap-3 border-r border-slate-800 p-3">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={60} />
					{#if doc.payment.enableBank && doc.payment.accountNumber}<div class="text-[10px]"><p class="font-bold">{doc.payment.bankName}</p><p class="font-mono">{doc.payment.accountNumber}</p><p>a.n. {doc.payment.accountHolder}</p></div>{/if}
				</div>
				<div class="col-span-5 p-3 text-center">
					<p class="text-[10px]">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
					<div class="my-1 flex h-10 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-10 object-contain" />{/if}</div>
					<p class="border-t border-slate-400 pt-0.5 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p>
				</div>
			</div>
		</div>

	{:else if doc.template === 'kwt-banner'}
		<!-- 6. BANNER RESMI -->
		<div class="relative z-10 overflow-hidden rounded-xl border border-slate-300">
			<header class="px-6 py-5 text-center {theme.bgSolid}">
				<h2 class="text-base font-bold uppercase">{doc.sender.name}</h2>
				<p class="text-[11px] opacity-85">{doc.sender.address}</p>
				<h1 class="mt-2 text-2xl font-black tracking-widest">KWITANSI</h1>
				<StatusBadge status={badgeStatus} inverted={true} />
				<p class="mt-1 font-mono text-xs opacity-90">{doc.id}</p>
			</header>
			<div class="space-y-3 p-6 text-xs">
				<div class="flex justify-between border-b pb-2"><span class="text-slate-500">Sudah Terima Dari</span><span class="font-bold">{doc.client.name}</span></div>
				<div class="rounded border p-3 text-center {theme.softBg} {theme.softBorder}"><p class="text-[10px] uppercase text-slate-500">Terbilang</p><p class="font-bold italic">"{terbilangText}"</p></div>
				<div class="flex justify-between border-b pb-2"><span class="text-slate-500">Untuk Pembayaran</span><span class="font-medium text-right max-w-sm">{doc.kwitansiPurpose}</span></div>
				<div class="print-avoid-break flex items-end justify-between pt-4">
					<div class="flex items-center gap-3">
						<div class="rounded-lg px-4 py-2 {theme.bgSolid}"><p class="text-[9px] opacity-80">NOMINAL</p><p class="text-xl font-black tabular-nums">{formatIDR(doc.kwitansiAmount)}</p></div>
						<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={64} />
					</div>
					<div class="min-w-[140px] text-center"><p>{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p><div class="my-1.5 flex h-12 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}</div><p class="border-t border-slate-400 pt-1 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p></div>
				</div>
			</div>
		</div>

	{:else if doc.template === 'kwt-double'}
		<!-- 7. BINGKAI GANDA -->
		<div class="relative z-10 border-4 border-double p-6 {theme.borderAccent}">
			<div class="flex justify-between border-b-2 border-slate-300 pb-4">
				<div><h2 class="text-lg font-bold">{doc.sender.name}</h2><p class="text-xs text-slate-600">{doc.sender.address}</p></div>
				<div class="text-right"><h1 class="text-2xl font-serif font-bold {theme.textAccent}">KWITANSI</h1><StatusBadge status={badgeStatus} /><p class="mt-1 font-mono text-xs">{doc.id}</p></div>
			</div>
			<div class="my-5 space-y-3 text-xs">
				<p><span class="inline-block w-36 text-slate-600">Sudah Terima Dari</span>: <strong class="text-sm">{doc.client.name}</strong></p>
				<p><span class="inline-block w-36 text-slate-600">Uang Sejumlah</span>: <em class="font-bold">"{terbilangText}"</em></p>
				<p><span class="inline-block w-36 text-slate-600">Untuk Pembayaran</span>: <span>{doc.kwitansiPurpose}</span></p>
			</div>
			<div class="print-avoid-break flex items-end justify-between border-t-2 border-slate-300 pt-4">
				<div class="flex items-center gap-3">
					<div class="border-2 border-double px-4 py-2 {theme.borderAccent}"><p class="text-lg font-black tabular-nums {theme.textAccent}">{formatIDR(doc.kwitansiAmount)}</p></div>
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={64} />
				</div>
				<div class="min-w-[150px] text-center text-xs"><p>{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p><div class="my-1.5 flex h-12 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}</div><p class="border-t border-slate-400 pt-1 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p></div>
			</div>
		</div>

	{:else if doc.template === 'kwt-minimal'}
		<!-- 8. MINIMALIS EKSEKUTIF -->
		<div class="relative z-10 p-4">
			<div class="flex justify-between items-baseline">
				<div><h1 class="text-3xl font-bold tracking-tight {theme.textAccent}">Kwitansi</h1><StatusBadge status={badgeStatus} /></div>
				<p class="font-mono text-xs text-slate-500">{doc.id}</p>
			</div>
			<p class="mt-1 text-xs text-slate-500">{doc.sender.name} · {doc.sender.phone}</p>
			<div class="my-8 space-y-4 text-sm">
				<p class="text-slate-600">Telah diterima dari <strong class="text-slate-900">{doc.client.name}</strong> uang sejumlah:</p>
				<p class="border-l-4 pl-4 text-base font-bold italic {theme.borderAccent}">"{terbilangText}"</p>
				<p class="text-xs text-slate-600">Untuk keperluan: <span class="text-slate-900 font-medium">{doc.kwitansiPurpose}</span></p>
			</div>
			<div class="print-avoid-break flex items-end justify-between border-t border-slate-200 pt-5">
				<div class="flex items-center gap-4">
					<div><p class="text-[10px] uppercase text-slate-400">Nominal</p><p class="text-2xl font-black tabular-nums {theme.textAccent}">{formatIDR(doc.kwitansiAmount)}</p></div>
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={64} />
				</div>
				<div class="text-right text-xs"><p class="text-slate-500">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p><div class="my-1.5 flex h-12 justify-end">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-12 object-contain" />{/if}</div><p class="font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p></div>
			</div>
		</div>

	{:else if doc.template === 'kwt-compact'}
		<!-- 9. COMPACT HALF-PAGE -->
		<div class="relative z-10 rounded-lg border p-4 text-[11px] {theme.borderAccent}">
			<div class="flex items-center justify-between border-b pb-2">
				<div><p class="font-bold">{doc.sender.name}</p><p class="text-[10px] text-slate-500">{doc.sender.phone}</p></div>
				<div class="text-right"><span class="text-lg font-black {theme.textAccent}">KWITANSI</span> <StatusBadge status={badgeStatus} /><p class="font-mono text-[10px]">{doc.id}</p></div>
			</div>
			<div class="mt-3 space-y-1.5">
				<p><strong>Dari:</strong> {doc.client.name}</p>
				<p><strong>Sejumlah:</strong> <em class="font-semibold">"{terbilangText}"</em></p>
				<p><strong>Guna:</strong> {doc.kwitansiPurpose}</p>
			</div>
			<div class="print-avoid-break mt-4 flex items-end justify-between border-t pt-3">
				<div class="flex items-center gap-3">
					<span class="rounded px-3 py-1.5 text-sm font-black {theme.bgSolid}">{formatIDR(doc.kwitansiAmount)}</span>
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={52} />
				</div>
				<div class="text-center"><p class="text-[10px]">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p><p class="mt-6 border-t border-slate-400 pt-0.5 font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p></div>
			</div>
		</div>

	{:else if doc.template === 'kwt-cards'}
		<!-- 10. MODULAR CARDS -->
		<div class="relative z-10 space-y-3 text-xs">
			<div class="flex items-center justify-between rounded-2xl border p-4 {theme.softBg} {theme.softBorder}">
				<div><h2 class="text-base font-bold">{doc.sender.name}</h2><p class="text-[11px] text-slate-600">{doc.sender.address}</p></div>
				<div class="text-right"><h1 class="text-2xl font-black {theme.textAccent}">KWITANSI</h1><StatusBadge status={badgeStatus} /><p class="mt-1 font-mono text-[10px]">{doc.id}</p></div>
			</div>
			<div class="grid grid-cols-2 gap-3">
				<div class="rounded-2xl border border-slate-200 p-4"><p class="text-[10px] font-bold uppercase text-slate-400">Sudah Terima Dari</p><p class="mt-1 text-sm font-bold">{doc.client.name}</p></div>
				<div class="rounded-2xl border border-slate-200 p-4 text-right"><p class="text-[10px] font-bold uppercase text-slate-400">Nominal Diterima</p><p class="mt-1 text-xl font-black {theme.textAccent}">{formatIDR(doc.kwitansiAmount)}</p></div>
			</div>
			<div class="rounded-2xl border border-slate-200 p-4 space-y-2">
				<p><strong class="text-slate-500">Terbilang:</strong> <em class="font-semibold">"{terbilangText}"</em></p>
				<p><strong class="text-slate-500">Untuk Pembayaran:</strong> {doc.kwitansiPurpose}</p>
			</div>
			<div class="print-avoid-break flex items-end justify-between rounded-2xl border border-slate-200 p-4">
				<div class="flex items-center gap-3">
					<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={64} />
					{#if doc.payment.enableBank && doc.payment.accountNumber}<div class="text-[11px]"><p class="font-bold">{doc.payment.bankName}</p><p class="font-mono">{doc.payment.accountNumber}</p></div>{/if}
				</div>
				<div class="text-center"><p class="text-[11px] text-slate-500">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p><div class="my-1 flex h-10 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="TTD" class="max-h-10 object-contain" />{/if}</div><p class="font-bold">{doc.signature.name || 'Ahmad Fauzi'}</p></div>
			</div>
		</div>

	{:else}
		<!-- 1. KWITANSI KLASIK (Default kwt-classic) -->
		<div class="relative z-10 rounded-xl border-2 p-6 {theme.borderAccent}">
			<header class="flex items-start justify-between gap-6 border-b-2 border-slate-200 pb-5">
				<div class="flex items-start gap-4">
					{#if doc.logoDataUrl}<img src={doc.logoDataUrl} alt="Logo Perusahaan" class="h-14 w-14 shrink-0 rounded-md object-contain" />{/if}
					<div class="space-y-1">
						<h2 class="text-lg font-bold tracking-tight text-slate-900">{doc.sender.name || 'Nama Usaha / Penerima'}</h2>
						{#if doc.sender.address}<p class="max-w-xs text-xs leading-relaxed whitespace-pre-line text-slate-600">{doc.sender.address}</p>{/if}
						<div class="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
							{#if doc.sender.phone}<span>Telp: {doc.sender.phone}</span>{/if}
							{#if doc.sender.email}<span>Email: {doc.sender.email}</span>{/if}
						</div>
					</div>
				</div>
				<div class="text-right">
					<h1 class="text-3xl font-extrabold tracking-tight {theme.textAccent}">KWITANSI</h1>
					<StatusBadge status={badgeStatus} />
					<p class="mt-1 font-mono text-xs font-semibold">{doc.id}</p>
					{#if doc.referenceInvoiceId}<p class="mt-1 text-[11px] text-slate-500">Ref. Invoice: <span class="font-mono font-medium text-slate-800">{doc.referenceInvoiceId}</span></p>{/if}
				</div>
			</header>

			<section class="mt-5 space-y-4 text-xs">
				<div class="grid grid-cols-12 items-baseline gap-3 border-b border-dashed border-slate-200 pb-3">
					<span class="col-span-4 font-semibold text-slate-600">Sudah Terima Dari</span>
					<div class="col-span-8"><p class="text-sm font-bold text-slate-900">{doc.client.name || '-'}</p>{#if doc.client.address}<p class="mt-0.5 text-slate-600">{doc.client.address}</p>{/if}</div>
				</div>
				<div class="grid grid-cols-12 items-center gap-3 border-b border-dashed border-slate-200 pb-3">
					<span class="col-span-4 font-semibold text-slate-600">Uang Sejumlah</span>
					<div class="col-span-8 rounded-md border px-3 py-2 {theme.softBg} {theme.softBorder}"><p class="text-sm font-bold italic text-slate-900">"{terbilangText}"</p></div>
				</div>
				<div class="grid grid-cols-12 items-baseline gap-3 border-b border-dashed border-slate-200 pb-3">
					<span class="col-span-4 font-semibold text-slate-600">Untuk Pembayaran</span>
					<div class="col-span-8"><p class="leading-relaxed whitespace-pre-line font-medium text-slate-900">{doc.kwitansiPurpose || '-'}</p></div>
				</div>
				{#if doc.notes}
					<div class="grid grid-cols-12 items-baseline gap-3"><span class="col-span-4 font-semibold text-slate-600">Catatan</span><p class="col-span-8 whitespace-pre-line text-slate-600">{doc.notes}</p></div>
				{/if}
			</section>

			<footer class="print-avoid-break mt-7 flex items-end justify-between gap-6 border-t-2 border-slate-200 pt-5">
				<div class="space-y-4">
					<div class="inline-block rounded-lg px-5 py-3 {theme.bgSolid}">
						<p class="text-[10px] font-semibold tracking-wider uppercase opacity-80">Jumlah Diterima</p>
						<p class="mt-0.5 text-2xl font-extrabold tracking-tight tabular-nums">{formatIDR(doc.kwitansiAmount)}</p>
					</div>
					<div class="flex flex-wrap items-center gap-4">
						<QrisVector enabled={doc.payment.enableQris} mode={doc.payment.qrisMode} payload={doc.payment.qrisPayload} imageDataUrl={doc.payment.qrisImageDataUrl} size={76} />
						{#if doc.payment.enableBank && (doc.payment.bankName || doc.payment.accountNumber)}
							<div class="text-[11px] text-slate-600">
								<p class="font-semibold text-slate-800">{doc.payment.bankName}</p>
								<p class="font-mono font-bold text-slate-900">{doc.payment.accountNumber}</p>
								{#if doc.payment.accountHolder}<p>a.n. {doc.payment.accountHolder}</p>{/if}
							</div>
						{/if}
					</div>
				</div>
				<div class="min-w-[170px] text-center text-xs">
					<p class="text-slate-600">{doc.signature.city || 'Jakarta'}, {formatDateID(doc.issueDate)}</p>
					{#if doc.signature.title}<p class="mt-0.5 text-[11px] text-slate-500">{doc.signature.title}</p>{/if}
					<div class="my-2 flex h-14 items-center justify-center">{#if doc.signature.imageDataUrl}<img src={doc.signature.imageDataUrl} alt="Tanda Tangan" class="max-h-14 max-w-[150px] object-contain" />{/if}</div>
					<p class="border-t border-slate-400 pt-1 font-bold text-slate-900">{doc.signature.name || 'Ahmad Fauzi'}</p>
				</div>
			</footer>
		</div>
	{/if}
</div>
