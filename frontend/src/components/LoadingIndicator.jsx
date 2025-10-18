import React from "react";

export default function LoadingIndicator() {
  return (
    <div className="response-container loading">
      <span className="pplx-cursor" aria-label="Loading" />
      <span style={{ marginLeft: "0.5rem" }}>Thinking…</span>
    </div>
  );
}
