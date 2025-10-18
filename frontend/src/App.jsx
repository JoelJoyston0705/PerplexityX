import React, { useState } from "react";
import MemoryToggle from "./components/MemoryToggle";
import QueryInput from "./components/QueryInput";
import ResponseDisplay from "./components/ResponseDisplay";
import LoadingIndicator from "./components/LoadingIndicator";

export default function App() {
  // === STATE ===
  const [memoryEnabled, setMemoryEnabled] = useState(false);
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  // login + persistence
  const [userId, setUserId] = useState(() => localStorage.getItem("userId") || "");
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(() => localStorage.getItem("loggedIn") === "true");
  const [rememberMe, setRememberMe] = useState(true);
  const [isSignup, setIsSignup] = useState(false);

  // === LOGIN ===
  const handleLogin = () => {
    const defaultUsers = [
      { username: "joel", password: "supersecret" },
      { username: "umashankar", password: "dreamcode" },
    ];

    const storedUsers = JSON.parse(localStorage.getItem("users")) || [];
    const allUsers = [...defaultUsers, ...storedUsers];

    const user = allUsers.find(
      (u) => u.username === userId && u.password === password
    );

    if (user) {
      setLoggedIn(true);
      if (rememberMe) {
        localStorage.setItem("loggedIn", "true");
        localStorage.setItem("userId", user.username);
      }
    } else {
      alert("❌ Invalid username or password");
    }
  };

  // === SIGNUP ===
  const handleSignup = () => {
    const storedUsers = JSON.parse(localStorage.getItem("users")) || [];

    if (storedUsers.some((u) => u.username === userId)) {
      alert("⚠️ Username already exists!");
      return;
    }

    const newUser = { username: userId, password };
    storedUsers.push(newUser);
    localStorage.setItem("users", JSON.stringify(storedUsers));

    alert("✅ Account created successfully! You can now log in.");
    setIsSignup(false);
    setUserId("");
    setPassword("");
  };

  // === LOGOUT ===
  const handleLogout = () => {
    localStorage.removeItem("loggedIn");
    localStorage.removeItem("userId");
    setLoggedIn(false);
    setResponse("");
  };

  // === QUERY ===
  async function handleQuery(query) {
    setLoading(true);
    setResponse("");

    try {
      let memoryMap = JSON.parse(localStorage.getItem("userMemories") || "{}");
      let userMemory = memoryMap[userId] || "";

      const res = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          query,
          memory_enabled: memoryEnabled,
        }),
      });

      const data = await res.json();
      const newResponse = data.response;

      // ✅ Save memory per user
      if (memoryEnabled) {
        userMemory = `${userMemory}\nUser: ${query}\nAssistant: ${newResponse}`;
        memoryMap[userId] = userMemory;
        localStorage.setItem("userMemories", JSON.stringify(memoryMap));
      }

      setResponse(newResponse);
    } catch (err) {
      setResponse("⚠️ Request failed. Please check console or backend.");
      console.error(err);
    } finally {
      setLoading(false);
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

          {isSignup && (
            <p className="tagline">Create your premium PerplexityX account.</p>
          )}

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

      {/* === Memory Toggle + Clear Button === */}
      <div className="memory-row">
        <MemoryToggle enabled={memoryEnabled} onToggle={setMemoryEnabled} />

        <button
          className="clear-memory-btn"
          onClick={() => {
            const memoryMap = JSON.parse(localStorage.getItem("userMemories") || "{}");
            delete memoryMap[userId];
            localStorage.setItem("userMemories", JSON.stringify(memoryMap));
            alert("🧹 Memory cleared for this user!");
          }}
        >
          <span className="memory-icon">🧠</span>
          Clear Memory
        </button>
      </div>

      <QueryInput onSubmit={handleQuery} />
      {loading ? <LoadingIndicator /> : <ResponseDisplay text={response} />}
    </div>
  );
}
