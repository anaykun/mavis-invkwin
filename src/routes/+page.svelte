<script lang="ts">
	import {
		Eye,
		FilePlus2,
		History,
		Moon,
		PenLine,
		Printer,
		Save,
		Sun
	} from 'lucide-svelte';
	import MavisMascot from '#lib/components/MavisMascot.svelte';
	import DocumentEditor from '#lib/components/editor/DocumentEditor.svelte';
	import HistoryPanel from '#lib/components/history/HistoryPanel.svelte';
	import PrintSheet from '#lib/components/preview/PrintSheet.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { docStore } from '#lib/stores/document.svelte';
	import { mavisMood } from '#lib/stores/mavisMood.svelte';
	import { formatIDR } from '#lib/utils/currency';
	import { printDocument } from '#lib/utils/print';

	let mobileTab = $state<'editor' | 'preview' | 'history'>('editor');
	let desktopLeftTab = $state<'editor' | 'history'>('editor');

	function handlePrint() {
		mavisMood.set('cheer', 'Dokumen siap dicetak! Semoga lancar & cepat cair ✨');
		printDocument(docStore.doc.id, docStore.doc.client.name);
	}

	let activeDisplayTotal = $derived(
		docStore.doc.type === 'kwitansi'
			? docStore.doc.kwitansiAmount
			: docStore.totals.amountDue > 0
				? docStore.totals.amountDue
				: docStore.totals.grandTotal
	);
</script>

