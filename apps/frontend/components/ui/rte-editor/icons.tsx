// == Self-contained line icons, so the editor works without an icon library. Pass `icons` to RichTextEditor.Root
// == to swap any of them; the controls size them (size-4, size-3 in the compact variant)
const svgProps = {
	"aria-hidden": true,
	fill: "none",
	stroke: "currentColor",
	strokeLinecap: "round",
	strokeLinejoin: "round",
	strokeWidth: 2,
	viewBox: "0 0 24 24",
	xmlns: "http://www.w3.org/2000/svg",
} satisfies React.ComponentProps<"svg">;

export type RichTextEditorIcons = {
	alignCenterControlIcon: React.ReactNode;
	alignJustifyControlIcon: React.ReactNode;
	alignLeftControlIcon: React.ReactNode;
	alignRightControlIcon: React.ReactNode;
	blockquoteControlIcon: React.ReactNode;
	boldControlIcon: React.ReactNode;
	bulletListControlIcon: React.ReactNode;
	clearFormattingControlIcon: React.ReactNode;
	codeBlockControlIcon: React.ReactNode;
	codeControlIcon: React.ReactNode;
	dropdownIndicatorIcon: React.ReactNode;
	h1ControlIcon: React.ReactNode;
	h2ControlIcon: React.ReactNode;
	h3ControlIcon: React.ReactNode;
	h4ControlIcon: React.ReactNode;
	h5ControlIcon: React.ReactNode;
	h6ControlIcon: React.ReactNode;
	highlightControlIcon: React.ReactNode;
	hrControlIcon: React.ReactNode;
	imageEmbedControlIcon: React.ReactNode;
	italicControlIcon: React.ReactNode;
	linkControlIcon: React.ReactNode;
	orderedListControlIcon: React.ReactNode;
	redoControlIcon: React.ReactNode;
	strikeControlIcon: React.ReactNode;
	subscriptControlIcon: React.ReactNode;
	superscriptControlIcon: React.ReactNode;
	twitterEmbedControlIcon: React.ReactNode;
	underlineControlIcon: React.ReactNode;
	undoControlIcon: React.ReactNode;
	unlinkControlIcon: React.ReactNode;
	youtubeEmbedControlIcon: React.ReactNode;
};

