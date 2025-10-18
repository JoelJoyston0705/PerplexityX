// frontend/src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";
import App from "./App.jsx";
import AuthProvider from "./context/AuthContext.jsx"; // ✅ move this above render

ReactDOM.createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
