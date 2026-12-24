<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils/cn';

	type Props = HTMLTextareaAttributes & {
		value?: string;
	};

	let { class: className, value = $bindable(), ...restProps }: Props = $props();
</script>

<textarea
	bind:value
	class={cn(
		'flex min-h-[72px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
		className
	)}
	{...restProps}
></textarea>
