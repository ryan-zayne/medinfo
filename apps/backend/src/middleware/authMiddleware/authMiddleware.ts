import { AUTH_COOKIE_NAMES } from "@medinfo/shared/constants";
import { createMiddleware } from "hono/factory";
import type { HonoAppBindings } from "@/lib/types/common";
import { getCookie, setCookie } from "@/lib/utils/cookie";
import { requestContext } from "./requestContext";
import { validateUserSession } from "./validateUserSession";

const authMiddleware = createMiddleware<HonoAppBindings>(async (ctx, next) => {
	await requestContext.run({ honoCtx: ctx }, async () => {
		const { currentUser, newZayneAccessTokenResult } = await validateUserSession({
			zayneAccessToken: getCookie(ctx, AUTH_COOKIE_NAMES.ACCESS_TOKEN),
			zayneRefreshToken: getCookie(ctx, AUTH_COOKIE_NAMES.REFRESH_TOKEN),
		});

		if (newZayneAccessTokenResult) {
			setCookie(ctx, {
				expires: newZayneAccessTokenResult.expiresAt,
				name: AUTH_COOKIE_NAMES.ACCESS_TOKEN,
				value: newZayneAccessTokenResult.token,
			});
		}

		ctx.set("currentUser", currentUser);

		ctx.get("logger")?.assign({
			userEmail: currentUser.email,
			userId: currentUser.id,
			userName: currentUser.fullName,
			userRole: currentUser.role,
		});

		await next();
	});
});

export { authMiddleware };
