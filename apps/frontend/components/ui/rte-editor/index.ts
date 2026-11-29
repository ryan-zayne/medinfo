"use client";

export * from "./rte-editor";

export { useRichTextEditorContext } from "./rte-context";

export * as RichTextEditor from "./rte-parts";

export { createDefaultExtensions } from "./extensions/default-extensions";
export { LinkExtension } from "./extensions/link";
export { TwitterEmbedExtension, type TwitterEmbedAttributes } from "./extensions/twitter-embed";
export { YouTubeEmbedExtension, type YouTubeEmbedAttributes } from "./extensions/youtube-embed";

export { DEFAULT_ICONS, type RichTextEditorIcons } from "./icons";
export { DEFAULT_LABELS, type RichTextEditorLabels } from "./labels";

export type {
	RichTextEditorColorProps,
	RichTextEditorContentProps,
	RichTextEditorContextProps,
	RichTextEditorControlProps,
	RichTextEditorControlsGroupProps,
	RichTextEditorFontSizeProps,
	RichTextEditorPresetControlProps,
	RichTextEditorRootProps,
	RichTextEditorRootProviderProps,
	RichTextEditorToolbarProps,
	RichTextEditorVariant,
	UseRichTextEditorProps,
} from "./types";

export * from "./use-rich-text-editor";
