<script lang="ts">
	import {
		ArrowLeft,
		Check,
		CheckCircle2,
		Coffee,
		Copy,
		FileText,
		Heart,
		Landmark,
		QrCode,
		ShieldCheck
	} from 'lucide-svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';

	let copiedRek = $state(false);

	async function copyRek() {
		try {
			await navigator.clipboard.writeText('901560838944');
			copiedRek = true;
			setTimeout(() => (copiedRek = false), 2000);
		} catch {
			// Ignore clipboard errors
		}
	}
</script>

<svelte:head>
	<title>About &amp; Donasi — mavis-invkwin</title>
</svelte:head>

<div class="mx-auto w-full max-w-[1100px] space-y-6 p-4 sm:p-6 lg:p-8">
	<div class="flex items-center justify-between">
		<a
			href="/"
			class="inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium shadow-xs hover:bg-accent"
		>
			<ArrowLeft class="h-3.5 w-3.5" />
			Kembali ke Editor
		</a>
	</div>

	<Card class="space-y-6 p-6 sm:p-8">
		<div class="flex items-start gap-4">
			<img
				src="/mavis-avatar.jpg"
				alt="Mavis"
				class="h-14 w-14 rounded-full border-2 border-pink-400/60 object-cover shadow-sm"
			/>
			<div>
				<h1 class="text-2xl font-bold tracking-tight">Tentang mavis-invkwin</h1>
				<p class="mt-1 text-sm text-muted-foreground">
					Generator <strong>Invoice</strong>, <strong>Kwitansi</strong>, dan <strong>Struk Kasir</strong>
					berbasis web yang cepat, gratis, dan menghasilkan PDF vektor tajam tanpa watermark aplikasi.
				</p>
			</div>
		</div>

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<div class="rounded-lg border border-border bg-muted/30 p-4">
				<FileText class="h-5 w-5 text-primary" />
				<h2 class="mt-2 text-sm font-semibold">30 Template &amp; Multi-Kertas</h2>
				<p class="mt-1 text-xs text-muted-foreground">
					Masing-masing 10 desain untuk Invoice, Kwitansi, dan Struk dengan dukungan A4, A5,
					Half-A4, F4, Letter, Legal, B5, hingga Thermal 58/76/80mm.
				</p>
			</div>
			<div class="rounded-lg border border-border bg-muted/30 p-4">
				<CheckCircle2 class="h-5 w-5 text-emerald-500" />
				<h2 class="mt-2 text-sm font-semibold">Vector Print &amp; SVG</h2>
				<p class="mt-1 text-xs text-muted-foreground">
					Teks tetap selectable saat ekspor PDF, QRIS dirender sebagai SVG vektor murni, serta
					konversi foto tanda tangan ke SVG transparan.
				</p>
			</div>
			<div class="rounded-lg border border-border bg-muted/30 p-4">
				<ShieldCheck class="h-5 w-5 text-blue-500" />
				<h2 class="mt-2 text-sm font-semibold">100% Client-Side</h2>
				<p class="mt-1 text-xs text-muted-foreground">
					Semua data bisnis, riwayat dokumen, dan profil Anda tersimpan lokal di browser tanpa
					dikirim ke server mana pun.
				</p>
			</div>
		</div>
	</Card>

	<!-- Bagian Donasi (Saweria + Transfer Bank SeaBank + QRIS) -->
	<Card id="donasi" class="space-y-4 border-rose-500/30 p-6 sm:p-8">
		<div class="flex items-center gap-2">
			<Heart class="h-5 w-5 text-rose-500" />
			<h2 class="text-xl font-bold tracking-tight">Dukung &amp; Donasi</h2>
		</div>
		<p class="text-sm text-muted-foreground">
			Jika <strong>mavis-invkwin</strong> membantu pekerjaan atau bisnis Anda, Anda dapat memberikan
			dukungan sukarela melalui Saweria, Transfer Bank, atau QRIS berikut:
		</p>

		<div class="flex flex-wrap gap-2">
			<a
				href="https://saweria.co/anaykun"
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground shadow-xs hover:bg-primary/90"
			>
				<Coffee class="h-3.5 w-3.5" />
				Saweria / QRIS
			</a>
		</div>

		<!-- Transfer Bank SeaBank -->
		<div
			class="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3"
		>
			<div class="flex min-w-0 items-center gap-3">
				<div
					class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-amber-500/10 text-amber-500"
				>
					<Landmark class="h-4 w-4" />
				</div>
				<div class="min-w-0">
					<p class="text-xs font-semibold">Transfer Bank · SeaBank</p>
					<p class="truncate font-mono text-xs text-muted-foreground">
						901560838944 <span class="font-sans">(a.n. Ahmad Fauzi)</span>
					</p>
				</div>
			</div>
			<Button variant="outline" size="sm" onclick={copyRek} class="shrink-0">
				{#if copiedRek}
					<Check class="h-3.5 w-3.5 text-emerald-500" />
					Tersalin
				{:else}
					<Copy class="h-3.5 w-3.5" />
					Salin
				{/if}
			</Button>
		</div>

		<!-- QRIS ShopeePay -->
		<div
			class="flex flex-col items-center gap-4 rounded-xl border border-border bg-muted/20 p-5 sm:flex-row"
		>
			<a
				href="/qris-shopeepay.jpeg"
				target="_blank"
				rel="noopener noreferrer"
				class="shrink-0 overflow-hidden rounded-lg border bg-white p-1.5 shadow-xs transition-transform hover:scale-[1.02]"
				title="Klik untuk memperbesar QRIS"
			>
				<img
					src="/qris-shopeepay.jpeg"
					alt="QRIS ShopeePay Ahmad Fauzi"
					class="h-40 w-40 object-contain"
					loading="lazy"
				/>
			</a>
			<div class="space-y-2 text-center sm:text-left">
				<div class="inline-flex items-center gap-1.5 text-xs font-semibold">
					<QrCode class="h-3.5 w-3.5 text-orange-500" />
					<span>QRIS · ShopeePay</span>
				</div>
				<p class="text-xs leading-relaxed text-muted-foreground">
					Scan QRIS di samping menggunakan ShopeePay, GoPay, OVO, DANA, atau aplikasi Mobile Banking
					Anda.
				</p>
				<a
					href="/qris-shopeepay.jpeg"
					download="qris-shopeepay-ahmad-fauzi.jpeg"
					class="inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-xs font-medium shadow-xs hover:bg-accent"
				>
					Unduh QRIS
				</a>
			</div>
		</div>
	</Card>
</div>
