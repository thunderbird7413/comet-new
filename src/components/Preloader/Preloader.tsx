"use client";

import { useState, useEffect } from "react";
import "./Preloader.css";

export default function Preloader() {
  const START_PROGRESS = 63;
  const DURATION = 1200;
  const FADE_OUT_MS = 320;
  const [progress, setProgress] = useState(START_PROGRESS);
  const [fading, setFading] = useState(false);
  const [done, setDone] = useState(false);

  // Lock scroll during the preloader.
  useEffect(() => {
    window.scrollTo(0, 0);
    document.body.style.overflow = "hidden";

    return () => { document.body.style.overflow = ""; };
  }, []);

  // Smooth progress animation
  useEffect(() => {
    let start: number | null = null;
    let raf = 0;
    let fadeTimeout = 0;
    let lastRounded = START_PROGRESS;
    let finished = false;

    const complete = () => {
      if (finished) return;
      finished = true;

      setProgress(100);
      // Fire immediately so Hero/Nav can start animating while preloader is fading.
      window.dispatchEvent(new Event("landing-complete"));
      (window as any).comet_landed = true;
      document.body.style.overflow = "";
      setFading(true);
      fadeTimeout = window.setTimeout(() => {
        setDone(true);
      }, FADE_OUT_MS);
    };

    const tick = (ts: number) => {
      if (finished) return;
      if (start === null) start = ts;
      const elapsedRatio = Math.min((ts - start) / DURATION, 1);
      const p = START_PROGRESS + elapsedRatio * (100 - START_PROGRESS);
      const rounded = Math.round(p);

      // Update only when visible value changes to avoid unnecessary re-renders.
      if (rounded !== lastRounded) {
        lastRounded = rounded;
        setProgress(p);
      }

      if (elapsedRatio < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        complete();
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(fadeTimeout);
      document.body.style.overflow = "";
    };
  }, []);

  if (done) return null;

  return (
    <div className={`preloader${fading ? " preloader--fade" : ""}`}>
      {/* Ambient glow */}
      <div className="pl-glow-blob" />

      {/* Center content */}
      <div className="pl-center">
        <div className="pl-logo-wrap">
          <span className="pl-logo">COMET</span>
          <span className="pl-logo-year">IITR</span>
        </div>
        <p className="pl-tagline">Where Vision Fuels Creation</p>

        {/* Progress bar */}
        <div className="pl-track">
          <div className="pl-fill" style={{ width: `${progress}%` }} />
        </div>

        <p className="pl-pct">{Math.round(progress)}%</p>
      </div>
    </div>
  );
}


