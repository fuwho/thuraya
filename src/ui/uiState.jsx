import { createContext, useContext } from "react";

// Shared UI state: active module + AI "analyzing" flag (drives the constellation).
export const UIContext = createContext(null);
export const useUI = () => useContext(UIContext);

// Module order maps to the 6 outer Pleiades stars; the 7th is the Thuraya core.
export const MODULES = [
  { id: "dashboard", label: "Dashboard" },
  { id: "regulations", label: "Regulations" },
  { id: "intelligence", label: "Market Intelligence" },
  { id: "risk", label: "Risk Analysis" },
  { id: "assistant", label: "AI Assistant" },
  { id: "reports", label: "Reports" },
];
