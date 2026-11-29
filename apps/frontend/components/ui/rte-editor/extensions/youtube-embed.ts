/* eslint-disable unicorn/no-this-outside-of-class -- TipTap binds `this` to the extension in its config methods */
import { mergeAttributes, Node, nodeInputRule } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { createDataAttribute } from "./embed-utils";
import { YouTubeNodeView } from "./youtube-node-view";

declare module "@tiptap/core" {
	// eslint-disable-next-line ts-eslint/consistent-type-definitions -- module augmentation must merge into the interface
	interface Commands<ReturnType> {
		youtubeEmbed: {
			setYouTubeEmbed: (src: string) => ReturnType;
		};
	}
}

export type YouTubeEmbedAttributes = {
	align: string;
	height: number;
	src: string | null;
	width: number;
};

export const YouTubeEmbedExtension = Node.create({
	addAttributes() {
		return {
			align: createDataAttribute("align", { default: "center", parse: (value) => value }),
			height: createDataAttribute("height", { default: 315, parse: Number }),
			src: createDataAttribute<string | null>("src", { default: null, parse: (value) => value }),
			width: createDataAttribute("width", { default: 560, parse: Number }),
		};
	},

	addCommands() {
		return {
			setYouTubeEmbed:
				(src) =>
				({ commands }) =>
					commands.insertContent({ attrs: { src }, type: this.name }),
		};
	},

	addInputRules() {
		return [
			nodeInputRule({
				find: /https?:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\/(?:watch\?v=|embed\/|shorts\/|live\/|v\/)?[\w-]{11}/,
				getAttributes: (match) => ({ src: match[0] }),
				type: this.type,
			}),
		];
	},

	addNodeView() {
		return ReactNodeViewRenderer(YouTubeNodeView);
	},

	atom: true,

	draggable: true,

	group: "block",

	name: "youtube",

	parseHTML() {
		return [{ tag: 'div[data-type="youtube"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return ["div", mergeAttributes(HTMLAttributes, { "data-type": "youtube" })];
	},
});
