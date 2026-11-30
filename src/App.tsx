import { lazy, Suspense, useEffect, useState } from "react";
import SilentBoundary from "@/components/atoms/SilentBoundary";
import Header from "@/components/organisms/Header";
import Hero from "@/components/organisms/Hero";
import About from "@/components/organisms/About";
import Experience from "@/components/organisms/Experience";
import Education from "@/components/organisms/Education";
import Projects from "@/components/organisms/Projects";
import Achievements from "@/components/organisms/Achievements";
import Contact from "@/components/organisms/Contact";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import Footer from "@/components/organisms/Footer";

// Three.js is heavy — load it in its own chunk, after the page is interactive.

const VantaTrunk = lazy(() => import("@/components/organisms/VantaTrunk"));

/**
 * The Trunk background is decorative and heavy (p5, ~250 kB gzipped). Load it
 * only after the visitor interacts (or a late fallback), and skip it on
 * low-end devices, Data Saver, or slow connections.
 */
function useDecorativeBackground() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const lowEnd =
      (nav.hardwareConcurrency ?? 8) <= 2 ||
      (nav.deviceMemory ?? 8) <= 2 ||
      nav.connection?.saveData === true ||
      /(^|-)2g$/.test(nav.connection?.effectiveType ?? "");
    if (lowEnd) return;

    // Start once the visitor first interacts (the page is clearly usable and
    // the main thread is theirs), or after a late fallback for people who just
    // sit and read. Doing it earlier put ~3 s of p5 work inside the load window
    // (Lighthouse mobile: Total Blocking Time 1.8 s).
    const events = ["pointerdown", "wheel", "keydown", "touchstart", "scroll"] as const;
    let timer = 0;
    const start = () => {
      cleanup();
      setReady(true);
    };
    const cleanup = () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, start));
    };
    events.forEach((e) =>
      window.addEventListener(e, start, { once: true, passive: true }),
    );
    timer = window.setTimeout(start, 8000);
    return cleanup;
  }, []);
  return ready;
}

function App() {
  useScrollSpy();
  const showBackground = useDecorativeBackground();

  return (
    <div className="relative min-h-screen bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-body">
      {/* ── Global Background Layer ── */}
      <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
        {/* Dot-grid pattern across entire site */}
        <div className="absolute inset-0 dot-grid-bg opacity-50" />

        {/* Top-left accent glow */}
        <div
          className="absolute top-0 left-0 w-[800px] h-[800px]"
          style={{
            background:
              "radial-gradient(circle at 0% 0%, rgba(215,25,33,0.05) 0%, transparent 60%)",
          }}
        />

        {/* Bottom-right accent glow */}
        <div
          className="absolute bottom-0 right-0 w-[600px] h-[600px]"
          style={{
            background:
              "radial-gradient(circle at 100% 100%, rgba(215,25,33,0.04) 0%, transparent 60%)",
          }}
        />

        {/* Decorative vertical glyph line — left edge */}
        <div className="absolute top-[20%] left-8 w-px h-[200px] bg-gradient-to-b from-transparent via-[var(--color-accent)] to-transparent opacity-10" />

        {/* Decorative vertical glyph line — right edge */}
        <div className="absolute top-[60%] right-8 w-px h-[300px] bg-gradient-to-b from-transparent via-[var(--color-accent)] to-transparent opacity-10" />

        {/* Decorative horizontal glyph line — middle */}
        <div className="absolute top-[45%] left-0 w-[120px] h-px bg-gradient-to-r from-[var(--color-accent)] to-transparent opacity-8" />
      </div>

      {showBackground && (
        <SilentBoundary>
          <Suspense fallback={null}>
            <VantaTrunk />
          </Suspense>
        </SilentBoundary>
      )}

      <Header />

      {/* Page content sits above the fixed Vanta background (z-0) */}
      <div className="relative z-[1]">
      <main>
        <Hero />
        <About />
        <Experience />
        <Education />
        <Projects />
        <Achievements />
        <Contact />
      </main>

      <Footer />
      </div>
    </div>
  );
}

export default App;
