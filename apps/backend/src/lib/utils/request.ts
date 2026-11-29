import type { IncomingMessage } from "node:http";
import type { Context } from "hono";

const getSocketAddress = (ctx: Context) => {
	type NodeBindings = { incoming?: IncomingMessage } | undefined;
	const env = ctx.env as (NodeBindings & { server?: NodeBindings }) | undefined;

	return (env?.server ?? env)?.incoming?.socket.remoteAddress;
};

// == Some platforms (e.g. DigitalOcean App Platform) put the real client IP in do-connecting-ip, with x-forwarded-for holding the ingress server
export const getClientIp = (ctx: Context) => {
	const forwardedFor = ctx.req.header("x-forwarded-for")?.split(",", 1)[0]?.trim();

	return (
		ctx.req.header("do-connecting-ip")
		?? forwardedFor
		?? ctx.req.header("x-real-ip")
		?? getSocketAddress(ctx)
	);
};
