import React, { useEffect, useState } from "react";
import MemoryToggle from "./components/MemoryToggle";
import QueryInput from "./components/QueryInput";
import ResponseDisplay from "./components/ResponseDisplay";
import LoadingIndicator from "./components/LoadingIndicator";

const API_BASE = "/api"; // via Vite proxy

export default function App() {
  // === STATE ===
  const [memoryEnabled, setMemoryEnabled] = useState(false);
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // auth state
  const [userId, setUserId] = useState(() => localStorage.getItem("userId") || "joel");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [loggedIn, setLoggedIn] = useState(() => !!localStorage.getItem("token"));
  const [rememberMe, setRememberMe] = useState(true);
  const [isSignup, setIsSignup] = useState(false); // UI only; backend has fixed demo users

  useEffect(() => {
    // if we have a token at load, consider logged in
    if (token) setLoggedIn(true);
  }, [token]);

  // === LOGIN (real backend) ===
  const handleLogin = async () => {
    setError("");
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: userId, password }),
      });
      if (!res.ok) {
        const det = await res.json().catch(() => ({}));
        throw new Error(det.detail || "Login failed");
      }
      const data = await res.json();
      setToken(data.token);
      setLoggedIn(true);
      if (rememberMe) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userId", data.user_id);
      }
      setPassword("");
    } catch (e) {
      setError(e.message || "Login failed");
    }
  };

  // (Optional) SIGNUP UI remains, but backend won’t create users; keep local for UX only
  const handleSignup = () => {
    alert("Signup UI is demo-only. Backend accepts demo users like joel/supersecret.");
    setIsSignup(false);
  };

  // === LOGOUT ===
  const handleLogout = () => {
    localStorage.removeItem("token");
    // keep userId for convenience
    setToken("");
    setLoggedIn(false);
    setResponse("");
    setError("");
  };

  // === QUERY ===
  async function handleQuery(query) {
    setLoading(true);
    setResponse("");
    setError("");

    if (!token) {
      setLoading(false);
      setError("Please sign in first.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/query`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query,
          memory_enabled: memoryEnabled,
        }),
      });

      if (res.status === 401) {
        setError("Session expired or unauthorized. Please sign in again.");
        handleLogout();
        return;
      }
      if (!res.ok) {
        const det = await res.json().catch(() => ({}));
        throw new Error(det.detail || `Request failed (${res.status})`);
      }

      const data = await res.json();
      setResponse(data.response || "");
    } catch (err) {
      console.error(err);
      setError(err.message || "Request failed");
      setResponse("⚠️ Request failed. Check console or backend.");
    } finally {
      setLoading(false);
    }
  }

  // === SERVER-SIDE MEMORY RESET ===
  async function handleServerReset() {
    setError("");
    if (!token) return setError("Please sign in first.");
    try {
      const res = await fetch(`${API_BASE}/reset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ user_id: userId }),
      });
      if (res.status === 401) {
        setError("Session expired. Please sign in again.");
        handleLogout();
        return;
      }
      if (!res.ok) {
        const det = await res.json().catch(() => ({}));
        throw new Error(det.detail || `Reset failed (${res.status})`);
      }
      alert("🧹 Server memory cleared for this user!");
    } catch (e) {
      setError(e.message || "Reset failed");
    }
  }

  // === LOGIN/SIGNUP SCREEN ===
  if (!loggedIn) {
    return (
      <div className="login-wrap">
        <div className="login-card glassy">
          <div className="login-logo-wrap">
            <div className="logo-orbit">
              <img src="/perplexity-logo.png" alt="logo" className="logo-core" />
            </div>
            <h2 className="brand-text">
              {isSignup ? "Create Account" : "Sign in to PerplexityX"}
            </h2>
          </div>
          <p className="tagline">“Smarter conversations. Better memory.”</p>

          <input
            className="login-input"
            placeholder="Username"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          />
          <input
            className="login-input"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {isSignup && <p className="tagline">Demo-only signup UI.</p>}

          <label className="remember-wrap">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={() => setRememberMe(!rememberMe)}
            />
            <span>Remember me</span>
          </label>

          {isSignup ? (
            <button className="login-btn" onClick={handleSignup}>
              Sign Up
            </button>
          ) : (
            <button className="login-btn" onClick={handleLogin}>
              Sign In
            </button>
          )}

          <p className="switch-mode" onClick={() => setIsSignup(!isSignup)}>
            {isSignup
              ? "Already have an account? Sign in"
              : "Don’t have an account? Sign up"}
          </p>

          {error && <p style={{ color: "#b00020", marginTop: 12 }}>Error: {error}</p>}
        </div>
      </div>
    );
  }

  // === MAIN APP ===
  return (
    <div className="app-container">
      <header className="topbar">
        <div className="brand-logo">
          <div className="logo-orbit">
            <img src="/perplexity-logo.png" alt="logo" className="logo-core" />
          </div>
          <h1 className="brand-text">PerplexityX</h1>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <span className="logout-glow"></span>
          Logout
        </button>
      </header>

      {/* === Memory Toggle + Server Reset Button === */}
      <div className="memory-row">
        <MemoryToggle enabled={memoryEnabled} onToggle={setMemoryEnabled} />

        <button className="clear-memory-btn" onClick={handleServerReset}>
          <span className="memory-icon">🧠</span>
          Clear Server Memory
        </button>
      </div>

      <QueryInput onSubmit={handleQuery} />
      {loading ? <LoadingIndicator /> : <ResponseDisplay text={response} />}

      {error && (
        <div style={{ marginTop: 12, color: "#b00020" }}>
          <b>Error:</b> {error}
        </div>
      )}
    </div>
  );
}
