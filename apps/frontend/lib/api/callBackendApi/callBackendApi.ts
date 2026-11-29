import { createFetchClient } from "@zayne-labs/callapi";
import { loggerPlugin } from "@zayne-labs/callapi-plugins";
import { defineBaseConfig } from "@zayne-labs/callapi/utils";
import { backendApiSchema } from "./apiSchema";
import { BASE_API_URL } from "./constants";
import {
	authErrorRedirectPlugin,
	nextjsForwardCookiesPlugin,
	toastPlugin,
	type AuthErrorRedirectPluginMeta,
	type NextjsForwardCookiesMeta,
	type ToastPluginMeta,
} from "./plugins";

export type GlobalMeta = AuthErrorRedirectPluginMeta & NextjsForwardCookiesMeta & ToastPluginMeta;

export const sharedBaseConfig = defineBaseConfig({
	baseURL: BASE_API_URL,
	credentials: "include",

	dedupeCacheScope: "global",
	dedupeCacheScopeKey: (ctx) => ctx.options.baseURL,

	extraFetchOptions: {
		next: { revalidate: 60 },
	},

	plugins: [
		// == Opt-in per call (meta.nextjsForwardCookies.enabled) from Server Components and Server Actions
		nextjsForwardCookiesPlugin(),
		authErrorRedirectPlugin({
			redirectDelay: 1500,
			redirectRoute: "/auth/signin",
			routesToExemptFromErrorRedirect: ["/", "/library/**", "/daily-tips/**", "/auth/**"],
		}),
		toastPlugin({
			endpointsToSkip: [
				{ endpoints: ["@get/auth/session"], on: "success" },
				{ endpoints: ["@get/auth/session"], on: "error", routesExclude: ["/dashboard/**"] },
			],
			errorAndSuccess: true,
			errorsToSkip: ["AbortError"],
		}),
		loggerPlugin({
			enabled: { onError: true },
		}),
	],

	resultMode: "withoutResponse",

	schema: backendApiSchema,
});

export const callBackendApi = createFetchClient(sharedBaseConfig);

export const callBackendApiForQuery = createFetchClient({
	...sharedBaseConfig,
	resultMode: "onlyData",
	throwOnError: true,
});
