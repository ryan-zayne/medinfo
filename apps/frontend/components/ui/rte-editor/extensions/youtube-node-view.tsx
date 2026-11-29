"use client";

import type { NodeViewProps } from "@tiptap/react";
import { useRichTextEditorContext } from "../rte-context";
import { getYouTubeVideoId } from "./embed-utils";
import { ResizableNodeView } from "./resizable-node-view";
import type { YouTubeEmbedAttributes } from "./youtube-embed";

export function YouTubeNodeView(props: NodeViewProps) {
	const { node } = props;

	const { labels } = useRichTextEditorContext();

	const { src } = node.attrs as YouTubeEmbedAttributes;

	const videoId = src && getYouTubeVideoId(src);

	return (
		<ResizableNodeView {...props} lockAspect={true} minWidth={320}>
			{videoId && (
				<iframe
					src={`https://www.youtube-nocookie.com/embed/${videoId}`}
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
					allowFullScreen={true}
					// == The player needs scripts and its own origin's storage; the pair is only unsafe for a
					// == same-origin frame, and this one is cross-origin (youtube-nocookie.com)
					// eslint-disable-next-line react/dom-no-unsafe-iframe-sandbox
					sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
					title={labels.youtubeEmbedFrameTitle}
					className="block aspect-video size-full border-0"
				/>
			)}
		</ResizableNodeView>
	);
}
