"use client";

import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { tw } from "@zayne-labs/toolkit-core";
import { useRef } from "react";

type ResizeDirection = "bottom" | "corner" | "right";

type ResizableNodeViewProps = NodeViewProps & {
	aspectRatio?: number;
	children: React.ReactNode;
	lockAspect?: boolean;
	maxWidth?: number;
	minWidth?: number;
};

const resizeHandleClassNames = {
	bottom: tw`absolute inset-x-0 -bottom-0.75 z-10 h-1.5 cursor-ns-resize touch-none after:absolute after:inset-x-1 after:bottom-px after:h-0.5 after:rounded-[1px] after:bg-shadcn-primary after:content-['']`,
	corner: tw`absolute -right-1.25 -bottom-1.25 z-10 size-3 cursor-nwse-resize touch-none rounded-xs border-2 border-shadcn-background bg-shadcn-primary`,
	right: tw`absolute inset-y-0 -right-0.75 z-10 w-1.5 cursor-ew-resize touch-none after:absolute after:inset-y-1 after:left-px after:w-0.5 after:rounded-[1px] after:bg-shadcn-primary after:content-['']`,
} satisfies Record<ResizeDirection, string>;

const DEFAULT_ASPECT_RATIO = 16 / 9;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

// == Wraps an embed (iframe, widget) so it can be aligned and resized; the final size is saved to the
// == node's width/height attributes when the drag ends. Pointer capture keeps the drag on the handle,
// == so no document listeners are needed and touch works too
export function ResizableNodeView(props: ResizableNodeViewProps) {
	const {
		aspectRatio = DEFAULT_ASPECT_RATIO,
		children,
		lockAspect = false,
		maxWidth = 1200,
		minWidth = 300,
		node,
		selected,
		updateAttributes,
		view,
	} = props;

	type ResizeSession = {
		direction: ResizeDirection;
		maxWidth: number;
		startHeight: number;
		startWidth: number;
		startX: number;
		startY: number;
	};

	const containerRef = useRef<HTMLDivElement>(null);

	const resizeSessionRef = useRef<ResizeSession | null>(null);

	const width = node.attrs.width as number | undefined;

	const height = node.attrs.height as number | undefined;

	const align = node.attrs.align as string | undefined;

	const getNextSize = (session: ResizeSession, event: React.PointerEvent) => {
		const hasHorizontalChange = session.direction !== "bottom";

		const hasVerticalChange = session.direction !== "right";

		const nextWidth =
			hasHorizontalChange ?
				clamp(session.startWidth + (event.clientX - session.startX), minWidth, session.maxWidth)
			:	session.startWidth;

		const nextHeight =
			hasVerticalChange ?
				clamp(
					session.startHeight + (event.clientY - session.startY),
					Math.round(minWidth / aspectRatio),
					Math.round(session.maxWidth / aspectRatio)
				)
			:	session.startHeight;

		if (!lockAspect) {
			return { height: nextHeight, width: nextWidth };
		}

		if (hasHorizontalChange) {
			return { height: Math.round(nextWidth / aspectRatio), width: nextWidth };
		}

		return { height: nextHeight, width: Math.round(nextHeight * aspectRatio) };
	};

	const getHandleProps = (direction: ResizeDirection) => ({
		className: resizeHandleClassNames[direction],
		onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
			const container = containerRef.current;

			if (!container) return;

			event.preventDefault();
			event.stopPropagation();
			event.currentTarget.setPointerCapture(event.pointerId);

			resizeSessionRef.current = {
				direction,
				maxWidth: Math.min(maxWidth, view.dom.parentElement?.offsetWidth ?? maxWidth),
				startHeight: container.offsetHeight,
				startWidth: container.offsetWidth,
				startX: event.clientX,
				startY: event.clientY,
			};
		},
		onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => {
			const session = resizeSessionRef.current;
			const container = containerRef.current;

			if (!session || !container) return;

			const nextSize = getNextSize(session, event);

			container.style.width = `${nextSize.width}px`;
			container.style.height = `${nextSize.height}px`;
		},
		onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => {
			const container = containerRef.current;

			if (!resizeSessionRef.current || !container) return;

			event.currentTarget.releasePointerCapture(event.pointerId);

			resizeSessionRef.current = null;

			updateAttributes({ height: container.offsetHeight, width: container.offsetWidth });
		},
	});

	return (
		<NodeViewWrapper
			data-align={align ?? "center"}
			data-selected={selected || undefined}
			className="group/embed my-4 data-[align=center]:text-center data-[align=left]:text-left
				data-[align=right]:text-right"
		>
			<div
				ref={containerRef}
				contentEditable={false}
				className="relative inline-block max-w-full rounded-md bg-shadcn-muted align-top
					group-data-selected/embed:outline-2 group-data-selected/embed:outline-offset-2
					group-data-selected/embed:outline-shadcn-primary"
				style={{
					height: height ? `${height}px` : "auto",
					minWidth: `${minWidth}px`,
					width: width ? `${width}px` : "100%",
				}}
			>
				<div className="size-full overflow-hidden rounded-md">{children}</div>

				{selected && (
					<>
						<div {...getHandleProps("right")} />
						<div {...getHandleProps("bottom")} />
						<div {...getHandleProps("corner")} />
					</>
				)}
			</div>
		</NodeViewWrapper>
	);
}
