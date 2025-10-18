import React, { useEffect, useState } from "react";

export default function ScrollToBottom() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 160;
      setShow(!nearBottom);
    };
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      className="fab"
      onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })}
      aria-label="Scroll to bottom"
      title="Scroll to bottom"
    >
      ↓
    </button>
  );
}
