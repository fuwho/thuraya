import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { loadLiveRates } from "./lib/fx";
import "./index.css";

// Load live FX rates before the first render so conversions are live from the
// start. Renders regardless (falls back to the static table on failure/timeout).
loadLiveRates().finally(() => {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
