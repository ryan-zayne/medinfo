import type { cors } from "hono/cors";

export const allowedOrigins = [
	"http://localhost:3000",
	"http://localhost:3001",
	"https://medical-info.vercel.app",
];

const corsOptions = {
	credentials: true,
	origin: allowedOrigins,
} satisfies Parameters<typeof cors>[0];

export { corsOptions };
