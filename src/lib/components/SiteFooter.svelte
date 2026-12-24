<script lang="ts">
	import { Heart, ShieldCheck } from 'lucide-svelte';
</script>

<footer class="shrink-0 border-t border-border bg-card/85 print:hidden">
	<div
		class="mx-auto flex w-full max-w-[1600px] flex-col gap-2 px-4 py-3 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6"
	>
		<div class="flex flex-wrap items-center gap-x-2 gap-y-1">
			<a href="/" class="font-semibold text-foreground hover:underline">mavis-invkwin</a>
			<span>·</span>
			<span class="inline-flex items-center gap-1">
				<ShieldCheck class="h-3.5 w-3.5 shrink-0 text-emerald-500" />
				100% Client-Side
			</span>
			<span>·</span>
			<span>
				Dibuat oleh
				<a
					href="https://github.com/anaykun"
					target="_blank"
					rel="noopener noreferrer"
					class="font-medium text-foreground hover:underline"
				>
					Ahmad Fauzi
				</a>
			</span>
		</div>

		<nav aria-label="Footer navigation" class="flex flex-wrap items-center gap-x-4 gap-y-1">
			<a href="/about" class="transition-colors hover:text-foreground">About</a>
			<a href="/privacy" class="transition-colors hover:text-foreground">Privacy Policy</a>
			<a href="/contact" class="transition-colors hover:text-foreground">Contact</a>
			<a
				href="/about#donasi"
				class="inline-flex items-center gap-1 font-medium text-rose-500 hover:underline dark:text-rose-400"
			>
				<Heart class="h-3 w-3" />
				Donasi
			</a>
		</nav>
	</div>
</footer>
