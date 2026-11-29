"use client";

import { tv } from "tailwind-variants";
import { cnMerge } from "@/lib/utils/cn";
import { Toggle } from "../../toggle";
import { useRichTextEditorContext } from "../rte-context";
import type { RichTextEditorControlProps } from "../types";

// == Active state is styled through aria-pressed rather than data-state: when a control is a Popover or
// == Dialog trigger (asChild), the trigger's own data-state ("open"/"closed") replaces the toggle's
const rteControlVariants = tv({
	base: `min-w-0 p-0 text-shadcn-foreground hover:bg-shadcn-accent hover:text-shadcn-accent-foreground
	aria-pressed:bg-shadcn-accent aria-pressed:text-shadcn-accent-foreground`,

	defaultVariants: {
		variant: "default",
	},

	variants: {
		variant: {
			compact: "size-6 rounded-[calc(var(--radius-md)-3px)] [&_svg:not([class*='size-'])]:size-3",
			default: `size-[26px] rounded-none border border-shadcn-border bg-shadcn-background
			not-last:border-e-0 first:rounded-s-[calc(var(--radius-md)-1px)]
			last:rounded-e-[calc(var(--radius-md)-1px)]`,
			subtle: "size-8 rounded-[calc(var(--radius-md)-2px)]",
		},
	},
});

// == The building block for every control; use it directly for custom controls
export function RichTextEditorControl(props: RichTextEditorControlProps) {
	const { active = false, className, onMouseDown, ...restOfProps } = props;

	const { variant } = useRichTextEditorContext();

	return (
		<Toggle
			type="button"
			data-slot="rte-control"
			pressed={active}
			className={cnMerge(rteControlVariants({ variant }), className)}
			// == Keeps the editor's selection while the control is clicked
			onMouseDown={(event) => {
				event.preventDefault();

				onMouseDown?.(event);
			}}
			{...restOfProps}
		/>
	);
}
