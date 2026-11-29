"use client";

import { useEditorState, type ChainedCommands, type Editor } from "@tiptap/react";
/* eslint-disable unicorn/require-module-specifiers -- type-only imports that register each extension's commands */
import type {} from "@tiptap/extension-highlight";
import type {} from "@tiptap/extension-subscript";
import type {} from "@tiptap/extension-superscript";
import type {} from "@tiptap/extension-text-align";
import type {} from "@tiptap/starter-kit";
/* eslint-enable unicorn/require-module-specifiers */
import type { RichTextEditorIcons } from "../icons";
import type { RichTextEditorLabels } from "../labels";
import { useRichTextEditorContext } from "../rte-context";
import type { RichTextEditorPresetControlProps } from "../types";
import { RichTextEditorControl } from "./rte-control";

// == The empty type imports above register each extension's commands on ChainedCommands, so `run` is typed

type CreateControlOptions = {
	iconKey: keyof RichTextEditorIcons;
	isActive?: (context: { editor: Editor }) => boolean;
	isDisabled?: (context: { editor: Editor }) => boolean;
	label: keyof RichTextEditorLabels;
	run: (context: { chain: ChainedCommands }) => ChainedCommands;
};

const createControl = (options: CreateControlOptions) => {
	const { iconKey, isActive, isDisabled, label, run } = options;

	function PresetControl(props: RichTextEditorPresetControlProps) {
		const { onClick, ...restOfProps } = props;

		const { editor, icons, labels } = useRichTextEditorContext();

		const controlState = useEditorState({
			editor,
			selector: (context) => {
				if (!context.editor || context.editor.isDestroyed) {
					return { isActive: false, isDisabled: true };
				}

				return {
					isActive: isActive?.({ editor: context.editor }) ?? false,
					isDisabled: isDisabled?.({ editor: context.editor }) ?? false,
				};
			},
		});

		return (
			<RichTextEditorControl
				active={controlState?.isActive}
				disabled={controlState?.isDisabled ?? true}
				aria-label={labels[label]}
				title={labels[label]}
				onClick={(event) => {
					onClick?.(event);

					if (!editor || editor.isDestroyed) return;

					run({ chain: editor.chain().focus() }).run();
				}}
				{...restOfProps}
			>
				{icons[iconKey]}
			</RichTextEditorControl>
		);
	}

	PresetControl.displayName = `RichTextEditor.${label.replace("ControlLabel", "")}`;

	return PresetControl;
};

export const RichTextEditorBold = createControl({
	iconKey: "boldControlIcon",
	isActive: ({ editor }) => editor.isActive("bold"),
	label: "boldControlLabel",
	run: ({ chain }) => chain.toggleBold(),
});

export const RichTextEditorItalic = createControl({
	iconKey: "italicControlIcon",
	isActive: ({ editor }) => editor.isActive("italic"),
	label: "italicControlLabel",
	run: ({ chain }) => chain.toggleItalic(),
});

export const RichTextEditorUnderline = createControl({
	iconKey: "underlineControlIcon",
	isActive: ({ editor }) => editor.isActive("underline"),
	label: "underlineControlLabel",
	run: ({ chain }) => chain.toggleUnderline(),
});

export const RichTextEditorStrikethrough = createControl({
	iconKey: "strikeControlIcon",
	isActive: ({ editor }) => editor.isActive("strike"),
	label: "strikeControlLabel",
	run: ({ chain }) => chain.toggleStrike(),
});

export const RichTextEditorClearFormatting = createControl({
	iconKey: "clearFormattingControlIcon",
	label: "clearFormattingControlLabel",
	run: ({ chain }) => chain.unsetAllMarks(),
});

export const RichTextEditorCode = createControl({
	iconKey: "codeControlIcon",
	isActive: ({ editor }) => editor.isActive("code"),
	label: "codeControlLabel",
	run: ({ chain }) => chain.toggleCode(),
});

export const RichTextEditorCodeBlock = createControl({
	iconKey: "codeBlockControlIcon",
	isActive: ({ editor }) => editor.isActive("codeBlock"),
	label: "codeBlockControlLabel",
	run: ({ chain }) => chain.toggleCodeBlock(),
});

export const RichTextEditorH1 = createControl({
	iconKey: "h1ControlIcon",
	isActive: ({ editor }) => editor.isActive("heading", { level: 1 }),
	label: "h1ControlLabel",
	run: ({ chain }) => chain.toggleHeading({ level: 1 }),
});

export const RichTextEditorH2 = createControl({
	iconKey: "h2ControlIcon",
	isActive: ({ editor }) => editor.isActive("heading", { level: 2 }),
	label: "h2ControlLabel",
	run: ({ chain }) => chain.toggleHeading({ level: 2 }),
});

