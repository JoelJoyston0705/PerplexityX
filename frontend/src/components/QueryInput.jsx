import React, { useEffect, useRef, useState } from "react";

export default function QueryInput({ onSubmit, inputRef }) {
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const areaRef = useRef(null);

  // Expose focus to parent (Cmd/Ctrl+K)
  useEffect(() => {
    if (inputRef) inputRef.current = areaRef.current;
  }, [inputRef]);

  // Auto-resize
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = Math.min(el.scrollHeight, 240) + "px";
  }, [value]);

  async function handleSend() {
    const q = value.trim();
    if (!q || sending) return;
    setSending(true);
    await onSubmit(q);
    setValue("");
    setSending(false);
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="composer" role="form" aria-label="Ask PerplexityX">
      <textarea
        ref={areaRef}
        className="composer-input"
        placeholder="Ask anything…  (Shift+Enter for new line)"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        rows={1}
        aria-label="Prompt"
      />
      <button
        className={`composer-send ${sending ? "is-sending" : ""}`}
        onClick={handleSend}
        aria-label="Send"
        disabled={sending || !value.trim()}
      >
        {sending ? "Sending…" : "Ask"}
        <span className="ripple" />
      </button>
    </div>
  );
}
