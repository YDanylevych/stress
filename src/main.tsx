import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.tsx";
import "./styles/theme.css";
import "./styles/themes.css";
import "./styles/frames.css";
import "./styles/student.css";
import "./styles/fantasy.css";
import "./styles/dark.css";

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<BrowserRouter>
			<App />
		</BrowserRouter>
	</StrictMode>,
);
