<script lang="ts">
	import { Copy, Download, FolderOpen, Search, Trash2, Upload } from 'lucide-svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Input from '#lib/components/ui/Input.svelte';
	import { docStore } from '#lib/stores/document.svelte';
	import type { InvoiceKwitansiDoc } from '#lib/types/document';
	import { calculateDocumentTotals, formatIDR } from '#lib/utils/currency';

	interface Props {
		onSelectDocument?: () => void;
	}

	let { onSelectDocument }: Props = $props();

	let searchQuery = $state('');
	let filterType = $state<'all' | 'invoice' | 'kwitansi'>('all');

	let filteredHistory = $derived(
		docStore.history.filter((item) => {
			if (filterType !== 'all' && item.type !== filterType) return false;
			if (!searchQuery.trim()) return true;
			const q = searchQuery.toLowerCase();
			return (
				item.id.toLowerCase().includes(q) ||
				item.client.name.toLowerCase().includes(q) ||
				item.kwitansiPurpose.toLowerCase().includes(q)
			);
		})
	);

	function getDisplayAmount(item: InvoiceKwitansiDoc): number {
		if (item.type === 'kwitansi') return item.kwitansiAmount;
		const totals = calculateDocumentTotals({
			items: item.items,
			discountType: item.discountType,
			discountValue: item.discountValue,
			taxEnabled: item.taxEnabled,
			taxRate: item.taxRate,
			dpAmount: item.dpAmount
		});
		return totals.amountDue > 0 ? totals.amountDue : totals.grandTotal;
	}

	function handleExportBackup() {
		const blob = new Blob([docStore.exportHistoryJson()], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `mavis-invkwin-backup-${new Date().toISOString().slice(0, 10)}.json`;
		a.click();
		URL.revokeObjectURL(url);
	}

	function handleImportBackup(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			docStore.importHistoryJson(String(reader.result ?? ''));
		};
		reader.readAsText(file);
		input.value = '';
	}
</script>

<div class="space-y-4 pb-20 lg:pb-6">
	<Card class="p-4">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div>
				<h3 class="text-sm font-semibold">Riwayat Dokumen Tersimpan</h3>
				<p class="text-xs text-muted-foreground">
					Disimpan lokal di browser Anda ({docStore.history.length} dokumen)
				</p>
			</div>

			<div class="flex items-center gap-2">
				<Button variant="outline" size="sm" onclick={handleExportBackup}>
					<Download class="size-3.5" />
					Backup
				</Button>
				<label
					class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 text-xs font-medium shadow-xs hover:bg-accent"
				>
					<Upload class="size-3.5" />
					<span>Restore</span>
					<input type="file" accept="application/json" class="hidden" onchange={handleImportBackup} />
				</label>
			</div>
		</div>

		<div class="mt-3 flex flex-col gap-2 sm:flex-row">
			<div class="relative flex-1">
				<Search class="absolute top-2.5 left-3 size-4 text-muted-foreground" />
				<Input
					bind:value={searchQuery}
					placeholder="Cari nomor INV/KWT atau nama klien..."
					class="pl-9"
				/>
			</div>
			<select
				bind:value={filterType}
				class="h-9 rounded-md border border-input bg-background px-3 text-xs font-medium shadow-xs"
			>
				<option value="all">Semua Tipe</option>
				<option value="invoice">Invoice</option>
				<option value="kwitansi">Kwitansi</option>
			</select>
		</div>
	</Card>

	{#if filteredHistory.length === 0}
		<Card class="p-8 text-center">
			<p class="text-sm font-medium text-muted-foreground">
				Belum ada dokumen di riwayat yang sesuai.
			</p>
			<p class="mt-1 text-xs text-muted-foreground">
				Klik tombol <strong>Simpan</strong> di header untuk menyimpan dokumen aktif ke riwayat.
			</p>
		</Card>
	{:else}
		<div class="space-y-2.5">
			{#each filteredHistory as item (item.id)}
				<Card class="p-3.5 transition-colors hover:border-primary/40">
					<div class="flex flex-wrap items-start justify-between gap-3">
						<div class="min-w-0 flex-1">
							<div class="flex flex-wrap items-center gap-2">
								<Badge variant={item.type === 'invoice' ? 'default' : 'success'}>
									{item.type === 'invoice' ? 'INVOICE' : 'KWITANSI'}
								</Badge>
								<span class="font-mono text-xs font-semibold">{item.id}</span>
							</div>
							<p class="mt-1.5 truncate text-sm font-semibold">
								{item.client.name || 'Tanpa Nama Klien'}
							</p>
							<p class="mt-0.5 text-xs text-muted-foreground">
								{item.issueDate} · <span class="font-semibold text-foreground">{formatIDR(getDisplayAmount(item))}</span>
							</p>
						</div>

						<div class="flex items-center gap-1">
							<Button
								variant="outline"
								size="sm"
								onclick={() => {
									docStore.loadFromHistory(item.id);
									onSelectDocument?.();
								}}
							>
								<FolderOpen class="size-3.5" />
								Buka
							</Button>
							<Button
								variant="ghost"
								size="icon"
								class="h-8 w-8"
								onclick={() => {
									docStore.duplicateFromHistory(item.id);
									onSelectDocument?.();
								}}
								title="Duplikat dengan ID baru"
							>
								<Copy class="size-3.5" />
							</Button>
							<Button
								variant="ghost"
								size="icon"
								class="h-8 w-8 text-destructive hover:text-destructive"
								onclick={() => docStore.deleteFromHistory(item.id)}
								title="Hapus"
							>
								<Trash2 class="size-3.5" />
							</Button>
						</div>
					</div>
				</Card>
			{/each}
		</div>
	{/if}
</div>
