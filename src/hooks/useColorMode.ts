import { useCallback, useEffect, useState } from "react";

export type ColorMode = "light" | "dark";

const STORAGE_KEY = "stress-color-mode";

function readInitialColorMode(): ColorMode {
	try {
		const saved = window.localStorage.getItem(STORAGE_KEY);
		if (saved === "dark" || saved === "light") return saved;
	} catch {
		// localStorage may be unavailable in restricted contexts
	}
	return "light";
}

export function useColorMode() {
	const [colorMode, setColorMode] = useState<ColorMode>(readInitialColorMode);

	useEffect(() => {
		const root = document.documentElement;
		if (colorMode === "dark") {
			root.dataset.colorMode = "dark";
		} else {
			delete root.dataset.colorMode;
		}
		try {
			window.localStorage.setItem(STORAGE_KEY, colorMode);
		} catch {
			// ignore storage write errors
		}
	}, [colorMode]);

	const toggleColorMode = useCallback(() => {
		setColorMode((prev) => (prev === "dark" ? "light" : "dark"));
	}, []);

	return { colorMode, setColorMode, toggleColorMode };
}
