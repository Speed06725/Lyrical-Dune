"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "light" | "auto";

/** Phones only: settings (on Home), full screen (on lyrics) and the self-hiding menu. Styles are in globals.css. */
export function MobileNotice() {
  const [full, setFull] = useState(false);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [autoHide, setAutoHide] = useState(true);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTheme((localStorage.getItem("ls:theme") as Theme) || "dark");
      setAutoHide(localStorage.getItem("ls:autohide") !== "off");
    } catch {}
  }, []);

  const chooseTheme = (t: Theme) => {
    setTheme(t);
    try { localStorage.setItem("ls:theme", t); } catch {}
  };
  const chooseHide = (on: boolean) => {
    setAutoHide(on);
    try { localStorage.setItem("ls:autohide", on ? "on" : "off"); } catch {}
  };

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: light)");
    const apply = () =>
      document.documentElement.toggleAttribute("data-light", theme === "light" || (theme === "auto" && system.matches));
    apply();
    system.addEventListener("change", apply);
    return () => system.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-full", full);
    window.dispatchEvent(new Event("resize")); // lets the lyrics stage re-measure itself
  }, [full]);

  useEffect(() => {
    const root = document.documentElement;
    let last = Date.now();
    const wake = () => {
      last = Date.now();
      root.removeAttribute("data-idle");
    };
    const events = ["pointerdown", "pointermove", "touchstart", "touchend", "keydown", "input"] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true, capture: true }));
    // hide only on the lyrics screen, while a song is playing, if the setting is on
    const id = setInterval(() => {
      const lyrics = !document.querySelector("main > .overflow-y-auto");
      const playing = !!document.querySelector('footer [aria-label="Pause"]');
      root.toggleAttribute("data-idle", autoHide && lyrics && playing && Date.now() - last > 5000);
    }, 500);
    return () => {
      clearInterval(id);
      root.removeAttribute("data-idle");
      events.forEach((e) => window.removeEventListener(e, wake, { capture: true }));
    };
  }, [autoHide]);

  return (
    <div className="ls-phone">
      <button className="glass ls-full" onClick={() => setFull((v) => !v)} aria-pressed={full}>
        {full ? "Exit" : "Full screen"}
      </button>
      <button className="glass ls-gear" onClick={() => setOpen(true)} aria-label="Settings">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="8" cy="17" r="2" />
        </svg>
      </button>
      {open && (
        <div className="ls-shade" onClick={() => setOpen(false)}>
          <div className="glass ls-sheet" role="dialog" aria-label="Settings" onClick={(e) => e.stopPropagation()}>
            <div className="ls-row">
              <h2>Settings</h2>
              <button onClick={() => setOpen(false)}>Done</button>
            </div>
            <div className="ls-seg">
              {(["dark", "light", "auto"] as const).map((t) => (
                <button key={t} aria-pressed={theme === t} onClick={() => chooseTheme(t)}>
                  {t === "dark" ? "Dark" : t === "light" ? "Light" : "Automatic"}
                </button>
              ))}
            </div>
            <label className="ls-row">
              <span>Hide menu while a song plays</span>
              <input type="checkbox" role="switch" checked={autoHide} onChange={(e) => chooseHide(e.target.checked)} />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
