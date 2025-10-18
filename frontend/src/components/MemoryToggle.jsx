// frontend/src/components/MemoryToggle.jsx
import React from "react";

export default function MemoryToggle({ enabled, onToggle }) {
  return (
    <div className="memory-toggle">
      <div className="memory-indicator">
        <div className={`dot ${enabled ? "active" : ""}`}></div>
      </div>
      <label className="switch">
        <input
          type="checkbox"
          checked={enabled}
          onChange={() => onToggle(!enabled)}
        />
        <span className="slider round"></span>
      </label>
      <span>Memory {enabled ? "On" : "Off"}</span>
    </div>
  );
}
