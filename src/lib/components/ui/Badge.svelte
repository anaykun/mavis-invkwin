<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { tv, type VariantProps } from 'tailwind-variants';
	import { cn } from '#lib/utils/cn';

	const badgeVariants = tv({
		base: 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
		variants: {
			variant: {
				default: 'border-transparent bg-primary text-primary-foreground',
				secondary: 'border-transparent bg-secondary text-secondary-foreground',
				destructive: 'border-transparent bg-destructive text-destructive-foreground',
				outline: 'text-foreground',
				success: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
				warning: 'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300'
			}
		},
		defaultVariants: {
			variant: 'default'
		}
	});

	type Props = HTMLAttributes<HTMLSpanElement> &
		VariantProps<typeof badgeVariants> & {
			children?: import('svelte').Snippet;
		};

	let { class: className, variant = 'default', children, ...restProps }: Props = $props();
</script>

<span class={cn(badgeVariants({ variant }), className)} {...restProps}>
	{@render children?.()}
</span>
