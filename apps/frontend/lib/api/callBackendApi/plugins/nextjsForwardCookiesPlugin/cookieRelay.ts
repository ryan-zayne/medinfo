import { AUTH_COOKIE_NAMES } from "@medinfo/shared/constants";
import { NextResponse, type NextRequest } from "next/server";
import { callBackendApi } from "../../callBackendApi";

const getCookieNameAndValue = (setCookie: string) => {
	const [nameAndValue = ""] = setCookie.split(";", 1);
	const separatorIndex = nameAndValue.indexOf("=");

	if (separatorIndex === -1) return;

	return {
		name: nameAndValue.slice(0, separatorIndex).trim(),
		value: nameAndValue.slice(separatorIndex + 1).trim(),
	};
};

/**
 * @description Refreshes an expired access token before the page renders.
 * Server-side backend calls can't set cookies on the browser, so when only the refresh token is left,
 * this asks the backend for a new access token, forwards its `Set-Cookie` to the browser,
 * and also patches the current request so this render already sees the refreshed cookies.
 */
export const handleCookieRelay = async (nextjsRequest: NextRequest) => {
	const hasRefreshToken = nextjsRequest.cookies.has(AUTH_COOKIE_NAMES.REFRESH_TOKEN);
	const hasAccessToken = nextjsRequest.cookies.has(AUTH_COOKIE_NAMES.ACCESS_TOKEN);

	if (!hasRefreshToken || hasAccessToken) {
		return NextResponse.next();
	}

	const backendResponse = await callBackendApi("@get/auth/session", {
		// == Per-user request: never share in-flight requests or cached responses across users
		cache: "no-store",
		dedupeStrategy: "none",
		headers: { Cookie: nextjsRequest.headers.get("cookie") ?? "" },
		plugins: [],
		resultMode: "fetchApi",
	});

	const setCookies = backendResponse?.headers.getSetCookie() ?? [];

	if (setCookies.length === 0) {
		return NextResponse.next();
	}

	for (const setCookie of setCookies) {
		const cookie = getCookieNameAndValue(setCookie);

		cookie && nextjsRequest.cookies.set(cookie.name, cookie.value);
	}

	const nextjsResponse = NextResponse.next({
		request: { headers: nextjsRequest.headers },
	});

	for (const setCookie of setCookies) {
		nextjsResponse.headers.append("set-cookie", setCookie);
	}

	return nextjsResponse;
};
