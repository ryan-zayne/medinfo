"use client";

import { useEditorState, type ChainedCommands } from "@tiptap/react";
import { useState } from "react";
import { cnMerge } from "@/lib/utils/cn";
import { shadcnButtonVariants } from "../../constants";
import * as Dialog from "../../dialog";
import { Form } from "../../form";
import { getImageUrl, getTweetId, getYouTubeVideoId } from "../extensions/embed-utils";
import type { RichTextEditorIcons } from "../icons";
import type { RichTextEditorLabels } from "../labels";
import { useRichTextEditorContext } from "../rte-context";
import { rteInputClassName, rtePopupClassName } from "../rte-styles";
import type { RichTextEditorPresetControlProps } from "../types";
import { RichTextEditorControl } from "./rte-control";

type EmbedKind = "image" | "twitter" | "youtube";

type EmbedConfig = {
	descriptionLabel: keyof RichTextEditorLabels;
	iconKey: keyof RichTextEditorIcons;
	insert: (context: { chain: ChainedCommands; embedId: string; input: string }) => ChainedCommands;
	label: keyof RichTextEditorLabels;
	nodeName: string;
	parseEmbedId: (input: string) => string | null;
	placeholderLabel: keyof RichTextEditorLabels;
};

const embedConfigs = {
	image: {
		descriptionLabel: "imageEmbedDescription",
		iconKey: "imageEmbedControlIcon",
		insert: ({ chain, embedId }) => chain.setImage({ src: embedId }),
		label: "imageEmbedControlLabel",
		nodeName: "image",
		parseEmbedId: getImageUrl,
		placeholderLabel: "imageEmbedInputPlaceholder",
	},
	twitter: {
		descriptionLabel: "twitterEmbedDescription",
		iconKey: "twitterEmbedControlIcon",
		insert: ({ chain, embedId }) => chain.setTwitterEmbed(embedId),
		label: "twitterEmbedControlLabel",
		nodeName: "twitter",
		parseEmbedId: getTweetId,
		placeholderLabel: "twitterEmbedInputPlaceholder",
	},
	youtube: {
		descriptionLabel: "youtubeEmbedDescription",
		iconKey: "youtubeEmbedControlIcon",
		insert: ({ chain, input }) => chain.setYouTubeEmbed(input.trim()),
		label: "youtubeEmbedControlLabel",
		nodeName: "youtube",
		parseEmbedId: getYouTubeVideoId,
		placeholderLabel: "youtubeEmbedInputPlaceholder",
	},
} satisfies Record<EmbedKind, EmbedConfig>;

function RichTextEditorEmbedControl(props: RichTextEditorPresetControlProps & { kind: EmbedKind }) {
	const { kind, ...restOfProps } = props;

	const config = embedConfigs[kind];

	const { editor, icons, labels } = useRichTextEditorContext();

	const [isOpen, setIsOpen] = useState(false);

	const [input, setInput] = useState("");

	const isActive = useEditorState({
		editor,
		selector: (context) => Boolean(context.editor?.isActive(config.nodeName)),
	});

	const embedId = config.parseEmbedId(input);

	const isInvalid = input.trim() !== "" && embedId === null;

	const handleOpenChange = (nextIsOpen: boolean) => {
		setInput("");
		setIsOpen(nextIsOpen);
	};

	// == React bubbles submit through the dialog's portal, so stopping it keeps a surrounding form from submitting
	const insertEmbed = (event: React.SyntheticEvent) => {
		event.preventDefault();
		event.stopPropagation();

		if (!editor || editor.isDestroyed || !embedId) return;

		config.insert({ chain: editor.chain().focus(), embedId, input }).run();

		handleOpenChange(false);
	};

	return (
		<Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
			<Dialog.Trigger asChild={true}>
				<RichTextEditorControl
					active={isActive ?? false}
					disabled={!editor}
					aria-label={labels[config.label]}
					title={labels[config.label]}
					{...restOfProps}
				>
					{icons[config.iconKey]}
				</RichTextEditorControl>
			</Dialog.Trigger>

			<Dialog.Content
				withCloseButton={false}
				className={cnMerge(rtePopupClassName, "w-[calc(100%-32px)] max-w-[420px] gap-0 p-5")}
			>
				<form className="flex flex-col gap-5" onSubmit={insertEmbed}>
					<Dialog.Header className="gap-1 text-left">
						<Dialog.Title className="text-base">{labels[config.label]}</Dialog.Title>
						<Dialog.Description>{labels[config.descriptionLabel]}</Dialog.Description>
					</Dialog.Header>

					<div className="flex flex-col gap-1.5">
						<Form.InputPrimitive
							type="text"
							inputMode="url"
							autoFocus={true}
							value={input}
							placeholder={labels[config.placeholderLabel]}
							aria-label={labels[config.label]}
							aria-invalid={isInvalid || undefined}
							className={rteInputClassName}
							onChange={(event) => setInput(event.target.value)}
						/>
						{isInvalid && (
							<p role="alert" className="text-xs text-shadcn-destructive">
								{labels.embedInvalidInputLabel}
							</p>
						)}
					</div>

					<Dialog.Footer className="flex-row justify-end gap-2">
						<Dialog.Close
							type="button"
							className={shadcnButtonVariants({ size: "lg", variant: "outline" })}
						>
							{labels.embedCancelLabel}
						</Dialog.Close>
						<button
							type="submit"
							disabled={!embedId}
							className={shadcnButtonVariants({ className: "px-4", size: "lg" })}
						>
							{labels.embedInsertLabel}
						</button>
					</Dialog.Footer>
				</form>
			</Dialog.Content>
		</Dialog.Root>
	);
}

// == Each requires its extension (Image / YouTubeEmbedExtension / TwitterEmbedExtension) in the editor's extensions
export function RichTextEditorImage(props: RichTextEditorPresetControlProps) {
	return <RichTextEditorEmbedControl kind="image" {...props} />;
}

export function RichTextEditorYouTubeEmbed(props: RichTextEditorPresetControlProps) {
	return <RichTextEditorEmbedControl kind="youtube" {...props} />;
}

export function RichTextEditorTwitterEmbed(props: RichTextEditorPresetControlProps) {
	return <RichTextEditorEmbedControl kind="twitter" {...props} />;
}
