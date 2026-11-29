import { zayne } from "@zayne-labs/knip-config";

export default zayne({
	extend: {
		ignoreExportsUsedInFile: true,
		workspaces: {
			"apps/backend": {
				ignoreDependencies: ["@zayne-labs/tsconfig!"],
				ignoreIssues: {
					"src/lib/logger/appLogger.ts": ["types"],
					"src/lib/utils/random.ts": ["exports"],
				},
				// == oauth2 is a vendored provider catalog; only the Google client is wired into routes
				project: ["**/*.{js,cjs,mjs,jsx,ts,cts,mts,tsx}!", "!src/lib/oauth2/**"],
			},

			"apps/frontend": {
				entry: [
					// == Imported by the root layout as a stylesheet
					"tailwind.css!",
					// == Vendored UI primitives are kept whole, used or not
					"components/ui/**/*.{ts,tsx}!",
					"components/animated/**/*.{ts,tsx}!",
				],

				// == Vendored UI primitives keep their full compound-part surface, used or not
				ignoreIssues: {
					"components/animated/**": ["exports", "types"],
					"components/common/DropZoneInput.tsx": ["exports"],
					"components/common/NavLink.tsx": ["exports"],
					"components/ui/**": ["exports", "types"],
					"lib/api/callBackendApi/apiSchema.ts": ["exports"],
					"lib/api/callBackendApi/plugins/nextjsForwardCookiesPlugin/**": ["exports", "files"],
					"lib/api/callBackendApi/plugins/utils/session.ts": ["exports"],
					"lib/react-query/queryOptions.ts": ["types"],
				},

				project: ["**/*.{js,cjs,mjs,jsx,ts,cts,mts,tsx,css}!", "!.next/**"],
			},

			"packages/transactional": {
				// == Email templates are entry points rendered by email transport and the preview server
				entry: ["emails/*.tsx"],
				ignoreDependencies: ["tailwindcss", "@react-email/ui"],
				ignoreIssues: {
					"emails/**": ["duplicates"],
					"src/components/**": ["exports"],
					"src/layouts/**": ["exports"],
				},
			},
		},
	},
});
