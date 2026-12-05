import { useEffect, useState } from "react";
import TrunkThumb from "@/components/atoms/TrunkThumb";

const MIN_VISIBLE_MS = 1600; // let the intro animation play even on fast loads
const EXIT_MS = 900;

/** Text that scrambles for a moment, then settles (like teletech.events). */
function GlitchText({ text }: { text: string }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    const id = window.setInterval(
      () => setShown(text.split("").map(() => text[Math.floor(Math.random() * text.length)]).join("")),
      75,
    );
    const stop = window.setTimeout(() => {
      window.clearInterval(id);
      setShown(text);
    }, 1200);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(stop);
    };
  }, [text]);
  return <span>{shown}</span>;
}

function Corner({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const place = {
    tl: "left-6 top-6",
    tr: "right-6 top-6 rotate-90",
    br: "bottom-6 right-6 rotate-180",
    bl: "bottom-6 left-6 -rotate-90",
  }[pos];
  return (
    <svg className={`absolute ${place} h-5 w-5 text-[var(--color-accent)]`} viewBox="0 0 21 21" fill="none">
      <line x1="0.5" y1="0.5" x2="0.5" y2="20.5" stroke="currentColor" className="preloader-stroke" />
      <line x1="21" y1="1" x2="1" y2="1" stroke="currentColor" className="preloader-stroke" style={{ animationDelay: "0.62s" }} />
    </svg>
  );
}

/**
 * Full-screen intro: corner brackets draw in, the ring mark spins, a bar fills.
 * When `ready` (and the minimum time has passed) the two halves slide apart
 * like curtains, then the whole thing unmounts.
 */
export default function Preloader({ ready }: { ready: boolean }) {
  const [minDone, setMinDone] = useState(false);
  const [gone, setGone] = useState(false);
  const open = ready && minDone;

  useEffect(() => {
    const t = window.setTimeout(() => setMinDone(true), MIN_VISIBLE_MS);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => setGone(true), EXIT_MS);
    return () => window.clearTimeout(t);
  }, [open]);

  if (gone) return null;

  const panel =
    "absolute left-0 h-1/2 w-full bg-[var(--color-bg-primary)] transition-transform duration-[700ms] ease-[cubic-bezier(0.87,0,0.13,1)]";
  return (
    <div
      role="status"
      aria-label="Loading"
      aria-hidden={open}
      className={`fixed inset-0 z-[100] ${open ? "pointer-events-none" : ""}`}
    >
      <div className={`${panel} top-0 ${open ? "-translate-y-full" : ""}`} />
      <div className={`${panel} bottom-0 ${open ? "translate-y-full" : ""}`} />

      <div
        className={`absolute inset-0 flex flex-col items-center justify-center gap-8 font-mono text-xs uppercase tracking-[0.3em] text-[var(--color-text-tertiary)] transition-opacity duration-200 ${
          open ? "opacity-0" : "opacity-100"
        }`}
      >
        <Corner pos="tl" />
        <Corner pos="tr" />
        <Corner pos="bl" />
        <Corner pos="br" />

        <TrunkThumb size={72} />

        <div className="flex items-center gap-5">
          <GlitchText text="DEV" />
          <div className="h-px w-28 bg-[var(--color-border-hover)]">
            <div className="preloader-bar h-full bg-[var(--color-accent)]" />
          </div>
          <GlitchText text="SHAH" />
        </div>
      </div>
    </div>
  );
}
