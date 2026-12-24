<script lang="ts">
	import { mavisMood, type MavisMood } from '#lib/stores/mavisMood.svelte';
	import { Sparkles, X } from 'lucide-svelte';

	interface MoodConfig {
		id: MavisMood;
		emoji: string;
		label: string;
		src: string;
		animClass: string;
		defaultQuote: string;
	}

	const MOODS: Record<MavisMood, MoodConfig> = {
		wave: {
			id: 'wave',
			emoji: '👋',
			label: 'Sapa',
			src: '/mavis-fullbody.png',
			animClass: 'animate-mavis-float',
			defaultQuote: 'Halo Guild Master! Invoice & Kwitansi siap cetak ✨'
		},
		cheer: {
			id: 'cheer',
			emoji: '✨',
			label: 'Semangat',
			src: '/mavis-cheering.png',
			animClass: 'animate-mavis-cheer',
			defaultQuote: 'Fairy Glitter! Semoga tagihannya cepat cair ya ⭐'
		},
		think: {
			id: 'think',
			emoji: '🤔',
			label: 'Mikir',
			src: '/mavis-thinking.png',
			animClass: 'animate-mavis-think',
			defaultQuote: 'Cek lagi nominal, PPN, dan QRIS-nya sebelum print ya 🤔'
		},
		sad: {
			id: 'sad',
			emoji: '🥺',
			label: 'Sedih',
			src: '/mavis-sad.png',
			animClass: 'animate-mavis-sad',
			defaultQuote: 'Ada yang belum dibayar? Semoga segera LUNAS 🥺'
		}
	};

	const MOOD_LIST = Object.values(MOODS);

	let hidden = $state(false);
	let cheered = $state(false);

	let currentMood = $derived(MOODS[mavisMood.mood]);
	let currentQuote = $derived(mavisMood.message ?? currentMood.defaultQuote);

	function cyclePose() {
		cheered = true;
		const idx = MOOD_LIST.findIndex((m) => m.id === mavisMood.mood);
		const next = MOOD_LIST[(idx + 1) % MOOD_LIST.length];
		mavisMood.set(next.id);
		setTimeout(() => (cheered = false), 450);
	}

	function selectMood(id: MavisMood) {
		cheered = true;
		mavisMood.set(id);
		setTimeout(() => (cheered = false), 350);
	}
</script>

{#if hidden}
	<button
		type="button"
		onclick={() => (hidden = false)}
		class="fixed right-4 bottom-14 z-30 hidden items-center gap-1.5 rounded-full border border-pink-400/40 bg-card/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-lg transition hover:scale-105 md:inline-flex print:hidden"
		title="Tampilkan Mavis"
	>
		<Sparkles class="h-3.5 w-3.5 text-pink-400" />
		Mavis
	</button>
{:else}
	<div
		class="group fixed right-3 bottom-14 z-30 hidden flex-col items-end gap-1.5 select-none md:flex print:hidden"
	>
		<div
			class="mr-2 flex items-center gap-1 rounded-full border border-border bg-card/95 px-1.5 py-1 opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100"
		>
			{#each MOOD_LIST as m (m.id)}
				<button
					type="button"
					onclick={() => selectMood(m.id)}
					title={m.label}
					class="flex h-6 w-6 items-center justify-center rounded-full text-xs transition hover:scale-110 cursor-pointer {mavisMood.mood ===
					m.id
						? 'bg-pink-500/20 ring-1 ring-pink-400/60'
						: 'hover:bg-muted'}"
				>
					{m.emoji}
				</button>
			{/each}
			<button
				type="button"
				onclick={() => (hidden = true)}
				aria-label="Hide mascot"
				title="Sembunyikan Mavis"
				class="ml-0.5 flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
			>
				<X class="h-3 w-3" />
			</button>
		</div>

		<div
			class="mr-2 max-w-56 rounded-2xl rounded-br-sm border border-pink-400/35 bg-card/95 px-3 py-2 text-[11px] leading-snug text-foreground shadow-lg transition-all {cheered
				? 'scale-105 border-pink-400/70'
				: ''}"
		>
			{currentQuote}
		</div>

		<button
			type="button"
			onclick={cyclePose}
			title="Klik Mavis untuk ganti ekspresi!"
			class="{currentMood.animClass} block cursor-pointer transition-transform focus:outline-none {cheered
				? 'scale-108'
				: 'hover:scale-105'}"
		>
			<img
				src={currentMood.src}
				alt="Mavis Vermillion ({currentMood.label})"
				class="h-36 w-auto object-contain drop-shadow-[0_8px_14px_rgba(244,114,182,0.3)] lg:h-40"
			/>
		</button>
	</div>
{/if}
