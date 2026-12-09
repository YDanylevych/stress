import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react()],
	server: {
		// V Dockerju na Windows se spremembe datotek ne zaznajo brez pollinga
		watch:
			process.env.VITE_POLLING === "true"
				? { usePolling: true, interval: 300 }
				: undefined,
	},
});