export const RichTextEditorH3 = createControl({
	iconKey: "h3ControlIcon",
	isActive: ({ editor }) => editor.isActive("heading", { level: 3 }),
	label: "h3ControlLabel",
	run: ({ chain }) => chain.toggleHeading({ level: 3 }),
});

export const RichTextEditorH4 = createControl({
	iconKey: "h4ControlIcon",
	isActive: ({ editor }) => editor.isActive("heading", { level: 4 }),
	label: "h4ControlLabel",
	run: ({ chain }) => chain.toggleHeading({ level: 4 }),
});

export const RichTextEditorH5 = createControl({
	iconKey: "h5ControlIcon",
	isActive: ({ editor }) => editor.isActive("heading", { level: 5 }),
	label: "h5ControlLabel",
	run: ({ chain }) => chain.toggleHeading({ level: 5 }),
});

export const RichTextEditorH6 = createControl({
	iconKey: "h6ControlIcon",
	isActive: ({ editor }) => editor.isActive("heading", { level: 6 }),
	label: "h6ControlLabel",
	run: ({ chain }) => chain.toggleHeading({ level: 6 }),
});

export const RichTextEditorBulletList = createControl({
	iconKey: "bulletListControlIcon",
	isActive: ({ editor }) => editor.isActive("bulletList"),
	label: "bulletListControlLabel",
	run: ({ chain }) => chain.toggleBulletList(),
});

export const RichTextEditorOrderedList = createControl({
	iconKey: "orderedListControlIcon",
	isActive: ({ editor }) => editor.isActive("orderedList"),
	label: "orderedListControlLabel",
	run: ({ chain }) => chain.toggleOrderedList(),
});

export const RichTextEditorBlockquote = createControl({
	iconKey: "blockquoteControlIcon",
	isActive: ({ editor }) => editor.isActive("blockquote"),
	label: "blockquoteControlLabel",
	run: ({ chain }) => chain.toggleBlockquote(),
});

export const RichTextEditorHr = createControl({
	iconKey: "hrControlIcon",
	label: "hrControlLabel",
	run: ({ chain }) => chain.setHorizontalRule(),
});

export const RichTextEditorUnlink = createControl({
	iconKey: "unlinkControlIcon",
	isDisabled: ({ editor }) => !editor.isActive("link"),
	label: "unlinkControlLabel",
	run: ({ chain }) => chain.extendMarkRange("link").unsetLink(),
});

export const RichTextEditorUndo = createControl({
	iconKey: "undoControlIcon",
	isDisabled: ({ editor }) => !editor.can().undo(),
	label: "undoControlLabel",
	run: ({ chain }) => chain.undo(),
});

export const RichTextEditorRedo = createControl({
	iconKey: "redoControlIcon",
	isDisabled: ({ editor }) => !editor.can().redo(),
	label: "redoControlLabel",
	run: ({ chain }) => chain.redo(),
});

export const RichTextEditorAlignLeft = createControl({
	iconKey: "alignLeftControlIcon",
	isActive: ({ editor }) => editor.isActive({ textAlign: "left" }),
	label: "alignLeftControlLabel",
	run: ({ chain }) => chain.setTextAlign("left"),
});

export const RichTextEditorAlignCenter = createControl({
	iconKey: "alignCenterControlIcon",
	isActive: ({ editor }) => editor.isActive({ textAlign: "center" }),
	label: "alignCenterControlLabel",
	run: ({ chain }) => chain.setTextAlign("center"),
});

export const RichTextEditorAlignRight = createControl({
	iconKey: "alignRightControlIcon",
	isActive: ({ editor }) => editor.isActive({ textAlign: "right" }),
	label: "alignRightControlLabel",
	run: ({ chain }) => chain.setTextAlign("right"),
});

export const RichTextEditorAlignJustify = createControl({
	iconKey: "alignJustifyControlIcon",
	isActive: ({ editor }) => editor.isActive({ textAlign: "justify" }),
	label: "alignJustifyControlLabel",
	run: ({ chain }) => chain.setTextAlign("justify"),
});

export const RichTextEditorHighlight = createControl({
	iconKey: "highlightControlIcon",
	isActive: ({ editor }) => editor.isActive("highlight"),
	label: "highlightControlLabel",
	run: ({ chain }) => chain.toggleHighlight(),
});

export const RichTextEditorSubscript = createControl({
	iconKey: "subscriptControlIcon",
	isActive: ({ editor }) => editor.isActive("subscript"),
	label: "subscriptControlLabel",
	run: ({ chain }) => chain.toggleSubscript(),
});

export const RichTextEditorSuperscript = createControl({
	iconKey: "superscriptControlIcon",
	isActive: ({ editor }) => editor.isActive("superscript"),
	label: "superscriptControlLabel",
	run: ({ chain }) => chain.toggleSuperscript(),
});
