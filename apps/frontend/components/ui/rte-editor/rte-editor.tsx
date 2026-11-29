"use client";

import { EditorContent, useEditorState } from "@tiptap/react";
import { isFunction } from "@zayne-labs/toolkit-type-helpers";
import { useMemo } from "react";
import { tv } from "tailwind-variants";
import { cnMerge } from "@/lib/utils/cn";
import { DEFAULT_ICONS } from "./icons";
import { DEFAULT_LABELS } from "./labels";
import { RichTextEditorContextProvider, useRichTextEditorContext } from "./rte-context";
import type {
	RichTextEditorContentProps,
	RichTextEditorContextProps,
	RichTextEditorControlsGroupProps,
	RichTextEditorRootProps,
	RichTextEditorRootProviderProps,
	RichTextEditorToolbarProps,
} from "./types";
import { useRichTextEditor } from "./use-rich-text-editor";

const rteRootVariants = tv({
	base: "relative rounded-md border border-shadcn-border bg-shadcn-background",

	defaultVariants: {
		variant: "default",
	},

	variants: {
		variant: {
			compact: "",
			default: "",
			subtle: "border-transparent shadow-[0_1px_3px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.04)]",
		},
	},
});

export function RichTextEditorRootProvider(props: RichTextEditorRootProviderProps) {
	const { className, editor, icons, labels, variant = "default", ...restOfProps } = props;

	const contextValue = useMemo(
		() => ({
			editor,
			icons: { ...DEFAULT_ICONS, ...icons },
			labels: { ...DEFAULT_LABELS, ...labels },
			variant,
		}),
		[editor, icons, labels, variant]
	);

	return (
		<RichTextEditorContextProvider value={contextValue}>
			<div
				data-slot="rte-root"
				data-variant={variant}
				className={cnMerge(rteRootVariants({ variant }), className)}
				{...restOfProps}
			/>
		</RichTextEditorContextProvider>
	);
}

export function RichTextEditorRoot(props: RichTextEditorRootProps) {
	const {
		autofocus,
		defaultValue,
		editable,
		editorProps,
		extensions,
		onValueChange,
		placeholder,
		value,
		...restOfProps
	} = props;

	const editor = useRichTextEditor({
		autofocus,
		defaultValue,
		editable,
		editorProps,
		extensions,
		onValueChange,
		placeholder,
		value,
	});

	return <RichTextEditorRootProvider editor={editor} {...restOfProps} />;
}

export function RichTextEditorContext<TSlice = RichTextEditorRootProviderProps["editor"]>(
	props: RichTextEditorContextProps<TSlice>
) {
	const { children, selector } = props;

	const { editor } = useRichTextEditorContext();

	const slice = useEditorState({
		editor,
		selector: (context) =>
			selector && context.editor ? selector({ editor: context.editor }) : context.editor,
	}) as TSlice;

	return isFunction(children) ? children(slice) : children;
}

const rteToolbarVariants = tv({
	base: `flex flex-wrap items-center justify-center gap-1 rounded-t-md border-b border-shadcn-border
	bg-shadcn-background px-3 py-2 max-sm:scrollbar-none max-sm:flex-nowrap max-sm:justify-start
	max-sm:overflow-x-auto max-sm:[&::-webkit-scrollbar]:hidden`,

	defaultVariants: {
		sticky: false,
		variant: "default",
	},

	variants: {
		sticky: {
			true: "sticky z-10",
		},

		variant: {
			compact: "gap-0.5 border-b-0 bg-shadcn-muted px-1.5 py-1",
			default: "",
			subtle: "bg-shadcn-muted px-1.5 py-1",
		},
	},
});

export function RichTextEditorToolbar(props: RichTextEditorToolbarProps) {
	const { className, sticky = false, stickyOffset = 0, style, ...restOfProps } = props;

	const { editor, variant } = useRichTextEditorContext();

	const isEditable = useEditorState({
		editor,
		selector: (context) => context.editor?.isEditable ?? true,
	});

	// == A read-only editor has nothing to format, so the toolbar steps aside
	if (isEditable === false) {
		return null;
	}

	return (
		<div
			role="toolbar"
			data-slot="rte-toolbar"
			data-sticky={sticky || undefined}
			className={cnMerge(rteToolbarVariants({ sticky, variant }), className)}
			style={sticky ? { ...style, top: stickyOffset } : style}
			{...restOfProps}
		/>
	);
}

export function RichTextEditorControlsGroup(props: RichTextEditorControlsGroupProps) {
	const { className, ...restOfProps } = props;

	return (
		<div
			role="group"
			data-slot="rte-controls-group"
			className={cnMerge("flex items-center", className)}
			{...restOfProps}
		/>
	);
}

