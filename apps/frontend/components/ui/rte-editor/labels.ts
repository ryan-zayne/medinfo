export type RichTextEditorLabels = {
	alignCenterControlLabel: string;
	alignControlLabel: string;
	alignJustifyControlLabel: string;
	alignLeftControlLabel: string;
	alignRightControlLabel: string;
	blockquoteControlLabel: string;
	boldControlLabel: string;
	bulletListControlLabel: string;
	clearFormattingControlLabel: string;
	codeBlockControlLabel: string;
	codeControlLabel: string;
	colorControlLabel: string;
	colorUnsetLabel: string;
	embedCancelLabel: string;
	embedInsertLabel: string;
	embedInvalidInputLabel: string;
	fontSizeControlLabel: string;
	h1ControlLabel: string;
	h2ControlLabel: string;
	h3ControlLabel: string;
	h4ControlLabel: string;
	h5ControlLabel: string;
	h6ControlLabel: string;
	highlightControlLabel: string;
	hrControlLabel: string;
	imageEmbedControlLabel: string;
	imageEmbedDescription: string;
	imageEmbedInputPlaceholder: string;
	italicControlLabel: string;
	linkControlLabel: string;
	linkEditorInputLabel: string;
	linkEditorInputPlaceholder: string;
	linkEditorSave: string;
	orderedListControlLabel: string;
	redoControlLabel: string;
	strikeControlLabel: string;
	subscriptControlLabel: string;
	superscriptControlLabel: string;
	twitterEmbedControlLabel: string;
	twitterEmbedDescription: string;
	twitterEmbedErrorLabel: string;
	twitterEmbedInputPlaceholder: string;
	twitterEmbedLoadingLabel: string;
	underlineControlLabel: string;
	undoControlLabel: string;
	unlinkControlLabel: string;
	youtubeEmbedControlLabel: string;
	youtubeEmbedDescription: string;
	youtubeEmbedFrameTitle: string;
	youtubeEmbedInputPlaceholder: string;
};

export const DEFAULT_LABELS: RichTextEditorLabels = {
	alignCenterControlLabel: "Align center",
	alignControlLabel: "Text alignment",
	alignJustifyControlLabel: "Align justify",
	alignLeftControlLabel: "Align left",
	alignRightControlLabel: "Align right",
	blockquoteControlLabel: "Blockquote",
	boldControlLabel: "Bold",
	bulletListControlLabel: "Bullet list",
	clearFormattingControlLabel: "Clear formatting",
	codeBlockControlLabel: "Code block",
	codeControlLabel: "Code",
	colorControlLabel: "Text color",
	colorUnsetLabel: "Default color",
	embedCancelLabel: "Cancel",
	embedInsertLabel: "Insert",
	embedInvalidInputLabel: "That doesn't look like a valid link or ID.",
	fontSizeControlLabel: "Font size",
	h1ControlLabel: "Heading 1",
	h2ControlLabel: "Heading 2",
	h3ControlLabel: "Heading 3",
	h4ControlLabel: "Heading 4",
	h5ControlLabel: "Heading 5",
	h6ControlLabel: "Heading 6",
	highlightControlLabel: "Highlight",
	hrControlLabel: "Horizontal rule",
	imageEmbedControlLabel: "Insert image",
	imageEmbedDescription: "Paste the image's web address.",
	imageEmbedInputPlaceholder: "https://example.com/image.png",
	italicControlLabel: "Italic",
	linkControlLabel: "Link",
	linkEditorInputLabel: "Enter URL",
	linkEditorInputPlaceholder: "https://example.com",
	linkEditorSave: "Save",
	orderedListControlLabel: "Ordered list",
	redoControlLabel: "Redo",
	strikeControlLabel: "Strikethrough",
	subscriptControlLabel: "Subscript",
	superscriptControlLabel: "Superscript",
	twitterEmbedControlLabel: "Embed post from X",
	twitterEmbedDescription: "Paste a post URL or ID.",
	twitterEmbedErrorLabel: "This post couldn't be loaded.",
	twitterEmbedInputPlaceholder: "https://x.com/user/status/...",
	twitterEmbedLoadingLabel: "Loading post...",
	underlineControlLabel: "Underline",
	undoControlLabel: "Undo",
	unlinkControlLabel: "Remove link",
	youtubeEmbedControlLabel: "Embed YouTube video",
	youtubeEmbedDescription: "Paste a YouTube video URL or ID.",
	youtubeEmbedFrameTitle: "YouTube video",
	youtubeEmbedInputPlaceholder: "https://youtube.com/watch?v=...",
};
