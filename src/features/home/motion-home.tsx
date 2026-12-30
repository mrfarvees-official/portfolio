"use client";

import { animate, inView, motion, useScroll } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      className="scroll-progress"
      style={{ scaleX: scrollYProgress }}
    />
  );
}

export function MotionHome({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => setEnabled(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled || !main.current) return;
    const targets = main.current.querySelectorAll<HTMLElement>(
      ".hero-grid > *, .section:not(.hero) > .container"
    );
    const animations = new Set<ReturnType<typeof animate>>();
    const stop = inView(targets, (element) => {
      const animation = animate(
        element,
        { opacity: [0.45, 1], y: [20, 0] },
        { duration: 0.55, delay: element.matches(".portrait") ? 0.1 : 0, ease: "easeOut" }
      );
      animations.add(animation);
    });
    return () => {
      stop();
      animations.forEach((animation) => animation.cancel());
    };
  }, [enabled]);

  return (
    <main ref={main} id="main-content">
      {enabled && <ScrollProgress />}
      {children}
    </main>
  );
}
