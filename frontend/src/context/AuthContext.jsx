import React, { createContext, useContext, useEffect, useState } from "react";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("pplx_token") || null);
  const [userId, setUserId] = useState(() => localStorage.getItem("pplx_user") || null);

  async function login(username, password) {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) {
      const t = await res.text();
      throw new Error(t || "Login failed");
    }
    const data = await res.json();
    setToken(data.token);
    setUserId(data.user_id);
    localStorage.setItem("pplx_token", data.token);
    localStorage.setItem("pplx_user", data.user_id);
  }

  function logout() {
    setToken(null);
    setUserId(null);
    localStorage.removeItem("pplx_token");
    localStorage.removeItem("pplx_user");
  }

  return (
    <AuthCtx.Provider value={{ token, userId, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}
