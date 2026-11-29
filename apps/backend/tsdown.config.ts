import { defineConfig } from "tsdown";

export default defineConfig({
	clean: true,
	deps: {
		alwaysBundle: ["@medinfo/**"],
	},
	dts: {
		tsc: {
			eager: true,
		},
	},
	entry: "./src/server.ts",
	fixedExtension: false,
	format: ["esm"],
	platform: "node",
	target: "esnext",
	treeshake: true,
});
