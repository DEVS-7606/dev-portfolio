import { useEffect, useRef, useState } from "react";
import p5 from "p5";
import TRUNK from "vanta/dist/vanta.trunk.min.js";
import { useTheme } from "@/contexts/ThemeContext";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// Colours are keyed off the `theme` value, not read from the page's CSS: when
// the theme toggles, this effect re-runs *before* ThemeProvider updates the
// `.dark` class, so reading CSS variables here returned the previous theme's
// colours (inverted background, washed-out grey). Keep in sync with index.css.
const TRUNK_THEME = {
  dark: { background: 0x000000, accent: 0xd71921, opacity: "opacity-30" },
  light: { background: 0xffffff, accent: 0xd71921, opacity: "opacity-40" },
} as const;

/**
 * Vanta "Trunk" (concentric tree-ring lines) as one fixed background behind
 * every section. Drawn with the portfolio's accent red, faded so text stays
 * readable. Runs on phones too (Vanta uses fewer rings on mobile); only
 * disabled for reduced-motion users.
 */
export default function VantaTrunk({ onReady }: { onReady?: () => void }) {
  const { theme } = useTheme();
  const elRef = useRef<HTMLDivElement>(null);

  const [enabled, setEnabled] = useState(
    () => !window.matchMedia(REDUCED_MOTION_QUERY).matches,
  );
  useEffect(() => {
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    const update = () => setEnabled(!reduced.matches);
    reduced.addEventListener("change", update);
    return () => reduced.removeEventListener("change", update);
  }, []);

  // (Re)create the effect when enabled or when the theme changes.
  useEffect(() => {
    const el = elRef.current;
    if (!enabled || !el) {
      onReady?.();
      return;
    }

    const effect = TRUNK({
      el,
      p5,
      mouseControls: false,
      touchControls: false,
      gyroControls: false,
      minHeight: 200,
      minWidth: 200,
      scale: 1,
      scaleMobile: 1,
      color: TRUNK_THEME[theme].accent,
      backgroundColor: TRUNK_THEME[theme].background,
      spacing: 0,
      chaos: 1,
    });

    // Two frames: the first has been drawn once the second is requested.
    requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));

    // Thin 1px lines at 30% opacity don't need retina resolution or 60 fps:
    // 1x pixels and 30 fps cut the work substantially with no visible change.
    effect.p5?.pixelDensity(1);
    // Phones: slower still (the rings drift slowly, so 20 fps reads fine).
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    effect.p5?.frameRate(coarse ? 20 : 30);

    // Don't burn CPU while the tab is in the background.
    const onVisibility = () =>
      document.hidden ? effect.p5?.noLoop() : effect.p5?.loop();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      effect.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onReady is a one-shot signal
  }, [enabled, theme]);

  if (!enabled) return null;

  return (
    <div
      ref={elRef}
      aria-hidden="true"
      // Fixed *large* viewport height (lvh), not `inset-0`. On phones the URL
      // bar collapses while scrolling, which changes the visual viewport height
      // and fires `resize`; Vanta then calls p5.resizeCanvas() and the rings
      // visibly shift. lvh doesn't change with the URL bar, so no resize
      // happens. `h-screen` is the fallback for browsers without lvh support.
      className={`pointer-events-none fixed left-0 top-0 z-0 h-screen w-full ${TRUNK_THEME[theme].opacity}`}
      style={{ height: "100lvh" }}
    />
  );
}
