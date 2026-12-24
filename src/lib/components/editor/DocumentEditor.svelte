<script lang="ts">
	import {
		Building2,
		Copy,
		FileCheck2,
		ImagePlus,
		LayoutTemplate,
		Plus,
		QrCode,
		RefreshCw,
		Save,
		Trash2,
		UserCheck,
		Wallet,
		Wand2
	} from 'lucide-svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Input from '#lib/components/ui/Input.svelte';
	import Label from '#lib/components/ui/Label.svelte';
	import Separator from '#lib/components/ui/Separator.svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import Textarea from '#lib/components/ui/Textarea.svelte';
	import { docStore } from '#lib/stores/document.svelte';
	import type { DocumentStatus, DocumentType, ThemeColor } from '#lib/types/document';
	import { calculateLineTotal, formatIDR } from '#lib/utils/currency';
	import { decodeQrFromDataUrl, rasterDataUrlToSvg } from '#lib/utils/image-to-svg';
	import { getPaperSizesFor, getTemplatesForType, STATUS_BY_TYPE } from '#lib/utils/templates';
	import { terbilang } from '#lib/utils/terbilang';

	let qrisResolutionWarning = $state<string>('');
	let convertingTarget = $state<'logo' | 'qris' | 'signature' | null>(null);

	async function convertLogoToSvg() {
		if (!docStore.doc.logoDataUrl) return;
		convertingTarget = 'logo';
		try {
			docStore.doc.logoDataUrl = await rasterDataUrlToSvg(docStore.doc.logoDataUrl, { maxDim: 220 });
			docStore.persistActive();
			docStore.notify('Logo berhasil dikonversi ke SVG vektor!');
		} finally {
			convertingTarget = null;
		}
	}

	async function convertSignatureToSvg() {
		if (!docStore.doc.signature.imageDataUrl) return;
		convertingTarget = 'signature';
		try {
			docStore.doc.signature.imageDataUrl = await rasterDataUrlToSvg(
				docStore.doc.signature.imageDataUrl,
				{ maxDim: 260, threshold: 175 }
			);
			docStore.persistActive();
			docStore.notify('Tanda tangan dikonversi ke SVG transparan!');
		} finally {
			convertingTarget = null;
		}
	}

	async function convertQrisImageToSvg(url = docStore.doc.payment.qrisImageDataUrl) {
		if (!url) return;
		convertingTarget = 'qris';
		try {
			const payload = await decodeQrFromDataUrl(url);
			if (payload) {
				docStore.doc.payment.qrisPayload = payload;
				docStore.doc.payment.qrisMode = 'generate';
				qrisResolutionWarning = '';
				docStore.persistActive();
				docStore.notify('QRIS berhasil di-decode menjadi SVG vektor tajam!');
			} else {
				docStore.doc.payment.qrisImageDataUrl = await rasterDataUrlToSvg(url, {
					maxDim: 240,
					threshold: 150
				});
				docStore.persistActive();
				docStore.notify('QR tidak terbaca sebagai string; gambar di-trace ke SVG.');
			}
		} finally {
			convertingTarget = null;
		}
	}

	function handleImageUpload(
		event: Event,
		onLoad: (dataUrl: string) => void,
		checkResolution = false
	) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = () => {
			const dataUrl = String(reader.result ?? '');
			if (checkResolution && !file.type.includes('svg')) {
				const img = new Image();
				img.onload = () => {
					qrisResolutionWarning =
						img.width < 300 || img.height < 300
							? `Resolusi gambar QRIS (${img.width}x${img.height}px) cukup rendah; disarankan >= 300px atau gunakan mode Generate SVG agar cetak PDF tetap tajam.`
							: '';
				};
				img.src = dataUrl;
			} else if (checkResolution) {
				qrisResolutionWarning = '';
			}
			onLoad(dataUrl);
			docStore.persistActive();
		};
		reader.readAsDataURL(file);
		input.value = '';
	}

	const DOC_TYPES: { value: DocumentType; label: string }[] = [
		{ value: 'invoice', label: 'Invoice' },
		{ value: 'kwitansi', label: 'Kwitansi' },
		{ value: 'struk', label: 'Struk' }
	];

	const THEME_COLORS: { value: ThemeColor; label: string; swatch: string }[] = [
		{ value: 'slate', label: 'Slate', swatch: 'bg-slate-900' },
		{ value: 'indigo', label: 'Indigo', swatch: 'bg-indigo-700' },
		{ value: 'emerald', label: 'Emerald', swatch: 'bg-emerald-700' },
		{ value: 'rose', label: 'Rose', swatch: 'bg-rose-700' },
		{ value: 'amber', label: 'Amber', swatch: 'bg-amber-700' }
	];

	const ALL_STATUS_OPTIONS: { value: DocumentStatus; label: string }[] = [
		{ value: 'none', label: 'Tanpa Stempel (Kosong)' },
		{ value: 'paid', label: 'PAID / LUNAS' },
		{ value: 'unpaid', label: 'UNPAID / BELUM BAYAR' },
		{ value: 'dp', label: 'DP PAID / UANG MUKA' },
		{ value: 'overdue', label: 'OVERDUE / JATUH TEMPO' },
		{ value: 'draft', label: 'DRAFT' }
	];

	let templateOptions = $derived(getTemplatesForType(docStore.doc.type));
	let paperSizeOptions = $derived(
		getPaperSizesFor(docStore.doc.type, docStore.doc.template)
	);

	let statusOptions = $derived(
		ALL_STATUS_OPTIONS.filter((opt) => STATUS_BY_TYPE[docStore.doc.type].includes(opt.value))
	);
