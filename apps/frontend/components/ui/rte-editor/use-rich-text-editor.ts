import { useEditor } from "@tiptap/react";
import { useCallbackRef } from "@zayne-labs/toolkit-react";
import { isFunction } from "@zayne-labs/toolkit-type-helpers";
import { useEffect, useMemo } from "react";
import { createDefaultExtensions } from "./extensions/default-extensions";
import type { UseRichTextEditorProps } from "./types";

export const useRichTextEditor = (props?: UseRichTextEditorProps) => {
	const {
		defaultValue,
		editable = true,
		extensions,
		onUpdate,
		onValueChange,
		placeholder,
		value,
		...restOfOptions
	} = props ?? {};

	const stableOnUpdate = useCallbackRef(onUpdate);

	const stableOnValueChange = useCallbackRef(onValueChange);

	// == Default instances are only recreated when placeholder changes. useEditor compares extensions element by
	// == element, so an inline `extensions` array or function stays cheap as long as its entries are stable
	const defaultExtensions = useMemo(() => createDefaultExtensions({ placeholder }), [placeholder]);

	const editor = useEditor({
		...restOfOptions,
		content: value ?? defaultValue,
		editable,
		extensions:
			isFunction(extensions) ?
				extensions({ defaultExtensions })
			:	[...defaultExtensions, ...(extensions ?? [])],
		onUpdate: (context) => {
			stableOnUpdate?.(context);

			stableOnValueChange?.({ editor: context.editor, value: context.editor.getHTML() });
		},
	});

	/* eslint-disable react-you-might-not-need-an-effect/no-event-handler -- the effects sync props into the TipTap editor, an external system */
	// == useEditor keeps the editor's current editability when options change after mount, so a changed
	// == `editable` prop has to be applied to the editor explicitly
	useEffect(() => {
		if (editor.isEditable === editable) return;

		editor.setEditable(editable);
	}, [editor, editable]);

	// == Controlled mode: write external values into the editor without echoing them back through
	// == onValueChange, and skip values the editor already holds so typing never resets the cursor.
	// == An empty string matches an empty document, since forms usually store "" rather than "<p></p>"
	useEffect(() => {
		const isAlreadyInEditor = value === editor.getHTML() || (value === "" && editor.isEmpty);

		if (editor.isDestroyed || value === undefined || isAlreadyInEditor) return;

		editor.commands.setContent(value, { emitUpdate: false });
	}, [editor, value]);
	/* eslint-enable react-you-might-not-need-an-effect/no-event-handler -- the effects sync props into the TipTap editor, an external system */

	return editor;
};
