import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "Frontend/App";
import { LanguageProvider } from "Frontend/ui/i18n";

const container = document.getElementById("root");
const root = createRoot(container);
root.render(
  <React.StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </React.StrictMode>
);

