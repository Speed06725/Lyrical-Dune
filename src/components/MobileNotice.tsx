"use client";

import { useEffect, useState } from "react";

/** Phones only: a full screen button, and a control bar that hides after 5 seconds. (Styles are in globals.css.) */
export function MobileNotice() {
  const [full, setFull] = useState(false);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-full", full);
    window.dispatchEvent(new Event("resize")); // lets the lyrics stage re-measure itself
  }, [full]);

  useEffect(() => {
    const root = document.documentElement;
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      root.removeAttribute("data-idle");
      clearTimeout(timer);
      timer = setTimeout(() => root.setAttribute("data-idle", ""), 5000);
    };
    const events = ["pointerdown", "pointermove", "touchstart", "touchend", "keydown", "input"] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true, capture: true }));
    wake();
    return () => {
      clearTimeout(timer);
      root.removeAttribute("data-idle");
      events.forEach((e) => window.removeEventListener(e, wake, { capture: true }));
    };
  }, []);

  return (
    <div className="ls-phone">
      <button className="glass" onClick={() => setFull((v) => !v)} aria-pressed={full}>
        {full ? "Exit" : "Full screen"}
      </button>
    </div>
  );
}
