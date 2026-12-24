<script lang="ts">
	import { ArrowLeft, AtSign, Code2, Heart } from 'lucide-svelte';
	import Card from '#lib/components/ui/Card.svelte';
</script>

<svelte:head>
	<title>Contact — mavis-invkwin</title>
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

	<Card class="space-y-6 p-6 sm:p-8">
		<div class="space-y-2">
			<h1 class="text-2xl font-bold tracking-tight">Hubungi Pengembang</h1>
			<p class="text-sm text-muted-foreground">
				Punya saran fitur baru, laporan bug, atau pertanyaan terkait <strong>mavis-invkwin</strong>?
				Silakan hubungi <strong>Ahmad Fauzi</strong> melalui kanal di bawah ini:
			</p>
		</div>

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<a
				href="https://instagram.com/anaykun"
				target="_blank"
				rel="noopener noreferrer"
				class="flex items-start gap-3 rounded-lg border border-border bg-background/60 p-4 transition-colors hover:border-primary/50 hover:bg-muted/40"
			>
				<div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pink-500/10 text-pink-500">
					<AtSign class="h-4 w-4" />
				</div>
				<div>
					<p class="text-sm font-semibold">Instagram</p>
					<p class="text-xs text-muted-foreground">@anaykun</p>
				</div>
			</a>

			<a
				href="https://github.com/anaykun"
				target="_blank"
				rel="noopener noreferrer"
				class="flex items-start gap-3 rounded-lg border border-border bg-background/60 p-4 transition-colors hover:border-primary/50 hover:bg-muted/40"
			>
				<div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
					<Code2 class="h-4 w-4" />
				</div>
				<div>
					<p class="text-sm font-semibold">GitHub</p>
					<p class="text-xs text-muted-foreground">github.com/anaykun</p>
				</div>
			</a>

			<a
				href="/about#donasi"
				class="flex items-start gap-3 rounded-lg border border-rose-500/30 bg-rose-500/5 p-4 transition-colors hover:border-rose-500/60 sm:col-span-2"
			>
				<div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-rose-500">
					<Heart class="h-4 w-4" />
				</div>
				<div>
					<p class="text-sm font-semibold">Dukung via Donasi QRIS</p>
					<p class="text-xs text-muted-foreground">Bantu pengembangan mavis-invkwin tetap gratis</p>
				</div>
			</a>
		</div>
	</Card>
</div>
