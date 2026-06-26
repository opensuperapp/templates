import { StrictMode } from "react";

import { OxygenUIThemeProvider } from "@wso2/oxygen-ui";
import { createRoot } from "react-dom/client";

import theme from "@theme/index";

import { PersonalNotesApp } from "@example/PersonalNotesApp";

import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <OxygenUIThemeProvider theme={theme}>
      <App>
        <PersonalNotesApp />
      </App>
    </OxygenUIThemeProvider>
  </StrictMode>,
);