<div class="min-h-screen bg-background text-foreground print:min-h-0 print:bg-white">
	<!-- Top App Bar (Hidden when printing) -->
	<header
		class="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 print:hidden"
	>
		<div class="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-2 px-4 sm:px-6">
			<div class="flex items-center gap-2.5">
				<img
					src="/mavis-avatar.jpg"
					alt="Mavis"
					class="h-8 w-8 rounded-full border border-pink-400/60 object-cover shadow-xs"
				/>
				<div>
					<div class="flex items-center gap-2">
						<span class="text-sm font-bold tracking-tight">mavis-invkwin</span>
						<Badge variant="secondary" class="hidden text-[10px] sm:inline-flex">
							{docStore.doc.paperSize}
						</Badge>
					</div>
					<p class="hidden text-[11px] text-muted-foreground md:block">
						Invoice, Kwitansi & Struk
					</p>
				</div>
			</div>

			<div class="flex items-center gap-1.5 sm:gap-2">
				<Button
					variant="outline"
					size="sm"
					onclick={() => docStore.createNewDoc()}
					title="Buat dokumen baru"
				>
					<FilePlus2 class="size-3.5" />
					<span class="hidden sm:inline">Baru</span>
				</Button>

				<Button
					variant="outline"
					size="sm"
					onclick={() => docStore.saveToHistory()}
					title="Simpan ke riwayat lokal"
				>
					<Save class="size-3.5" />
					<span class="hidden sm:inline">Simpan</span>
				</Button>

				<Button size="sm" onclick={handlePrint} class="hidden sm:inline-flex">
					<Printer class="size-3.5" />
					<span>Cetak / PDF</span>
				</Button>

				<Button
					variant="ghost"
					size="icon"
					onclick={() => docStore.toggleDarkMode()}
					title={docStore.darkMode ? 'Mode Terang' : 'Mode Gelap'}
					aria-label="Toggle tema"
				>
					{#if docStore.darkMode}
						<Sun class="size-4" />
					{:else}
						<Moon class="size-4" />
					{/if}
				</Button>
			</div>
		</div>

		<!-- Mobile / Tablet Tab Switcher (< lg) -->
		<div class="border-t border-border bg-muted/40 px-4 py-1.5 lg:hidden">
			<div class="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
				<button
					type="button"
					onclick={() => (mobileTab = 'editor')}
					class="flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer {mobileTab ===
					'editor'
						? 'bg-background text-foreground shadow-xs'
						: 'text-muted-foreground'}"
				>
					<PenLine class="size-3.5" />
					<span>Editor</span>
				</button>
				<button
					type="button"
					onclick={() => (mobileTab = 'preview')}
					class="flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer {mobileTab ===
					'preview'
						? 'bg-background text-foreground shadow-xs'
						: 'text-muted-foreground'}"
				>
					<Eye class="size-3.5" />
					<span>Preview</span>
				</button>
				<button
					type="button"
					onclick={() => (mobileTab = 'history')}
					class="flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer {mobileTab ===
					'history'
						? 'bg-background text-foreground shadow-xs'
						: 'text-muted-foreground'}"
				>
					<History class="size-3.5" />
					<span>Riwayat ({docStore.history.length})</span>
				</button>
			</div>
		</div>
	</header>

	<!-- Main Workspace -->
	<main class="mx-auto max-w-[1600px] px-4 py-4 sm:px-6 lg:py-6 print:max-w-none print:p-0">
		<!-- Desktop Split View (lg+) -->
		<div class="hidden lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 print:hidden">
			<section class="lg:col-span-5 xl:col-span-5">
				<div class="mb-4 flex items-center gap-1 rounded-lg border border-border bg-muted/50 p-1">
					<button
						type="button"
						onclick={() => (desktopLeftTab = 'editor')}
						class="flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer {desktopLeftTab ===
						'editor'
							? 'bg-background text-foreground shadow-xs'
							: 'text-muted-foreground hover:text-foreground'}"
					>
						<PenLine class="size-3.5" />
						<span>Editor Dokumen</span>
					</button>
					<button
						type="button"
						onclick={() => (desktopLeftTab = 'history')}
						class="flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer {desktopLeftTab ===
						'history'
							? 'bg-background text-foreground shadow-xs'
							: 'text-muted-foreground hover:text-foreground'}"
					>
						<History class="size-3.5" />
						<span>Riwayat ({docStore.history.length})</span>
					</button>
				</div>

				{#if desktopLeftTab === 'editor'}
					<DocumentEditor />
				{:else}
					<HistoryPanel onSelectDocument={() => (desktopLeftTab = 'editor')} />
				{/if}
			</section>

			<section class="sticky top-20 lg:col-span-7 xl:col-span-7">
				<div class="mb-3 flex items-center justify-between">
					<div class="flex items-center gap-2">
						<span class="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
							Live Preview ({docStore.doc.paperSize})
						</span>
						<Badge variant="outline" class="font-mono text-[10px]">
							{docStore.doc.id}
						</Badge>
					</div>
					<span class="text-xs font-semibold tabular-nums">
						{formatIDR(activeDisplayTotal)}
					</span>
				</div>

				<div class="rounded-xl border border-border bg-muted/40 p-3 sm:p-4">
					<PrintSheet mode="preview" />
				</div>
			</section>
		</div>

		<!-- Mobile / Tablet Single-Pane View (< lg) -->
		<div class="lg:hidden print:hidden">
			{#if mobileTab === 'editor'}
				<DocumentEditor />
			{:else if mobileTab === 'preview'}
				<div class="pb-20">
					<div class="rounded-xl border border-border bg-muted/40 p-2 sm:p-4">
						<PrintSheet mode="preview" />
					</div>
				</div>
			{:else}
				<HistoryPanel onSelectDocument={() => (mobileTab = 'editor')} />
			{/if}
		</div>

		<!-- Dedicated Print-Only Output (Visible only in @media print) -->
		<PrintSheet mode="print" />
	</main>

	<!-- Mobile Bottom Action Bar (< lg) -->
	<div
		class="fixed right-0 bottom-0 left-0 z-30 border-t border-border bg-background/95 px-4 py-2.5 backdrop-blur lg:hidden print:hidden"
	>
		<div class="flex items-center justify-between gap-3">
			<div class="min-w-0">
				<p class="text-[10px] font-medium text-muted-foreground uppercase">
					{docStore.doc.type === 'invoice' ? 'Total Tagihan' : 'Total'}
				</p>
				<p class="truncate text-sm font-bold tabular-nums">{formatIDR(activeDisplayTotal)}</p>
			</div>
			<div class="flex items-center gap-2">
				<Button variant="outline" size="sm" onclick={() => docStore.saveToHistory()}>
					<Save class="size-3.5" />
					Simpan
				</Button>
				<Button size="sm" onclick={handlePrint}>
					<Printer class="size-3.5" />
					PDF / Cetak
				</Button>
			</div>
		</div>
	</div>

	<!-- Floating Mavis Mascot (Hidden when printing) -->
	<MavisMascot />

	<!-- Toast Notification -->
	{#if docStore.toastMessage}
		<div
			class="fixed right-4 bottom-16 z-50 rounded-lg border border-border bg-foreground px-4 py-2.5 text-xs font-medium text-background shadow-lg lg:bottom-5 print:hidden"
			role="status"
		>
			{docStore.toastMessage}
		</div>
	{/if}
</div>
