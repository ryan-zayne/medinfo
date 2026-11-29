"use client";

import type { NodeViewProps } from "@tiptap/react";
import { useEffect, useRef, useState } from "react";
import { useRichTextEditorContext } from "../rte-context";
import { ResizableNodeView } from "./resizable-node-view";
import type { TwitterEmbedAttributes } from "./twitter-embed";

type TwitterWidgets = {
	widgets: {
		createTweet: (tweetId: string, target: HTMLElement) => Promise<HTMLElement | undefined>;
	};
};

declare global {
	// == Set by widgets.js; `var` is what makes it readable as globalThis.twttr
	// eslint-disable-next-line vars-on-top
	var twttr: TwitterWidgets | undefined;
}

const TWITTER_WIDGETS_SCRIPT_URL = "https://platform.twitter.com/widgets.js";

let twitterWidgetsPromise: Promise<TwitterWidgets> | null = null;

// == widgets.js is injected once per page and shared by every tweet; a failed load is retried next time
const loadTwitterWidgets = () => {
	if (globalThis.twttr) {
		return Promise.resolve(globalThis.twttr);
	}

	twitterWidgetsPromise ??= new Promise<TwitterWidgets>((resolve, reject) => {
		const script = document.createElement("script");

		script.src = TWITTER_WIDGETS_SCRIPT_URL;
		script.async = true;

		script.addEventListener(
			"load",
			() => {
				if (globalThis.twttr) {
					resolve(globalThis.twttr);

					return;
				}

				reject(new Error("Twitter widgets did not initialise"));
			},
			{ once: true }
		);

		script.addEventListener(
			"error",
			() => {
				twitterWidgetsPromise = null;
				script.remove();

				reject(new Error("Twitter widgets failed to load"));
			},
			{ once: true }
		);

		document.body.append(script);
	});

	return twitterWidgetsPromise;
};

export function TwitterNodeView(props: NodeViewProps) {
	const { node } = props;

	const { labels } = useRichTextEditorContext();

	const { tweetId } = node.attrs as TwitterEmbedAttributes;

	const containerRef = useRef<HTMLDivElement>(null);

	const [status, setStatus] = useState<"error" | "loaded" | "loading">("loading");

	useEffect(() => {
		const container = containerRef.current;

		if (!container || !tweetId) return;

		let isCancelled = false;

		container.replaceChildren();

		loadTwitterWidgets()
			.then((twitter) => twitter.widgets.createTweet(tweetId, container))
			.then((tweetElement) => {
				if (isCancelled) return;

				setStatus(tweetElement ? "loaded" : "error");
			})
			.catch(() => {
				if (isCancelled) return;

				setStatus("error");
			});

		return () => {
			isCancelled = true;
		};
	}, [tweetId]);

	return (
		<ResizableNodeView {...props} lockAspect={false} minWidth={300}>
			{status !== "loaded" && (
				<p className="p-8 text-center text-sm text-shadcn-muted-foreground">
					{status === "loading" ? labels.twitterEmbedLoadingLabel : labels.twitterEmbedErrorLabel}
				</p>
			)}
			<div ref={containerRef} />
		</ResizableNodeView>
	);
}
