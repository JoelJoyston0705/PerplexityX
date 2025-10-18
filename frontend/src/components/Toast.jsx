import React, { useEffect } from "react";

export default function Toast({ text, onClose, timeout = 1200 }) {
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(onClose, timeout);
    return () => clearTimeout(t);
  }, [text, onClose, timeout]);

  if (!text) return null;
  return <div className="toast">{text}</div>;
}
