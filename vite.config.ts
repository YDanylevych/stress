import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react()],
	build: {
		// Največja datoteka je Firebase SDK (~570 kB), ki ga ne moremo zmanjšati
		chunkSizeWarningLimit: 600,
		rolldownOptions: {
			output: {
				// Knjižnice so v ločenih datotekah, ki jih brskalnik shrani
				// in ob spremembah naše kode ne prenaša znova
				codeSplitting: {
					groups: [
						{
							name: "firebase",
							test: /node_modules[\\/]@?firebase/,
						},
						{
							name: "react",
							test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
						},
					],
				},
			},
		},
	},
	server: {
		// V Dockerju na Windows se spremembe datotek ne zaznajo brez pollinga
		watch:
			process.env.VITE_POLLING === "true"
				? { usePolling: true, interval: 300 }
				: undefined,
	},
});
