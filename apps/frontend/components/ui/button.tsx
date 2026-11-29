"use client";

import type { InferProps, PolymorphicPropsStrict } from "@zayne-labs/toolkit-react/utils";
import type { Prettify } from "@zayne-labs/toolkit-type-helpers";
import { tv, type VariantProps } from "tailwind-variants";
import { Slot } from "@/components/common/slot";
import { cnJoin } from "@/lib/utils/cn";
import { SpinnerIcon } from "../icons/SpinnerIcon";

export type ButtonProps = InferProps<"button">
	& Prettify<
		VariantProps<typeof buttonVariants> & {
			asChild?: boolean;
			isLoading?: boolean;
			loadingStyle?: "replace-content" | "side-by-side";
			unstyled?: boolean;
		}
	>;

const buttonVariants = tv({
	base: "flex items-center justify-center gap-2 rounded-[8px]",

	compoundVariants: [
		{
			className: "relative",
			isLoading: true,
			loadingStyle: "replace-content",
		},
		{
			className: "gap-1.5",
			isLoading: true,
			loadingStyle: "side-by-side",
		},
		{
			className: "hover:rounded-[16px]",
			size: "medium",
			withInteractions: true,
		},
		{
			className: "hover:bg-medinfo-primary-darker active:bg-medinfo-primary-lighter",
			isDisabled: false,
			theme: "primary",
			withInteractions: true,
		},
		{
			className: `hover:border-medinfo-primary-darker active:border-medinfo-primary-lighter
			active:text-medinfo-primary-lighter`,
			isDisabled: false,
			theme: "primary-outline",
			withInteractions: true,
		},
		{
			className: "hover:rounded-[50%] hover:shadow-none",
			size: "icon",
			withInteractions: true,
		},
	],

	defaultVariants: {
		size: "medium",
		theme: "primary",
	},

	variants: {
		disabled: {
			true: "cursor-not-allowed opacity-60",
		},

		isDisabled: {
			true: "cursor-not-allowed",
		},

		isLoading: {
			true: "",
		},

		loadingStyle: {
			"replace-content": "",
			"side-by-side": "",
		},

		size: {
			"full-width": "h-12 w-full px-6 text-base md:h-[64px] md:text-[18px] md:font-medium",

			icon: "size-12 md:size-16",

			large: "h-12 w-full px-6 text-base md:text-[18px] md:font-medium",

			medium: "h-12 px-6 text-base md:h-[64px] md:px-8 md:text-[18px] md:font-medium",

			none: "",
		},

		theme: {
			none: "",

			primary: "bg-medinfo-primary-main text-white",

			"primary-outline": "border-2 border-medinfo-primary-main bg-white text-medinfo-primary-main",

			"secondary-outline":
				"border-2 border-medinfo-secondary-lighter bg-transparent text-medinfo-secondary-lighter",
		},

		withInteractions: {
			true: `transition-[border-radius,box-shadow] duration-350 ease-[ease]
			hover:shadow-[0_4px_4px_0_hsl(0,0%,0%,0.12)]`,
		},
	},
});

function Button<TElement extends React.ElementType = "button">(
	props: PolymorphicPropsStrict<TElement, ButtonProps>
) {
	const {
		as: Element = "button",
		asChild,
		children,
		className,
		isDisabled = false,
		disabled = isDisabled,
		isLoading = false,
		loadingStyle = "replace-content",
		size,
		theme,
		type = "button",
		unstyled,
		withInteractions = true,
		...restOfProps
	} = props;

	const Component = asChild ? Slot.Root : Element;

	const BTN_CLASSES =
		!unstyled ?
			buttonVariants({
				className,
				disabled,
				isDisabled,
				isLoading,
				loadingStyle,
				size,
				theme,
				withInteractions,
			})
		:	className;

	const withIcon = (
		<>
			<Slot.Slottable>
				{loadingStyle === "replace-content" ?
					<div className="invisible contents">{children}</div>
				:	children}
			</Slot.Slottable>

			<span
				className={cnJoin(
					loadingStyle === "replace-content" && "absolute inset-0 inline-grid place-content-center",
					loadingStyle === "side-by-side" && "size-5"
				)}
			>
				<SpinnerIcon
					className={cnJoin(
						loadingStyle === "replace-content" && "size-6",
						loadingStyle === "side-by-side" && "size-full"
					)}
				/>
			</span>
		</>
	);

	// == This technique helps prevents content shift when replacing children with spinner icon
	return (
		<Component type={type} className={BTN_CLASSES} disabled={disabled || isDisabled} {...restOfProps}>
			{isLoading ? withIcon : children}
		</Component>
	);
}

export { Button };
