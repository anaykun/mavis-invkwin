<script lang="ts">
	import QRCode from 'qrcode';

	interface Props {
		enabled?: boolean;
		mode: 'generate' | 'upload';
		payload: string;
		imageDataUrl: string;
		size?: number;
	}

	let { enabled = true, mode, payload, imageDataUrl, size = 96 }: Props = $props();
	let svgMarkup = $state<string>('');
	let errorMsg = $state<string>('');

	$effect(() => {
		if (!enabled || mode !== 'generate' || !payload.trim()) {
			svgMarkup = '';
			errorMsg = '';
			return;
		}

		let cancelled = false;
		QRCode.toString(payload.trim(), {
			type: 'svg',
			margin: 1,
			width: size,
			errorCorrectionLevel: 'M',
			color: {
				dark: '#0f172a',
				light: '#ffffff'
			}
		})
			.then((svg) => {
				if (!cancelled) {
					svgMarkup = svg;
					errorMsg = '';
				}
			})
			.catch(() => {
				if (!cancelled) {
					svgMarkup = '';
					errorMsg = 'Payload QR tidak valid';
				}
			});

		return () => {
			cancelled = true;
		};
	});
</script>

{#if enabled}
	{#if mode === 'generate' && payload.trim()}
		<div class="inline-flex flex-col items-center gap-1 rounded-md border border-slate-200 bg-white p-2">
			{#if svgMarkup}
				<div
					class="qris-svg-wrapper [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
					style="width: {size}px; height: {size}px;"
				>
					{@html svgMarkup}
				</div>
				<span class="text-[9px] font-semibold tracking-wider text-slate-600 uppercase">
					Scan QRIS / QR
				</span>
			{:else if errorMsg}
				<div class="flex h-20 w-20 items-center justify-center text-center text-[10px] text-red-600">
					{errorMsg}
				</div>
			{/if}
		</div>
	{:else if mode === 'upload' && imageDataUrl}
		<div class="inline-flex flex-col items-center gap-1 rounded-md border border-slate-200 bg-white p-2">
			<img
				src={imageDataUrl}
				alt="QRIS Pembayaran"
				class="object-contain"
				style="width: {size}px; height: {size}px;"
			/>
			<span class="text-[9px] font-semibold tracking-wider text-slate-600 uppercase">
				QRIS Pembayaran
			</span>
		</div>
	{/if}
{/if}
