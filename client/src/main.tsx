import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { registerServiceWorker, setupInstallPrompt } from "./utils/pwa.ts";

// Register service worker and setup PWA features
if (import.meta.env.PROD) {
  registerServiceWorker();
}
setupInstallPrompt();

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(<App />);
