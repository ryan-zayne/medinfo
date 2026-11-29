import type { NextProxy, ProxyConfig } from "next/server";
import { handleCookieRelay } from "./lib/api/callBackendApi/plugins/nextjsForwardCookiesPlugin/cookieRelay";

export const proxy: NextProxy = (nextjsRequest) => handleCookieRelay(nextjsRequest);

export const config: ProxyConfig = {
	matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
