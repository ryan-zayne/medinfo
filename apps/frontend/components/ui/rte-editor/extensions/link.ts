/* eslint-disable unicorn/no-this-outside-of-class -- TipTap binds `this` to the extension in its config methods */
import type { Editor } from "@tiptap/core";
import TipTapLink from "@tiptap/extension-link";

declare global {
	// eslint-disable-next-line ts-eslint/consistent-type-definitions -- global augmentation must merge into the interface
	interface WindowEventMap {
		"rte:edit-link": CustomEvent<{ editor: Editor }>;
	}
}

// == Mod-k opens the link editor of the editor it was pressed in; the event carries that editor so
// == RichTextEditor.Link controls of other editors on the page ignore it
export const LinkExtension = TipTapLink.extend({
	addKeyboardShortcuts() {
		return {
			"Mod-k": () => {
				globalThis.dispatchEvent(
					new CustomEvent("rte:edit-link", { detail: { editor: this.editor } })
				);

				return true;
			},
		};
	},
}).configure({ openOnClick: false });
