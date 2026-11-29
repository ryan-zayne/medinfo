import type { Content, Editor, Extensions } from "@tiptap/core";
import type { UseEditorOptions } from "@tiptap/react";
import type { InferProps } from "@zayne-labs/toolkit-react/utils";
import type { Toggle } from "../toggle";
import type { RichTextEditorIcons } from "./icons";
import type { RichTextEditorLabels } from "./labels";

export type RichTextEditorVariant = "compact" | "default" | "subtle";

export type UseRichTextEditorProps = Omit<UseEditorOptions, "content" | "editable" | "extensions"> & {
	/**
	 * Initial content (HTML string or TipTap JSON) for an uncontrolled editor
	 */
	defaultValue?: Content;

	/**
	 * Whether the content can be edited. The toolbar hides itself while the editor is read-only
	 * @default true
	 */
	editable?: boolean;

	/**
	 * Extra extensions, added after the defaults (StarterKit, Link, TextAlign, TextStyle, FontSize, Color,
	 * Highlight, Subscript, Superscript, Placeholder, Image and the YouTube / Twitter embeds). Pass a function
	 * to replace or filter the defaults instead. Read when the editor is created, so keep the reference stable
	 */
	extensions?: Extensions | ((context: { defaultExtensions: Extensions }) => Extensions);

	/**
	 * Called with the content as HTML on every change
	 */
	onValueChange?: (context: { editor: Editor; value: string }) => void;

	/**
	 * Text shown while the editor is empty
	 */
	placeholder?: string;

	/**
	 * Content as HTML, for a controlled editor. Pair with `onValueChange`
	 */
	value?: string;
};

type RichTextEditorSharedProps = {
	/**
	 * Replaces any of the default control icons
	 */
	icons?: Partial<RichTextEditorIcons>;

	/**
	 * Replaces any of the default control labels (aria-label, title and dialog text)
	 */
	labels?: Partial<RichTextEditorLabels>;

	/**
	 * @default "default"
	 */
	variant?: RichTextEditorVariant;
};

// == Root takes the common editor options directly; anything more advanced goes through
// == useRichTextEditor + RootProvider
type RootEditorOptionKeys =
	| "autofocus"
	| "defaultValue"
	| "editable"
	| "editorProps"
	| "extensions"
	| "onValueChange"
	| "placeholder"
	| "value";

export type RichTextEditorRootProps = Omit<InferProps<"div">, RootEditorOptionKeys>
	& Pick<UseRichTextEditorProps, RootEditorOptionKeys>
	& RichTextEditorSharedProps;

export type RichTextEditorRootProviderProps = InferProps<"div">
	& RichTextEditorSharedProps & {
		/**
		 * An editor from useRichTextEditor, for when the parent needs the instance
		 */
		editor: Editor | null;
	};

export type RichTextEditorContextProps<TSlice> = {
	children: React.ReactNode | ((slice: TSlice) => React.ReactNode);

	/**
	 * Picks what the children need from the editor; they re-render whenever the result changes
	 */
	selector?: (context: { editor: Editor }) => TSlice;
};

export type RichTextEditorToolbarProps = InferProps<"div"> & {
	/**
	 * Keeps the toolbar visible while the content scrolls
	 */
	sticky?: boolean;

	/**
	 * Distance from the top of the scroll container when sticky
	 * @default 0
	 */
	stickyOffset?: number | string;
};

export type RichTextEditorContentProps = InferProps<"div">;

export type RichTextEditorControlsGroupProps = InferProps<"div">;

export type RichTextEditorControlProps = Omit<
	React.ComponentProps<typeof Toggle>,
	"defaultPressed" | "onPressedChange" | "pressed"
> & {
	active?: boolean;
};

// == Props for the built-in controls, which supply their own icon, label and active state
export type RichTextEditorPresetControlProps = Omit<RichTextEditorControlProps, "active" | "children">;

export type RichTextEditorFontSizeProps = RichTextEditorPresetControlProps & {
	/**
	 * The size shown when the selection has no explicit font size, i.e. the editor's base size
	 * @default 14
	 */
	defaultSize?: number;
	/**
	 * The pixel sizes offered in the menu
	 * @default [12, 14, 16, 18, 20, 24]
	 */
	sizes?: number[];
};

export type RichTextEditorColorProps = RichTextEditorPresetControlProps & {
	/**
	 * Any CSS colors offered as swatches; a "default color" entry that unsets the color is always listed first
	 */
	colors?: string[];
};
