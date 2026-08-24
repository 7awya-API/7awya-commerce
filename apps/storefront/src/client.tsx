import { StartClient } from "@tanstack/react-start/client";
import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";

hydrateRoot(
  document,
  <StrictMode>
    <StartClient />
  </StrictMode>,
  {
    onRecoverableError(error, errorInfo) {
      console.error("[react.recoverable]", error, errorInfo.componentStack);
    },
  },
);
