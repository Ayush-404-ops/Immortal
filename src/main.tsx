import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import "./palettes.css";
import App from "./App.tsx";

const rootEl = document.getElementById("root")!;
const hasPreRenderedHtml =
  rootEl.innerHTML.trim().length > 0 &&
  !rootEl.innerHTML.includes("<!--app-html-->");

if (hasPreRenderedHtml) {
  hydrateRoot(
    rootEl,
    <StrictMode>
      <App />
    </StrictMode>
  );
} else {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
