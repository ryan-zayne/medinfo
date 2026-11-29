import type { Extensions } from "@tiptap/core";
import { Highlight } from "@tiptap/extension-highlight";
import { Image as ImageExtension } from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TextAlign } from "@tiptap/extension-text-align";
import { Color, FontSize, TextStyle } from "@tiptap/extension-text-style";
import { StarterKit } from "@tiptap/starter-kit";
import { LinkExtension } from "./link";
import { TwitterEmbedExtension } from "./twitter-embed";
import { YouTubeEmbedExtension } from "./youtube-embed";

export const createDefaultExtensions = (options: { placeholder?: string }): Extensions => {
	const { placeholder } = options;

	return [
		// == StarterKit's own link is swapped for LinkExtension, which adds the scoped Mod-k shortcut
		StarterKit.configure({ link: false }),
		LinkExtension,
		TextAlign.configure({ types: ["heading", "paragraph"] }),
		// == FontSize and Color store their values on the TextStyle mark
		TextStyle,
		FontSize,
		Color,
		Highlight,
		Subscript,
		Superscript,
		Placeholder.configure({ placeholder }),
		ImageExtension,
		YouTubeEmbedExtension,
		TwitterEmbedExtension,
	];
};
