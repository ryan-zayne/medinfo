import { existsSync } from "node:fs";
import path from "node:path";
import { consola } from "consola";
import { findUpSync } from "find-up-simple";
import { z } from "zod";
import { sharedEnvSchema } from "./shared-env";
import { evaluateString } from "./utils/common";

const stringBoolean = z.stringbool({ falsy: ["false"], truthy: ["true"] });

export const backendEnvSchema = z.object({
	...sharedEnvSchema.shape,
	ACCESS_JWT_EXPIRES_IN: z.string().transform((value) => evaluateString<number>(value)),
	ACCESS_SECRET: z.string(),
	BREVO_API_KEY: z.string(),
	BULL_BOARD_PASSWORD: z.string().min(8),
	BULL_BOARD_USERNAME: z.string().min(3),
	CLOUDINARY_API_KEY: z.string(),
	CLOUDINARY_API_SECRET: z.string(),
	CLOUDINARY_CLOUD_NAME: z.string(),
	DATABASE_URL: z.string(),
	DATABASE_URL_DEV: z
		.literal("postgresql://postgres:postgres@localhost:5433/medinfo")
		.default("postgresql://postgres:postgres@localhost:5433/medinfo"),
	DB_MIGRATING: stringBoolean.default(false),
	DB_SEEDING: stringBoolean.default(false),
	EMAIL_APP_PASSWORD: z.string(),
	EMAIL_APP_PASSWORD_DEV: z.literal("RwRhRUYeranPd4caCS").default("RwRhRUYeranPd4caCS"),
	EMAIL_USER: z.email(),
	EMAIL_USER_DEV: z.literal("bella.schroeder@ethereal.email").default("bella.schroeder@ethereal.email"),
	GOOGLE_AUTH_API_KEY: z.string(),
	GOOGLE_CLIENT_ID: z.string(),
	GOOGLE_CLIENT_SECRET: z.string(),
	LOG_LEVEL: z.literal(["debug", "info", "warn", "error", "fatal", "silent", "trace"]).default("info"),
	NODE_ENV: z.literal(["development", "production"]).default("development"),
	PORT: z.coerce.number().default(8000),
	PROCESS_TYPE: z.literal(["api", "worker"]).default("api"),
	REDIS_CACHE_URL: z.url(),
	REDIS_CACHE_URL_DEV: z.literal("redis://localhost:6381").default("redis://localhost:6381"),
	REDIS_QUEUE_URL: z.url(),
	REDIS_QUEUE_URL_DEV: z.literal("redis://localhost:6382").default("redis://localhost:6382"),
	REFRESH_JWT_EXPIRES_IN: z.string().transform((value) => evaluateString<number>(value)),
	REFRESH_SECRET: z.string(),
	SEED_PASSWORD: z.string(),
	ZOOM_ACCOUNT_ID: z.string(),
	ZOOM_CLIENT_ID: z.string(),
	ZOOM_CLIENT_SECRET: z.string(),
});

export const databaseEnvSchema = backendEnvSchema.pick({
	DATABASE_URL: true,
	DATABASE_URL_DEV: true,
	DB_MIGRATING: true,
	DB_SEEDING: true,
	NODE_ENV: true,
});

export const databaseSeedEnvSchema = databaseEnvSchema.extend({
	SEED_PASSWORD: backendEnvSchema.shape.SEED_PASSWORD,
});

const packageJson = findUpSync("pnpm-workspace.yaml", { cwd: import.meta.dirname });

const monorepoRoot = packageJson ? path.dirname(packageJson) : null;

const backendEnvFilePath = monorepoRoot ? path.resolve(monorepoRoot, "apps/backend/.env") : null;

backendEnvFilePath && existsSync(backendEnvFilePath) && process.loadEnvFile(backendEnvFilePath);

const parseEnvironment = <Schema extends z.ZodType>(schema: Schema): z.infer<Schema> => {
	// eslint-disable-next-line node/no-process-env
	const result = schema.safeParse(process.env);

	if (!result.success) {
		const missingKeys = Object.keys(z.flattenError(result.error).fieldErrors);

		const errorMessage = `Missing required environment variable(s):\n → ${missingKeys.join("\n → ")}`;

		const error = new Error(errorMessage, { cause: z.flattenError(result.error).fieldErrors });

		// eslint-disable-next-line unicorn/no-error-property-assignment -- Needed here
		error.stack = "";

		consola.error(error);

		throw error;
	}

	return result.data;
};

export const getBackendEnv = () => parseEnvironment(backendEnvSchema);

export const getDatabaseEnv = () => parseEnvironment(databaseEnvSchema);

export const getDatabaseSeedEnv = () => parseEnvironment(databaseSeedEnvSchema);
