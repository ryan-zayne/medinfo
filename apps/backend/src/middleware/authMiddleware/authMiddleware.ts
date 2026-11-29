import { createMiddleware } from "hono/factory";
import type { HonoAppBindings } from "@/lib/types/common";
import { getCookie, setCookie } from "@/lib/utils/cookie";
import { requestContext } from "./requestContext";
import { validateUserSession } from "./validateUserSession";

const authMiddleware = createMiddleware<HonoAppBindings>(async (ctx, next) => {
	await requestContext.run({ honoCtx: ctx }, async () => {
		const { currentUser, newZayneAccessTokenResult } = await validateUserSession({
			zayneAccessToken: getCookie(ctx, "zayneMedinfoAccessToken"),
			zayneRefreshToken: getCookie(ctx, "zayneMedinfoRefreshToken"),
		});

		if (newZayneAccessTokenResult) {
			setCookie(ctx, {
				expires: newZayneAccessTokenResult.expiresAt,
				name: "zayneMedinfoAccessToken",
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
