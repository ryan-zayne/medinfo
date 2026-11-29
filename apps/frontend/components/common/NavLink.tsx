"use client";

import type { UrlObject } from "node:url";
import { isString } from "@zayne-labs/toolkit-type-helpers";
import type { Route } from "next";
import Link, { type LinkProps } from "next/link";
import { usePathname } from "next/navigation";
import type { AppRoutes } from "@/.next/types/routes";
import { cnMerge } from "@/lib/utils/cn";

export type MainAppRoutes<TRouteType extends string = AppRoutes> = Route<TRouteType>;

type NavLinkProps<TRouteType extends string = AppRoutes> = Omit<LinkProps<TRouteType>, "href"> & {
	href:
		(Omit<UrlObject, "pathname"> & { pathname: MainAppRoutes<TRouteType> }) | MainAppRoutes<TRouteType>;
	transitionType?: "navbar" | "no-transition" | "regular";
};

export function NavLink<TRouteType extends string = AppRoutes>(props: NavLinkProps<TRouteType>) {
	const { children, className, href, transitionType = "no-transition", ...restOfProps } = props;

	const pathname = usePathname();

	const isActive = pathname === (isString(href) ? href : href.pathname);

	return (
		<Link
			href={href as never}
			data-active={isActive}
			className={cnMerge(
				transitionType !== "no-transition" && "nav-link-transition",
				// eslint-disable-next-line tailwindcss-better/no-unknown-classes
				transitionType === "navbar" && "nav-mobile",
				className
			)}
			{...restOfProps}
		>
			{children}
		</Link>
	);
}

export function NavLinkEphemeral<TRouteType extends string = AppRoutes>(props: NavLinkProps<TRouteType>) {
	const { className, ...restOfProps } = props;

	return <NavLink className={cnMerge("contents", className)} {...restOfProps} />;
}