// == ProseMirror renders the document HTML itself, so its typography is styled through descendant variants
const rteContentVariants = tv({
	base: `w-full selection:bg-shadcn-primary/15 [&_.ProseMirror]:min-h-[140px] [&_.ProseMirror]:p-3
	[&_.ProseMirror]:outline-none [&_.ProseMirror>*:last-child]:mb-0 [&_.hljs-emphasis]:italic
	[&_.hljs-strong]:font-bold [&_:is(.hljs-comment,.hljs-quote)]:text-shadcn-muted-foreground
	[&_:is(.hljs-number,.hljs-meta,.hljs-built_in,.hljs-builtin-name,.hljs-literal,.hljs-type,.hljs-params)]:text-shadcn-destructive
	[&_:is(.hljs-title,.hljs-section,.hljs-keyword,.hljs-selector-tag)]:text-shadcn-accent-foreground
	[&_:is(.hljs-variable,.hljs-template-variable,.hljs-attribute,.hljs-tag,.hljs-regexp,.hljs-link,.hljs-name,.hljs-selector-id,.hljs-selector-class,.hljs-string,.hljs-symbol,.hljs-bullet)]:text-shadcn-primary
	[&_:is(h1,h2,h3,h4,h5,h6):first-child]:mt-0 [&_a]:cursor-pointer [&_a]:text-shadcn-primary
	[&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-shadcn-primary/80 [&_blockquote]:my-4
	[&_blockquote]:border-l-[3px] [&_blockquote]:border-shadcn-border [&_blockquote]:pl-4
	[&_blockquote]:text-shadcn-muted-foreground [&_blockquote]:italic [&_code]:rounded-sm [&_code]:border
	[&_code]:border-shadcn-border/50 [&_code]:bg-shadcn-muted [&_code]:px-1.5 [&_code]:py-0.5
	[&_code]:font-mono [&_code]:text-[0.875em] [&_code]:text-shadcn-foreground [&_h1]:mt-6 [&_h1]:mb-4
	[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:tracking-tight [&_h2]:mt-5 [&_h2]:mb-3 [&_h2]:text-xl
	[&_h2]:font-semibold [&_h2]:tracking-tight [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold
	[&_h4]:mt-3 [&_h4]:mb-2 [&_h4]:text-base [&_h4]:font-semibold [&_h5]:mt-3 [&_h5]:mb-2 [&_h5]:text-sm
	[&_h5]:font-semibold [&_h6]:mt-3 [&_h6]:mb-2 [&_h6]:text-sm [&_h6]:font-medium [&_hr]:my-6
	[&_hr]:border-0 [&_hr]:border-t [&_hr]:border-shadcn-border [&_img]:my-3 [&_img]:size-auto
	[&_img]:max-w-full [&_img]:rounded-md [&_img.ProseMirror-selectednode]:outline-2
	[&_img.ProseMirror-selectednode]:outline-shadcn-ring [&_li]:mt-0.5 [&_li]:leading-7 [&_li>p]:mb-0
	[&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-0 [&_p]:mb-3 [&_p]:leading-7
	[&_p.is-editor-empty:first-of-type]:before:pointer-events-none
	[&_p.is-editor-empty:first-of-type]:before:float-left [&_p.is-editor-empty:first-of-type]:before:h-0
	[&_p.is-editor-empty:first-of-type]:before:text-shadcn-muted-foreground
	[&_p.is-editor-empty:first-of-type]:before:content-[attr(data-placeholder)]
	[&_p.is-editor-empty:first-of-type]:before:select-none [&_pre]:my-4 [&_pre]:overflow-x-auto
	[&_pre]:rounded-md [&_pre]:border [&_pre]:border-shadcn-border [&_pre]:bg-shadcn-muted [&_pre]:p-4
	[&_pre]:font-mono [&_pre]:text-sm [&_pre]:text-shadcn-foreground [&_pre_code]:border-0
	[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-sm [&_pre_code]:text-inherit [&_ul]:mb-3
	[&_ul]:list-disc [&_ul]:pl-6`,

	defaultVariants: {
		variant: "default",
	},

	variants: {
		variant: {
			compact: "[&_.ProseMirror]:min-h-[100px] [&_.ProseMirror]:px-2.5 [&_.ProseMirror]:py-2",
			default: "",
			subtle: "[&_.ProseMirror]:p-3.5",
		},
	},
});

// == The wrapper is the positioning context for anything rendered over the document (e.g. a bubble menu)
export function RichTextEditorContent(props: RichTextEditorContentProps) {
	const { children, className, ...restOfProps } = props;

	const { editor, variant } = useRichTextEditorContext();

	return (
		<div data-slot="rte-content" className={cnMerge("relative", className)} {...restOfProps}>
			<EditorContent editor={editor} className={rteContentVariants({ variant })} />
			{children}
		</div>
	);
}
