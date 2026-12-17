import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/archivo/wdth.css";
import "./styles.css";
import { CatalogProvider } from "./lib/catalog";
import { CartProvider } from "./lib/cart";
import { startSmoothScroll } from "./lib/motion";
import App from "./App";

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
startSmoothScroll();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <CatalogProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </CatalogProvider>
    </BrowserRouter>
  </StrictMode>,
);