</script>

<div class="space-y-4 pb-20 lg:pb-6">
	<!-- 1. Tipe, Template, Ukuran Kertas & Identitas Dokumen -->
	<Card class="p-4 sm:p-5">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div class="inline-flex flex-wrap rounded-lg border border-border bg-muted p-1">
				{#each DOC_TYPES as dt (dt.value)}
					<button
						type="button"
						onclick={() => docStore.switchType(dt.value)}
						class="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer {docStore
							.doc.type === dt.value
							? 'bg-background text-foreground shadow-xs'
							: 'text-muted-foreground hover:text-foreground'}"
					>
						<span>{dt.label}</span>
					</button>
				{/each}
			</div>

			{#if docStore.doc.type === 'invoice'}
				<Button
					variant="outline"
					size="sm"
					onclick={() => docStore.createKwitansiFromCurrentInvoice('due')}
					title="Salin data invoice ini menjadi Kwitansi"
				>
					<FileCheck2 class="size-3.5" />
					Buat Kwitansi
				</Button>
			{/if}
		</div>

		<!-- Layout Template, Tema Warna & Ukuran Kertas -->
		<div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
			<div>
				<div class="flex items-center gap-1.5">
					<LayoutTemplate class="size-3.5 text-primary" />
					<Label>Template {docStore.doc.type.toUpperCase()} (10 Pilihan)</Label>
				</div>
				<select
					value={docStore.doc.template}
					onchange={(e) => docStore.setTemplate(e.currentTarget.value)}
					class="mt-1.5 flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs font-medium shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{#each templateOptions as tpl (tpl.id)}
						<option value={tpl.id}>{tpl.label} — {tpl.description}</option>
					{/each}
				</select>
			</div>

			<div>
				<Label for="paper-size">Ukuran Kertas Cetak ({paperSizeOptions.length} Pilihan)</Label>
				<select
					id="paper-size"
					bind:value={docStore.doc.paperSize}
					onchange={() => docStore.persistActive()}
					class="mt-1.5 flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs font-medium shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{#each paperSizeOptions as ps (ps.id)}
						<option value={ps.id}>{ps.label}</option>
					{/each}
				</select>
			</div>

			<div class="sm:col-span-2">
				<Label>Tema Warna Dokumen</Label>
				<div class="mt-1.5 flex flex-wrap gap-2">
					{#each THEME_COLORS as tc (tc.value)}
						<button
							type="button"
							onclick={() => docStore.setThemeColor(tc.value)}
							class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all cursor-pointer {docStore
								.doc.themeColor === tc.value
								? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary'
								: 'border-border bg-background text-muted-foreground hover:text-foreground'}"
						>
							<span class="h-3 w-3 rounded-full {tc.swatch}"></span>
							<span>{tc.label}</span>
						</button>
					{/each}
				</div>
			</div>
		</div>

		<Separator class="my-4" />

		<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
			<div class="sm:col-span-2">
				<Label for="doc-id">Nomor Dokumen</Label>
				<div class="mt-1.5 flex gap-2">
					<Input
						id="doc-id"
						bind:value={docStore.doc.id}
						oninput={() => docStore.persistActive()}
						class="font-mono text-xs"
					/>
					<Button
						variant="outline"
						size="icon"
						onclick={() => docStore.regenerateId()}
						title="Generate ID Baru"
					>
						<RefreshCw class="size-4" />
					</Button>
				</div>
			</div>

			<div>
				<Label for="issue-date">Tanggal Terbit</Label>
				<Input
					id="issue-date"
					type="date"
					bind:value={docStore.doc.issueDate}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>

			{#if docStore.doc.type === 'invoice'}
				<div>
					<Label for="due-date">Jatuh Tempo</Label>
					<Input
						id="due-date"
						type="date"
						bind:value={docStore.doc.dueDate}
						oninput={() => docStore.persistActive()}
						class="mt-1.5"
					/>
				</div>
			{:else if docStore.doc.type === 'kwitansi'}
				<div>
					<Label for="ref-invoice">Referensi No. Invoice (Opsional)</Label>
					<Input
						id="ref-invoice"
						placeholder="INV..."
						bind:value={docStore.doc.referenceInvoiceId}
						oninput={() => docStore.persistActive()}
						class="mt-1.5 font-mono text-xs"
					/>
				</div>
			{/if}

			<div class="sm:col-span-2">
				<Label for="doc-status">Status Pembayaran / Watermark</Label>
				<select
					id="doc-status"
					bind:value={docStore.doc.status}
					onchange={() => docStore.persistActive()}
					class="mt-1.5 flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{#each statusOptions as opt (opt.value)}
						<option value={opt.value}>{opt.label}</option>
					{/each}
				</select>
			</div>

			{#if docStore.doc.status !== 'none' && docStore.doc.type !== 'struk'}
				<div class="sm:col-span-2">
					<Label>Tampilan Watermark / Status</Label>
					<div class="mt-1.5 grid grid-cols-3 gap-1.5 rounded-lg border border-border bg-muted/50 p-1">
						<button
							type="button"
							onclick={() => {
								docStore.doc.statusDisplay = 'both';
								docStore.persistActive();
							}}
							class="rounded-md py-1.5 text-xs font-medium transition-all cursor-pointer {(docStore
								.doc.statusDisplay ?? 'both') === 'both'
								? 'bg-background text-foreground shadow-xs'
								: 'text-muted-foreground hover:text-foreground'}"
						>
							Keduanya
						</button>
						<button
							type="button"
							onclick={() => {
								docStore.doc.statusDisplay = 'background';
								docStore.persistActive();
							}}
							class="rounded-md py-1.5 text-xs font-medium transition-all cursor-pointer {docStore
								.doc.statusDisplay === 'background'
								? 'bg-background text-foreground shadow-xs'
								: 'text-muted-foreground hover:text-foreground'}"
						>
							Background Saja
						</button>
						<button
							type="button"
							onclick={() => {
								docStore.doc.statusDisplay = 'badge';
								docStore.persistActive();
							}}
							class="rounded-md py-1.5 text-xs font-medium transition-all cursor-pointer {docStore
								.doc.statusDisplay === 'badge'
								? 'bg-background text-foreground shadow-xs'
								: 'text-muted-foreground hover:text-foreground'}"
						>
							Badge Saja
						</button>
					</div>
				</div>
			{/if}
		</div>
	</Card>

	<!-- 2. Pengirim & Klien -->
	<Card class="p-4 sm:p-5">
		<div class="flex items-center justify-between gap-2">
			<div class="flex items-center gap-2">
				<Building2 class="size-4 text-primary" />
				<h3 class="text-sm font-semibold">Data Pengirim (Usaha Anda)</h3>
			</div>
			<Button
				variant="ghost"
				size="sm"
				onclick={() => docStore.saveProfileFromCurrentDoc()}
				title="Simpan info pengirim, rekening, QRIS & tanda tangan sebagai default"
			>
				<Save class="size-3.5" />
				Simpan Profil
			</Button>
		</div>

		<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
			<div class="sm:col-span-2">
				<Label for="sender-name">Nama Usaha / Pengirim</Label>
				<Input
					id="sender-name"
					bind:value={docStore.doc.sender.name}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
			<div class="sm:col-span-2">
				<Label for="sender-address">Alamat</Label>
				<Textarea
					id="sender-address"
					bind:value={docStore.doc.sender.address}
					oninput={() => docStore.persistActive()}
					class="mt-1.5 min-h-[58px]"
				/>
			</div>
			<div>
				<Label for="sender-phone">Telepon / WhatsApp</Label>
				<Input
					id="sender-phone"
					bind:value={docStore.doc.sender.phone}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
			<div>
				<Label for="sender-email">Email</Label>
				<Input
					id="sender-email"
					type="email"
					bind:value={docStore.doc.sender.email}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
			<div>
				<Label for="sender-npwp">NPWP (Opsional)</Label>
				<Input
					id="sender-npwp"
					bind:value={docStore.doc.sender.npwp}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
			<div>
				<Label for="logo-upload">Logo Usaha</Label>
				<div class="mt-1.5 flex items-center gap-2">
					<label
						class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 text-xs font-medium shadow-xs hover:bg-accent"
					>
						<ImagePlus class="size-3.5" />
						<span>{docStore.doc.logoDataUrl ? 'Ganti Logo' : 'Upload Logo'}</span>
						<input
							id="logo-upload"
							type="file"
							accept="image/*"
							class="hidden"
							onchange={(e) =>
								handleImageUpload(e, (url) => {
									docStore.doc.logoDataUrl = url;
								})}
						/>
					</label>
					{#if docStore.doc.logoDataUrl}
						{#if !docStore.doc.logoDataUrl.startsWith('data:image/svg+xml')}
							<Button
								variant="outline"
								size="sm"
								onclick={convertLogoToSvg}
								disabled={convertingTarget === 'logo'}
								title="Konversi logo monokrom ke SVG vektor transparan"
							>
								<Wand2 class="size-3.5" />
								{convertingTarget === 'logo' ? 'Proses...' : 'Ke SVG'}
							</Button>
						{/if}
						<Button
							variant="ghost"
							size="sm"
							onclick={() => {
								docStore.doc.logoDataUrl = '';
								docStore.persistActive();
							}}
						>
							Hapus
						</Button>
					{/if}
				</div>
			</div>
		</div>

		<Separator class="my-5" />

		<div class="flex items-center gap-2">
			<UserCheck class="size-4 text-primary" />
			<h3 class="text-sm font-semibold">
				{docStore.doc.type === 'kwitansi' ? 'Sudah Terima Dari' : 'Data Klien / Pelanggan'}
			</h3>
		</div>

		<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
			<div class="sm:col-span-2">
				<Label for="client-name">Nama Klien / Perusahaan</Label>
				<Input
					id="client-name"
					bind:value={docStore.doc.client.name}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
			<div class="sm:col-span-2">
				<Label for="client-address">Alamat Klien</Label>
				<Textarea
					id="client-address"
					bind:value={docStore.doc.client.address}
					oninput={() => docStore.persistActive()}
					class="mt-1.5 min-h-[58px]"
				/>
			</div>
			<div>
				<Label for="client-phone">Telepon</Label>
				<Input
					id="client-phone"
					bind:value={docStore.doc.client.phone}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
			<div>
				<Label for="client-email">Email</Label>
				<Input
					id="client-email"
					type="email"
					bind:value={docStore.doc.client.email}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
		</div>
	</Card>

	<!-- 3. Rincian Item (Invoice, Nota, Struk) atau Detail Kwitansi -->
	{#if docStore.doc.type !== 'kwitansi'}
		<Card class="p-4 sm:p-5">
			<div class="flex items-center justify-between gap-2">
				<h3 class="text-sm font-semibold">Daftar Item / Barang / Jasa</h3>
				<Button size="sm" onclick={() => docStore.addItem()}>
					<Plus class="size-3.5" />
					Tambah Item
				</Button>
			</div>

			<div class="mt-3 space-y-3">
				{#each docStore.doc.items as item, idx (item.id)}
					<div class="rounded-lg border border-border bg-muted/30 p-3">
						<div class="mb-2 flex items-center justify-between gap-2">
							<Badge variant="secondary">Item #{idx + 1}</Badge>
							<div class="flex items-center gap-1">
								<span class="mr-2 text-xs font-semibold tabular-nums">
									{formatIDR(calculateLineTotal(item.qty, item.unitPrice))}
								</span>
								<Button
									variant="ghost"
									size="icon"
									class="h-7 w-7"
									onclick={() => docStore.duplicateItem(item.id)}
									title="Duplikat item"
								>
									<Copy class="size-3.5" />
								</Button>
								<Button
									variant="ghost"
									size="icon"
									class="h-7 w-7 text-destructive hover:text-destructive"
									onclick={() => docStore.removeItem(item.id)}
									title="Hapus item"
								>
									<Trash2 class="size-3.5" />
								</Button>
							</div>
						</div>

						<div class="grid grid-cols-12 gap-2.5">
							<div class="col-span-12">
								<Label>Deskripsi</Label>
								<Input
									placeholder="Contoh: Jasa Desain UI/UX"
									bind:value={item.description}
									oninput={() => docStore.persistActive()}
									class="mt-1"
								/>
							</div>
							<div class="col-span-4 sm:col-span-3">
								<Label>Qty</Label>
								<Input
									type="number"
									min="0"
									step="1"
									bind:value={item.qty}
									oninput={() => docStore.persistActive()}
									class="mt-1"
								/>
							</div>
							<div class="col-span-4 sm:col-span-3">
								<Label>Satuan</Label>
								<Input
									placeholder="pcs / paket"
									bind:value={item.unit}
									oninput={() => docStore.persistActive()}
									class="mt-1"
								/>
							</div>
							<div class="col-span-12 sm:col-span-6">
								<Label>Harga Satuan (Rp)</Label>
								<Input
									type="number"
									min="0"
									step="1000"
									bind:value={item.unitPrice}
									oninput={() => docStore.persistActive()}
									class="mt-1"
								/>
							</div>
						</div>
					</div>
				{/each}
			</div>

			<Separator class="my-4" />

			<!-- Diskon, Pajak, DP / Cash Paid -->
			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div>
					<Label>Diskon</Label>
					<div class="mt-1.5 flex gap-2">
						<select
							bind:value={docStore.doc.discountType}
							onchange={() => docStore.persistActive()}
							class="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-medium shadow-xs"
						>
							<option value="percent">%</option>
							<option value="nominal">Rp</option>
						</select>
						<Input
							type="number"
							min="0"
							bind:value={docStore.doc.discountValue}
							oninput={() => docStore.persistActive()}
						/>
					</div>
				</div>

				{#if docStore.doc.type === 'struk'}
					<div>
						<Label for="struk-method">Metode Pembayaran Struk</Label>
						<select
							id="struk-method"
							bind:value={docStore.doc.payment.paymentMethod}
							onchange={() => docStore.persistActive()}
							class="mt-1.5 flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
						>
							<option value="Tunai">Tunai</option>
							<option value="QRIS">QRIS</option>
							<option value="Transfer Bank">Transfer Bank</option>
							<option value="Debit / Kartu">Debit / Kartu</option>
						</select>
					</div>
					<div>
						<Label for="cash-paid">Nominal Bayar (Rp, 0 = Uang Pas)</Label>
						<Input
							id="cash-paid"
							type="number"
							min="0"
							step="1000"
							bind:value={docStore.doc.payment.cashPaid}
							oninput={() => docStore.persistActive()}
							class="mt-1.5"
						/>
					</div>
				{:else}
					<div>
						<Label for="dp-amount">Uang Muka / DP (Rp)</Label>
						<Input
							id="dp-amount"
							type="number"
							min="0"
							step="10000"
							bind:value={docStore.doc.dpAmount}
							oninput={() => docStore.persistActive()}
							class="mt-1.5"
						/>
					</div>
				{/if}

				<div class="flex items-center justify-between rounded-lg border border-border p-3 sm:col-span-2">
					<div class="flex items-center gap-3">
						<Switch
							id="tax-switch"
							bind:checked={docStore.doc.taxEnabled}
							onchange={() => docStore.persistActive()}
						/>
						<div>
							<Label for="tax-switch" class="text-sm font-medium">Aktifkan Pajak (PPN)</Label>
							<p class="text-[11px] text-muted-foreground">Dihitung dari DPP (Subtotal - Diskon)</p>
						</div>
					</div>

					{#if docStore.doc.taxEnabled}
						<div class="flex items-center gap-1.5">
							<Input
								type="number"
								min="0"
								max="100"
								step="0.5"
								bind:value={docStore.doc.taxRate}
								oninput={() => docStore.persistActive()}
								class="w-20 text-right"
							/>
							<span class="text-xs font-medium text-muted-foreground">%</span>
						</div>
					{/if}
				</div>
			</div>
		</Card>
	{:else}
		<Card class="p-4 sm:p-5">
			<h3 class="text-sm font-semibold">Detail Pembayaran Kwitansi</h3>
			<div class="mt-3 space-y-3">
				<div>
					<Label for="kwt-amount">Nominal Diterima (Rp)</Label>
					<Input
						id="kwt-amount"
						type="number"
						min="0"
						step="1000"
						bind:value={docStore.doc.kwitansiAmount}
						oninput={() => docStore.persistActive()}
						class="mt-1.5 text-base font-semibold"
					/>
					<p class="mt-1.5 rounded-md bg-muted/60 px-3 py-2 text-xs italic text-muted-foreground">
						Terbilang: "{terbilang(docStore.doc.kwitansiAmount, { capitalize: true })}"
					</p>
				</div>

				<div>
					<Label for="kwt-purpose">Untuk Pembayaran</Label>
					<Textarea
						id="kwt-purpose"
						bind:value={docStore.doc.kwitansiPurpose}
						oninput={() => docStore.persistActive()}
						class="mt-1.5"
					/>
				</div>
			</div>
		</Card>
	{/if}

	<!-- 4. Pembayaran (Bank Transfer + QRIS) & Tanda Tangan -->
	<Card class="p-4 sm:p-5">
		<div class="flex items-center justify-between gap-2">
			<div class="flex items-center gap-2">
				<Wallet class="size-4 text-primary" />
				<h3 class="text-sm font-semibold">Metode Pembayaran (Transfer Bank & QRIS)</h3>
			</div>
		</div>

		<div class="mt-3 rounded-lg border border-border p-3">
			<div class="flex items-center justify-between">
				<div>
					<Label for="bank-switch" class="text-xs font-semibold">Tampilkan Transfer Bank</Label>
					<p class="text-[11px] text-muted-foreground">Bisa aktif bersamaan dengan QRIS</p>
				</div>
				<Switch
					id="bank-switch"
					bind:checked={docStore.doc.payment.enableBank}
					onchange={() => docStore.persistActive()}
				/>
			</div>

			{#if docStore.doc.payment.enableBank}
				<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
					<div>
						<Label for="bank-name">Nama Bank</Label>
						<Input
							id="bank-name"
							bind:value={docStore.doc.payment.bankName}
							oninput={() => docStore.persistActive()}
							class="mt-1.5"
						/>
					</div>
					<div>
						<Label for="acc-num">No. Rekening</Label>
						<Input
							id="acc-num"
							bind:value={docStore.doc.payment.accountNumber}
							oninput={() => docStore.persistActive()}
							class="mt-1.5 font-mono"
						/>
					</div>
					<div>
						<Label for="acc-holder">Atas Nama</Label>
						<Input
							id="acc-holder"
							bind:value={docStore.doc.payment.accountHolder}
							oninput={() => docStore.persistActive()}
							class="mt-1.5"
						/>
					</div>
				</div>
			{/if}
		</div>

		<div class="mt-3 rounded-lg border border-border p-3">
			<div class="flex items-center justify-between gap-2">
				<div class="flex items-center gap-2">
					<QrCode class="size-4 text-primary" />
					<div>
						<Label for="qris-switch" class="text-xs font-semibold">Tampilkan QRIS (Vector SVG)</Label>
						<p class="text-[11px] text-muted-foreground">Bisa dinonaktifkan atau digabung Transfer Bank</p>
					</div>
				</div>
				<Switch
					id="qris-switch"
					bind:checked={docStore.doc.payment.enableQris}
					onchange={() => docStore.persistActive()}
				/>
			</div>

			{#if docStore.doc.payment.enableQris}
				<div class="mt-3">
					<Label>Sumber QRIS</Label>
					<select
						bind:value={docStore.doc.payment.qrisMode}
						onchange={() => docStore.persistActive()}
						class="mt-1.5 h-8 w-full rounded-md border border-input bg-background px-2.5 text-xs font-medium"
					>
						<option value="generate">Generate SVG dari String QRIS</option>
						<option value="upload">Upload Gambar QRIS</option>
					</select>
				</div>

				{#if docStore.doc.payment.qrisMode === 'generate'}
					<div class="mt-3">
						<Label for="qris-payload">Payload String QRIS / URL Pembayaran</Label>
						<Textarea
							id="qris-payload"
							bind:value={docStore.doc.payment.qrisPayload}
							oninput={() => docStore.persistActive()}
							placeholder="Paste string QRIS EMVCo atau URL pembayaran..."
							class="mt-1.5 font-mono text-xs"
						/>
					</div>
				{:else}
					<div class="mt-3 space-y-2">
						<div class="flex flex-wrap items-center gap-2">
							<label
								class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 text-xs font-medium shadow-xs hover:bg-accent"
							>
								<ImagePlus class="size-3.5" />
								<span>{docStore.doc.payment.qrisImageDataUrl ? 'Ganti Gambar QRIS' : 'Pilih Gambar QRIS'}</span>
								<input
									type="file"
									accept="image/*"
									class="hidden"
									onchange={(e) =>
										handleImageUpload(
											e,
											(url) => {
												docStore.doc.payment.qrisImageDataUrl = url;
												void convertQrisImageToSvg(url);
											},
											true
										)}
								/>
							</label>
							{#if docStore.doc.payment.qrisImageDataUrl && !docStore.doc.payment.qrisImageDataUrl.startsWith('data:image/svg+xml')}
								<Button
									variant="outline"
									size="sm"
									onclick={() => convertQrisImageToSvg()}
									disabled={convertingTarget === 'qris'}
								>
									<Wand2 class="size-3.5" />
									{convertingTarget === 'qris' ? 'Memproses...' : 'Konversi ke SVG'}
								</Button>
							{/if}
						</div>
						{#if qrisResolutionWarning}
							<p class="text-xs text-amber-600 dark:text-amber-400">{qrisResolutionWarning}</p>
						{/if}
					</div>
				{/if}
			{/if}
		</div>

		<Separator class="my-5" />

		<h3 class="text-sm font-semibold">Tanda Tangan / Kasir & Catatan</h3>
		<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
			<div>
				<Label for="sig-city">Kota</Label>
				<Input
					id="sig-city"
					bind:value={docStore.doc.signature.city}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
			<div>
				<Label for="sig-name">Nama Penandatangan / Kasir</Label>
				<Input
					id="sig-name"
					bind:value={docStore.doc.signature.name}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
			<div>
				<Label for="sig-title">Jabatan</Label>
				<Input
					id="sig-title"
					bind:value={docStore.doc.signature.title}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
			<div class="sm:col-span-3">
				<Label>Gambar Tanda Tangan / Stempel (Opsional, PNG Transparan / SVG)</Label>
				<div class="mt-1.5 flex items-center gap-2">
					<label
						class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 text-xs font-medium shadow-xs hover:bg-accent"
					>
						<ImagePlus class="size-3.5" />
						<span>{docStore.doc.signature.imageDataUrl ? 'Ganti Tanda Tangan' : 'Upload Tanda Tangan'}</span>
						<input
							type="file"
							accept="image/*"
							class="hidden"
							onchange={(e) =>
								handleImageUpload(e, (url) => {
									docStore.doc.signature.imageDataUrl = url;
								})}
						/>
					</label>
					{#if docStore.doc.signature.imageDataUrl}
						{#if !docStore.doc.signature.imageDataUrl.startsWith('data:image/svg+xml')}
							<Button
								variant="outline"
								size="sm"
								onclick={convertSignatureToSvg}
								disabled={convertingTarget === 'signature'}
								title="Hapus background kertas & ubah tanda tangan ke SVG vektor"
							>
								<Wand2 class="size-3.5" />
								{convertingTarget === 'signature' ? 'Proses...' : 'Konversi ke SVG'}
							</Button>
						{/if}
						<Button
							variant="ghost"
							size="sm"
							onclick={() => {
								docStore.doc.signature.imageDataUrl = '';
								docStore.persistActive();
							}}
						>
							Hapus
						</Button>
					{/if}
				</div>
			</div>
			<div class="sm:col-span-3">
				<Label for="doc-notes">Catatan Dokumen</Label>
				<Textarea
					id="doc-notes"
					bind:value={docStore.doc.notes}
					oninput={() => docStore.persistActive()}
					class="mt-1.5"
				/>
			</div>
		</div>
	</Card>
</div>
