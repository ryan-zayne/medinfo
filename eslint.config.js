import { zayne } from "@zayne-labs/eslint-config";

export default zayne(
	{
		ignores: [
			".next/**",
			"eslint.config.js",
			"apps/frontend/next-env.d.ts",
			"packages/db/src/migrations/**",
		],
		type: "app-strict",
		comments: {
			overrides: {
				"eslint-comments/require-description": "off",
			},
		},
		node: {
			security: true,
		},
		react: {
			refresh: false,
			nextjs: {
				overrides: {
					"nextjs/no-html-link-for-pages": ["error", "apps/frontend"],
				},
			},
		},
		tailwindcssBetter: {
			settings: { entryPoint: "apps/frontend/tailwind.css" },
		},
		tanstack: {
			query: true,
		},
		typescript: true,
	},
	{
		files: ["apps/frontend/**/*.{ts,tsx}"],
		rules: {
			"node/no-process-env": "off",
			"unicorn/prefer-iterator-to-array": "off",
		},
	},
	{
		files: ["apps/backend/**/*.{ts,tsx}", "apps/frontend/app/**/*.{ts,tsx}", "packages/**/*.{ts,tsx}"],
		rules: {
			"no-restricted-syntax": [
				"error",
				{
					selector:
						'IfStatement[consequent.type!="BlockStatement"]:not([consequent.type="ReturnStatement"][consequent.argument=null]):not([consequent.type="BreakStatement"]):not([consequent.type="ContinueStatement"])',
					message:
						"Only an empty return, break, or continue guard may use an unbraced if statement. Wrap every other if body in braces.",
				},
			],
		},
	},
	{
		files: ["apps/backend/testing.ts"],
		rules: {
			"unicorn/no-empty-file": "off",
		},
	},
	{
		files: ["apps/backend/src/**/*"],
		rules: {
			"security/detect-object-injection": "off",
		},
	}
).overrides({
	"zayne/node/security/recommended": (config) => ({
		...config,
		files: ["apps/backend/src/**/*.ts"],
	}),
});
