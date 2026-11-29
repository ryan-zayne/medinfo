"use client";

import { useEditorState } from "@tiptap/react";
import { useEffect, useState } from "react";
import { cnMerge } from "@/lib/utils/cn";
import { shadcnButtonVariants } from "../../constants";
import { Form } from "../../form";
import * as Popover from "../../popover";
import { useRichTextEditorContext } from "../rte-context";
import { rteInputClassName, rtePopupClassName } from "../rte-styles";
import type { RichTextEditorPresetControlProps } from "../types";
import { RichTextEditorControl } from "./rte-control";

export function RichTextEditorLink(props: RichTextEditorPresetControlProps) {
	const { editor, icons, labels } = useRichTextEditorContext();

	const [isOpen, setIsOpen] = useState(false);

	const [url, setUrl] = useState("");

	const isActive = useEditorState({
		editor,
		selector: (context) => Boolean(context.editor?.isActive("link")),
	});

	// == Opening pre-fills the current link's href; closing clears the draft
	const handleOpenChange = (nextIsOpen: boolean) => {
		setUrl(nextIsOpen ? ((editor?.getAttributes("link").href as string | undefined) ?? "") : "");
		setIsOpen(nextIsOpen);
	};

	const saveLink = () => {
		if (!editor || editor.isDestroyed) return;

		const chain = editor.chain().focus().extendMarkRange("link");

		const href = url.trim();

		if (href === "") {
			chain.unsetLink().run();
		} else {
			chain.setLink({ href }).run();
		}

		handleOpenChange(false);
	};

	// == Opens on Mod-k (see LinkExtension), but only for the editor the shortcut was pressed in
	useEffect(() => {
		if (!editor) return;

		const controller = new AbortController();

		globalThis.addEventListener(
			"rte:edit-link",
			(event) => {
				if (event.detail.editor !== editor) return;

				setUrl((editor.getAttributes("link").href as string | undefined) ?? "");
				setIsOpen(true);
			},
			{ signal: controller.signal }
		);

		return () => controller.abort();
	}, [editor]);

	return (
		<Popover.Root open={isOpen} onOpenChange={handleOpenChange}>
			<Popover.Trigger asChild={true}>
				<RichTextEditorControl
					active={isActive ?? false}
					disabled={!editor}
					aria-label={labels.linkControlLabel}
					title={labels.linkControlLabel}
					{...props}
				>
					{icons.linkControlIcon}
				</RichTextEditorControl>
			</Popover.Trigger>

			<Popover.Content
				align="start"
				className={cnMerge(
					rtePopupClassName,
					"flex w-[320px] max-w-[calc(100vw-32px)] flex-col gap-2 p-3"
				)}
			>
				<p className="text-xs font-medium text-shadcn-muted-foreground">
					{labels.linkEditorInputLabel}
				</p>

				<div className="flex items-center gap-2">
					<Form.InputPrimitive
						type="url"
						autoFocus={true}
						value={url}
						placeholder={labels.linkEditorInputPlaceholder}
						aria-label={labels.linkEditorInputLabel}
						className={rteInputClassName}
						onChange={(event) => setUrl(event.target.value)}
						onKeyDown={(event) => {
							if (event.key !== "Enter") return;

							event.preventDefault();

							saveLink();
						}}
					/>
					<button
						type="button"
						className={shadcnButtonVariants({ className: "px-3", size: "lg" })}
						onClick={saveLink}
					>
						{labels.linkEditorSave}
					</button>
				</div>
			</Popover.Content>
		</Popover.Root>
	);
}
