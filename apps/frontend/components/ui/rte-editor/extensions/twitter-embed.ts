/* eslint-disable unicorn/no-this-outside-of-class -- TipTap binds `this` to the extension in its config methods */
import { mergeAttributes, Node, nodeInputRule } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { createDataAttribute } from "./embed-utils";
import { TwitterNodeView } from "./twitter-node-view";

declare module "@tiptap/core" {
	// eslint-disable-next-line ts-eslint/consistent-type-definitions -- module augmentation must merge into the interface
	interface Commands<ReturnType> {
		twitterEmbed: {
			setTwitterEmbed: (tweetId: string) => ReturnType;
		};
	}
}

export type TwitterEmbedAttributes = {
	align: string;
	height: number;
	tweetId: string | null;
	width: number;
};

export const TwitterEmbedExtension = Node.create({
	addAttributes() {
		return {
			align: createDataAttribute("align", { default: "center", parse: (value) => value }),
			height: createDataAttribute("height", { default: 400, parse: Number }),
			tweetId: createDataAttribute<string | null>("tweetId", {
				default: null,
				parse: (value) => value,
			}),
			width: createDataAttribute("width", { default: 550, parse: Number }),
		};
	},

	addCommands() {
		return {
			setTwitterEmbed:
				(tweetId) =>
				({ commands }) =>
					commands.insertContent({ attrs: { tweetId }, type: this.name }),
		};
	},

	addInputRules() {
		return [
			nodeInputRule({
				find: /https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)\/\w+\/status\/(\d+)/,
				getAttributes: (match) => ({ tweetId: match[1] }),
				type: this.type,
			}),
		];
	},

	addNodeView() {
		return ReactNodeViewRenderer(TwitterNodeView);
	},

	atom: true,

	draggable: true,

	group: "block",

	name: "twitter",

	parseHTML() {
		return [{ tag: 'div[data-type="twitter"]' }];
	},

	renderHTML({ HTMLAttributes }) {
		return ["div", mergeAttributes(HTMLAttributes, { "data-type": "twitter" })];
	},
});
