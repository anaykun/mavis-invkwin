<script lang="ts">
	import '../app.css';
	import SiteFooter from '#lib/components/SiteFooter.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<title>mavis-invkwin — Invoice, Kwitansi &amp; Struk</title>
</svelte:head>

<div class="flex min-h-screen flex-col print:min-h-0">
	<div class="flex-1">
		{@render children()}
	</div>
	<SiteFooter />
</div>