export const DEFAULT_ICONS: RichTextEditorIcons = {
	alignCenterControlIcon: (
		<svg {...svgProps}>
			<line x1="4" y1="6" x2="20" y2="6" />
			<line x1="7" y1="12" x2="17" y2="12" />
			<line x1="5.5" y1="18" x2="18.5" y2="18" />
		</svg>
	),
	alignJustifyControlIcon: (
		<svg {...svgProps}>
			<line x1="4" y1="6" x2="20" y2="6" />
			<line x1="4" y1="12" x2="20" y2="12" />
			<line x1="4" y1="18" x2="20" y2="18" />
		</svg>
	),
	alignLeftControlIcon: (
		<svg {...svgProps}>
			<line x1="4" y1="6" x2="20" y2="6" />
			<line x1="4" y1="12" x2="14" y2="12" />
			<line x1="4" y1="18" x2="17" y2="18" />
		</svg>
	),
	alignRightControlIcon: (
		<svg {...svgProps}>
			<line x1="4" y1="6" x2="20" y2="6" />
			<line x1="10" y1="12" x2="20" y2="12" />
			<line x1="7" y1="18" x2="20" y2="18" />
		</svg>
	),
	blockquoteControlIcon: (
		<svg {...svgProps}>
			<path d="M7 8a3 3 0 0 0-3 3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H6a3 3 0 0 1 2-3" />
			<path d="M16 8a3 3 0 0 0-3 3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a3 3 0 0 1 2-3" />
		</svg>
	),
	boldControlIcon: (
		<svg {...svgProps}>
			<path d="M6 4h7a4 4 0 0 1 0 8H6z" />
			<path d="M6 12h9a4 4 0 0 1 0 8H6z" />
		</svg>
	),
	bulletListControlIcon: (
		<svg {...svgProps}>
			<line x1="9" y1="6" x2="21" y2="6" />
			<line x1="9" y1="12" x2="21" y2="12" />
			<line x1="9" y1="18" x2="21" y2="18" />
			<circle cx="4" cy="6" r="1.2" fill="currentColor" stroke="none" />
			<circle cx="4" cy="12" r="1.2" fill="currentColor" stroke="none" />
			<circle cx="4" cy="18" r="1.2" fill="currentColor" stroke="none" />
		</svg>
	),
	clearFormattingControlIcon: (
		<svg {...svgProps}>
			<path d="M4 7V4h16v3" />
			<path d="M5 20h6" />
			<path d="M13 4 8 20" />
			<path d="m16 16 5 5" />
			<path d="m21 16-5 5" />
		</svg>
	),
	codeBlockControlIcon: (
		<svg {...svgProps}>
			<rect x="3" y="3" width="18" height="18" rx="2" />
			<polyline points="10 9 8 12 10 15" />
			<polyline points="14 9 16 12 14 15" />
		</svg>
	),
	codeControlIcon: (
		<svg {...svgProps}>
			<polyline points="16 18 22 12 16 6" />
			<polyline points="8 6 2 12 8 18" />
		</svg>
	),
	dropdownIndicatorIcon: (
		<svg {...svgProps}>
			<path d="m6 9 6 6 6-6" />
		</svg>
	),
	h1ControlIcon: (
		<svg {...svgProps}>
			<path d="M4 6v12" />
			<path d="M12 6v12" />
			<path d="M4 12h8" />
			<path d="m17 10 3-2v8" />
		</svg>
	),
	h2ControlIcon: (
		<svg {...svgProps}>
			<path d="M4 6v12" />
			<path d="M12 6v12" />
			<path d="M4 12h8" />
			<path d="M17 9.5a2.5 2.5 0 0 1 4.8-1c0 2-4.8 2.5-4.8 5.5h5" />
		</svg>
	),
	h3ControlIcon: (
		<svg {...svgProps}>
			<path d="M4 6v12" />
			<path d="M12 6v12" />
			<path d="M4 12h8" />
			<path d="M17.5 9.5c1.5-1 3.5-.2 3.5 1.3a1.8 1.8 0 0 1-1.8 1.7" />
			<path d="M19.2 12.5a1.8 1.8 0 0 1 1.8 1.7c0 1.5-2 2.3-3.5 1.3" />
		</svg>
	),
	h4ControlIcon: (
		<svg {...svgProps}>
			<path d="M4 6v12" />
			<path d="M12 6v12" />
			<path d="M4 12h8" />
			<path d="M20 9v5h-4l3.5-5.5" />
			<path d="M20 14v3" />
		</svg>
	),
	h5ControlIcon: (
		<svg {...svgProps}>
			<path d="M4 6v12" />
			<path d="M12 6v12" />
			<path d="M4 12h8" />
			<path d="M21 9h-4v3.5c2.5-.7 4.5.3 4.5 2a2.3 2.3 0 0 1-4.3 1.3" />
		</svg>
	),
	h6ControlIcon: (
		<svg {...svgProps}>
			<path d="M4 6v12" />
			<path d="M12 6v12" />
			<path d="M4 12h8" />
			<path d="M20.5 9.5c-3 1-3.5 4-3.5 5.5a2.5 2.5 0 1 0 2.5-2.5c-1 0-2 .4-2.5 1" />
		</svg>
	),
	highlightControlIcon: (
		<svg {...svgProps}>
			<path d="M9 11 3 17v3h3l6-6" />
			<path d="M14 6l4-4 4 4-4 4" />
			<path d="m9 11 4-4 5 5-4 4" />
		</svg>
	),
	hrControlIcon: (
		<svg {...svgProps}>
			<line x1="4" y1="12" x2="20" y2="12" />
		</svg>
	),
	imageEmbedControlIcon: (
		<svg {...svgProps}>
			<rect x="3" y="3" width="18" height="18" rx="2" />
			<circle cx="9" cy="9" r="2" />
			<path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
		</svg>
	),
	italicControlIcon: (
		<svg {...svgProps}>
			<line x1="19" y1="4" x2="10" y2="4" />
			<line x1="14" y1="20" x2="5" y2="20" />
			<line x1="15" y1="4" x2="9" y2="20" />
		</svg>
	),
	linkControlIcon: (
		<svg {...svgProps}>
			<path d="M9 17H7a5 5 0 0 1 0-10h2" />
			<path d="M15 7h2a5 5 0 0 1 0 10h-2" />
			<line x1="8" y1="12" x2="16" y2="12" />
		</svg>
	),
	orderedListControlIcon: (
		<svg {...svgProps}>
			<line x1="10" y1="6" x2="21" y2="6" />
			<line x1="10" y1="12" x2="21" y2="12" />
			<line x1="10" y1="18" x2="21" y2="18" />
			<path d="M4 5h2v4" />
			<path d="M4 9h2" />
			<path d="M4 13h2.5L4 16h2.5" />
			<path d="M4 19h2.5" />
		</svg>
	),
	redoControlIcon: (
		<svg {...svgProps}>
			<path d="m15 14 5-5-5-5" />
			<path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
		</svg>
	),
	strikeControlIcon: (
		<svg {...svgProps}>
			<path d="M16 4H9.5a3.5 3.5 0 0 0-2.9 5.4" />
			<path d="M14.5 14.6a3.5 3.5 0 0 1-2.9 5.4H8" />
			<line x1="4" y1="12" x2="20" y2="12" />
		</svg>
	),
	subscriptControlIcon: (
		<svg {...svgProps}>
			<path d="m4 4 8 9" />
			<path d="m12 4-8 9" />
			<path d="M19 16h-3.5c0-1.6 3.5-1.9 3.5-3.8a1.8 1.8 0 0 0-3.3-1" />
		</svg>
	),
	superscriptControlIcon: (
		<svg {...svgProps}>
			<path d="m4 20 8-9" />
			<path d="m12 20-8-9" />
			<path d="M19 11h-3.5c0-1.6 3.5-1.9 3.5-3.8a1.8 1.8 0 0 0-3.3-1" />
		</svg>
	),
	twitterEmbedControlIcon: (
		<svg {...svgProps} fill="currentColor" stroke="none">
			<path d="M18.2 3.2h3.3l-7.2 8.2 8.5 11.2h-6.6l-5.2-6.8-6 6.8H2.7l7.7-8.8L2.3 3.2h6.8l4.7 6.2 5.4-6.2zm-1.2 17.3h1.8L7 4.8H5.1l11.9 15.7z" />
		</svg>
	),
	underlineControlIcon: (
		<svg {...svgProps}>
			<path d="M6 4v6a6 6 0 0 0 12 0V4" />
			<line x1="4" y1="20" x2="20" y2="20" />
		</svg>
	),
	undoControlIcon: (
		<svg {...svgProps}>
			<path d="M9 14 4 9l5-5" />
			<path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
		</svg>
	),
	unlinkControlIcon: (
		<svg {...svgProps}>
			<path d="M9 17H7a5 5 0 0 1-1.7-9.7" />
			<path d="M15 7h2a5 5 0 0 1 1.7 9.7" />
			<line x1="3" y1="3" x2="21" y2="21" />
		</svg>
	),
	youtubeEmbedControlIcon: (
		<svg {...svgProps}>
			<path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6a3 3 0 0 0-2.1 2.1C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8z" />
			<path d="M9.5 15.5V8.5l6.2 3.5z" />
		</svg>
	),
};
