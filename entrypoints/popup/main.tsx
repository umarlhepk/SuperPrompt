import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "../../globals.css";
import { AppProviders } from "../../components/providers/AppProviders";

const container = document.getElementById("root") as HTMLElement;
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>,
);
