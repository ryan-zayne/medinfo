"use client";

import { Toggle as TogglePrimitive } from "radix-ui";
import { tv, type VariantProps } from "tailwind-variants";
import { cnMerge } from "@/lib/utils/cn";

const toggleVariants = tv({
	base: `group/toggle inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium
	whitespace-nowrap transition-all outline-none hover:bg-shadcn-muted hover:text-shadcn-foreground
	focus-visible:border-shadcn-ring focus-visible:ring-[3px] focus-visible:ring-shadcn-ring/50
	disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-shadcn-destructive
	aria-invalid:ring-shadcn-destructive/20 aria-pressed:bg-shadcn-muted data-[state=on]:bg-shadcn-muted
	[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,

	defaultVariants: {
		size: "default",
		variant: "default",
	},

	variants: {
		size: {
			default: "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			sm: `h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem]
			has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5
			[&_svg:not([class*='size-'])]:size-3.5`,
		},
		variant: {
			default: "bg-transparent",
			outline: "border border-shadcn-input bg-transparent hover:bg-shadcn-muted",
		},
	},
});

function Toggle(
	props: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>
) {
	const { className, size = "default", variant = "default", ...restOfProps } = props;

	return (
		<TogglePrimitive.Root
			data-slot="toggle"
			className={cnMerge(toggleVariants({ size, variant }), className)}
			{...restOfProps}
		/>
	);
}

export { Toggle };
