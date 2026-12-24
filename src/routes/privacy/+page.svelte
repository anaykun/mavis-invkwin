<script lang="ts">
	import { ArrowLeft } from 'lucide-svelte';
	import Card from '#lib/components/ui/Card.svelte';
</script>

<svelte:head>
	<title>Privacy Policy — mavis-invkwin</title>
</svelte:head>

<div class="mx-auto w-full max-w-[1100px] space-y-5 p-4 sm:p-6 lg:p-8">
	<div class="flex items-center justify-between">
		<a
			href="/"
			class="inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium shadow-xs hover:bg-accent"
		>
			<ArrowLeft class="h-3.5 w-3.5" />
			Kembali ke Editor
		</a>
	</div>

	<Card class="space-y-5 p-6 text-sm leading-relaxed sm:p-8">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Privacy Policy</h1>
			<p class="mt-1 text-xs text-muted-foreground">Terakhir diperbarui: Desember 2026</p>
		</div>

		<section class="space-y-2">
			<h2 class="text-base font-semibold">1. Pemrosesan Data Lokal (Client-Side)</h2>
			<p class="text-muted-foreground">
				<strong>mavis-invkwin</strong> memproses seluruh data Invoice, Kwitansi, Struk, logo usaha,
				tanda tangan, serta QRIS sepenuhnya di dalam browser Anda. Kami tidak mengumpulkan,
				menyimpan, atau mengirimkan data transaksi Anda ke server kami.
			</p>
		</section>

		<section class="space-y-2">
			<h2 class="text-base font-semibold">2. Penyimpanan Lokal (localStorage)</h2>
			<p class="text-muted-foreground">
				Aplikasi ini menyimpan draft dokumen aktif, riwayat dokumen, profil bisnis default, dan
				preferensi tema terang/gelap di penyimpanan lokal browser (<code>localStorage</code>) agar
				data tetap tersedia saat halaman dimuat ulang. Anda dapat menghapusnya kapan saja melalui
				pengaturan browser.
			</p>
		</section>

		<section class="space-y-2">
			<h2 class="text-base font-semibold">3. Layanan Pihak Ketiga &amp; Google AdSense</h2>
			<p class="text-muted-foreground">
				Situs ini dapat menggunakan layanan periklanan pihak ketiga seperti
				<strong>Google AdSense</strong>. Google dan mitra iklannya dapat menggunakan cookie untuk
				menampilkan iklan berdasarkan kunjungan Anda sebelumnya ke situs ini atau situs web lain.
				Anda dapat mengelola atau menonaktifkan personalisasi iklan melalui halaman
				<a
					href="https://adssettings.google.com"
					target="_blank"
					rel="noopener noreferrer"
					class="text-primary underline"
				>
					Google Ads Settings
				</a>.
			</p>
		</section>

		<section class="space-y-2">
			<h2 class="text-base font-semibold">4. Kontak</h2>
			<p class="text-muted-foreground">
				Jika Anda memiliki pertanyaan mengenai kebijakan privasi ini, silakan hubungi pengembang
				melalui halaman <a href="/contact" class="text-primary underline">Contact</a>.
			</p>
		</section>
	</Card>
</div>
