import type { Editor } from "@tiptap/react";
import { createCustomContext } from "@zayne-labs/toolkit-react";
import type { RichTextEditorIcons } from "./icons";
import type { RichTextEditorLabels } from "./labels";
import type { RichTextEditorVariant } from "./types";

type RichTextEditorContextType = {
	editor: Editor | null;
	icons: RichTextEditorIcons;
	labels: RichTextEditorLabels;
	variant: RichTextEditorVariant;
};

export const [RichTextEditorContextProvider, useRichTextEditorContext] =
	createCustomContext<RichTextEditorContextType>({
		hookName: "useRichTextEditorContext",
		name: "RichTextEditorContext",
		providerName: "RichTextEditorRoot",
	});
