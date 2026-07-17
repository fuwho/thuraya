import { createContext, useContext } from "react";

// Shared UI state: active module + AI "analyzing" flag + palette/study focus.
export const UIContext = createContext(null);
export const useUI = () => useContext(UIContext);

// The workflow spine — every module serves the regulatory-impact-study purpose.
export const MODULES = [
  { id: "dashboard" },
  { id: "study" },
  { id: "library" },
  { id: "comparison" },
  { id: "simulation" },
  { id: "risk" },
  { id: "assistant" },
  { id: "reports" },
  { id: "audit" },
];
