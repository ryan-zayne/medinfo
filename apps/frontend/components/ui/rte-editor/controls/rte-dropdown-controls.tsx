"use client";

import { useEditorState } from "@tiptap/react";
/* eslint-disable unicorn/require-module-specifiers -- type-only imports that register each extension's commands */
import type {} from "@tiptap/extension-text-align";
import type {} from "@tiptap/extension-text-style";
/* eslint-enable unicorn/require-module-specifiers */
import { cnMerge } from "@/lib/utils/cn";
import * as DropdownMenu from "../../dropdown-menu";
import type { RichTextEditorIcons } from "../icons";
import type { RichTextEditorLabels } from "../labels";
import { useRichTextEditorContext } from "../rte-context";
import { rteMenuItemClassName, rtePopupClassName } from "../rte-styles";
import type {
	RichTextEditorColorProps,
	RichTextEditorFontSizeProps,
	RichTextEditorPresetControlProps,
} from "../types";
import { RichTextEditorControl } from "./rte-control";

// == Closing the menu skips Radix's refocus of the trigger, so focus stays in the editor the command just focused
function RichTextEditorDropdownControl(
	props: RichTextEditorPresetControlProps & {
		children: React.ReactNode;
		label: string;
		menu: React.ReactNode;
		onValueChange: (value: string) => void;
		selectedValue: string;
	}
) {
	const { children, className, label, menu, onValueChange, selectedValue, ...restOfProps } = props;

	const { editor, icons } = useRichTextEditorContext();

	return (
		<DropdownMenu.Root modal={false}>
			<DropdownMenu.Trigger asChild={true}>
				<RichTextEditorControl
					disabled={!editor}
					aria-label={label}
					title={label}
					className={cnMerge("w-auto gap-0.5 px-1 [&>svg:last-child]:size-3!", className)}
					{...restOfProps}
				>
					{children}
					{icons.dropdownIndicatorIcon}
				</RichTextEditorControl>
			</DropdownMenu.Trigger>

			<DropdownMenu.Content
				align="start"
				sideOffset={6}
				className={cnMerge(rtePopupClassName, "min-w-36 p-1")}
				onCloseAutoFocus={(event) => event.preventDefault()}
			>
				<DropdownMenu.RadioGroup value={selectedValue} onValueChange={onValueChange}>
					{menu}
				</DropdownMenu.RadioGroup>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	);
}

const DEFAULT_FONT_SIZES = [12, 14, 16, 18, 20, 24];

export function RichTextEditorFontSize(props: RichTextEditorFontSizeProps) {
	const { defaultSize = 14, sizes = DEFAULT_FONT_SIZES, ...restOfProps } = props;

	const { editor, labels } = useRichTextEditorContext();

	const fontSize = useEditorState({
		editor,
		selector: (context) =>
			(context.editor?.getAttributes("textStyle").fontSize as string | null | undefined) ?? null,
	});

	// == Only pixel sizes map onto the menu; anything else (e.g. pasted em sizes) shows the base size
	const currentSize = fontSize?.endsWith("px") ? Number(fontSize.slice(0, -2)) : defaultSize;

	return (
		<RichTextEditorDropdownControl
			label={labels.fontSizeControlLabel}
			selectedValue={String(currentSize)}
			menu={sizes.map((size) => (
				<DropdownMenu.RadioItem
					key={size}
					value={String(size)}
					withIndicator={false}
					className={cnMerge(rteMenuItemClassName, "tabular-nums")}
				>
					{size}
				</DropdownMenu.RadioItem>
			))}
			onValueChange={(size) => {
				if (!editor || editor.isDestroyed) return;

				const chain = editor.chain().focus();

				// == The base size is stored as no size at all, so the document doesn't fill up with redundant marks
				if (Number(size) === defaultSize) {
					chain.unsetFontSize().run();

					return;
				}

				chain.setFontSize(`${size}px`).run();
			}}
			{...restOfProps}
		>
			<span className="min-w-4 text-center text-xs tabular-nums">{currentSize}</span>
		</RichTextEditorDropdownControl>
	);
}

