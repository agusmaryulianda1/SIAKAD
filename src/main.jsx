
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./auth/AuthContext";
import { AkademikProvider } from "./data/AkademikProvider";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <AkademikProvider>
        <App />
      </AkademikProvider>
    </AuthProvider>
  </React.StrictMode>
);
