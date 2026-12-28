import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./i18n";
import "./index.css";
import App from "./App";

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

const root = document.getElementById("root")!;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
