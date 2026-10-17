import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import "./index.css";

import { AppToaster } from "./components/AppToaster";
import { registrarServiceWorker } from "./pwa/registrarServiceWorker";

registrarServiceWorker();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
    <AppToaster />
  </React.StrictMode>
);