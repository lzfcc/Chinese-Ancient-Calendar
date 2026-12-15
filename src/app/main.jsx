import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "app/components/App";
import { LanguageProvider } from "app/components/ui/i18n";

const container = document.getElementById("root");
const root = createRoot(container);
root.render(
  <React.StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </React.StrictMode>
);