const alignOptions = [
	{ iconKey: "alignLeftControlIcon", labelKey: "alignLeftControlLabel", value: "left" },
	{ iconKey: "alignCenterControlIcon", labelKey: "alignCenterControlLabel", value: "center" },
	{ iconKey: "alignRightControlIcon", labelKey: "alignRightControlLabel", value: "right" },
	{ iconKey: "alignJustifyControlIcon", labelKey: "alignJustifyControlLabel", value: "justify" },
] as const satisfies ReadonlyArray<{
	iconKey: keyof RichTextEditorIcons;
	labelKey: keyof RichTextEditorLabels;
	value: string;
}>;

export function RichTextEditorAlign(props: RichTextEditorPresetControlProps) {
	const { editor, icons, labels } = useRichTextEditorContext();

	const currentAlign = useEditorState({
		editor,
		selector: (context) =>
			alignOptions.find((option) => context.editor?.isActive({ textAlign: option.value }))?.value
			?? "left",
	});

	const currentOption = alignOptions.find((option) => option.value === currentAlign) ?? alignOptions[0];

	return (
		<RichTextEditorDropdownControl
			label={labels.alignControlLabel}
			selectedValue={currentOption.value}
			menu={alignOptions.map((option) => (
				<DropdownMenu.RadioItem
					key={option.value}
					value={option.value}
					withIndicator={false}
					className={rteMenuItemClassName}
				>
					{icons[option.iconKey]}
					{labels[option.labelKey]}
				</DropdownMenu.RadioItem>
			))}
			onValueChange={(align) => {
				if (!editor || editor.isDestroyed) return;

				editor.chain().focus().setTextAlign(align).run();
			}}
			{...props}
		>
			{icons[currentOption.iconKey]}
		</RichTextEditorDropdownControl>
	);
}

const UNSET_COLOR = "__unset__";

const DEFAULT_COLORS = [
	"#ef4444",
	"#f97316",
	"#eab308",
	"#22c55e",
	"#3b82f6",
	"#8b5cf6",
	"#ec4899",
	"#64748b",
];

export function RichTextEditorColor(props: RichTextEditorColorProps) {
	const { colors = DEFAULT_COLORS, ...restOfProps } = props;

	const { editor, labels } = useRichTextEditorContext();

	const color = useEditorState({
		editor,
		selector: (context) =>
			(context.editor?.getAttributes("textStyle").color as string | null | undefined) ?? null,
	});

	return (
		<RichTextEditorDropdownControl
			label={labels.colorControlLabel}
			selectedValue={color ?? UNSET_COLOR}
			menu={
				<>
					<DropdownMenu.RadioItem
						value={UNSET_COLOR}
						withIndicator={false}
						className={rteMenuItemClassName}
					>
						<span
							aria-hidden={true}
							className="size-4 shrink-0 rounded-full border border-shadcn-border bg-current"
						/>
						{labels.colorUnsetLabel}
					</DropdownMenu.RadioItem>

					<div className="mt-1 grid grid-cols-4 gap-1 border-t border-shadcn-border pt-1">
						{colors.map((swatch) => (
							<DropdownMenu.RadioItem
								key={swatch}
								value={swatch}
								withIndicator={false}
								aria-label={swatch}
								title={swatch}
								className="flex size-8 cursor-pointer items-center justify-center rounded-md p-0
									focus:bg-shadcn-accent data-[state=checked]:bg-shadcn-accent"
							>
								<span
									aria-hidden={true}
									className="size-5 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]
										in-data-[state=checked]:ring-2 in-data-[state=checked]:ring-shadcn-ring
										in-data-[state=checked]:ring-offset-1"
									style={{ backgroundColor: swatch }}
								/>
							</DropdownMenu.RadioItem>
						))}
					</div>
				</>
			}
			onValueChange={(swatch) => {
				if (!editor || editor.isDestroyed) return;

				const chain = editor.chain().focus();

				if (swatch === UNSET_COLOR) {
					chain.unsetColor().run();

					return;
				}

				chain.setColor(swatch).run();
			}}
			{...restOfProps}
		>
			{/* == Unset shows the surrounding text color, so the swatch always matches what's typed */}
			<span
				aria-hidden={true}
				className="size-3.5 rounded-xs bg-current"
				style={{ color: color ?? undefined }}
			/>
		</RichTextEditorDropdownControl>
	);
}
