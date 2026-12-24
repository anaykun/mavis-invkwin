<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils/cn';

	type Props = HTMLAttributes<HTMLDivElement> & {
		children?: import('svelte').Snippet;
	};

	let { class: className, children, ...restProps }: Props = $props();
</script>

<div
	class={cn('rounded-xl border border-border bg-card text-card-foreground shadow-xs', className)}
	{...restProps}
>
	{@render children?.()}
</div>
