import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { prefetch } from "./lib/api";
import { getBranchCookie } from "./lib/branchCookie";
import { preloadBanner } from "./components/HeroSlideshow";
import { preloadAdmin } from "./pages/admin/loaders";
// Fonts are bundled with the site, so there is no extra trip to Google
import "@fontsource-variable/big-shoulders/opsz.css";
import "@fontsource-variable/work-sans/wght.css";
import "./index.css";

// Ask for the menu now, alongside the sign-in check, not one after the other
if (window.location.pathname === "/") {
  prefetch("/api/branches");
  if (getBranchCookie()) {
    prefetch("/api/menu");
    prefetch("/api/deals");
    preloadBanner();
  }
}

preloadAdmin(window.location.pathname);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
