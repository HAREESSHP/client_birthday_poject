import React, { useEffect, useMemo, useState } from 'react';
import { BIRTHDAY_CONFIG } from '../data';

/**
 * Scene 1 Cinematic Birthday Opening Screen.
 * Centered, minimal, and distraction-free with subtle ambient depth
 * and a sequential typing effect for the heading and recipient name.
 */
export function BirthdayIntro({ progress = 0, reducedMotion = false }) {
  const fullHeading = BIRTHDAY_CONFIG.welcomeTitle;
  const fullName = BIRTHDAY_CONFIG.girlfriendName;
  const totalChars = fullHeading.length + fullName.length;

  const [typedCount, setTypedCount] = useState(() => (reducedMotion ? totalChars : 0));
  const [quoteReady, setQuoteReady] = useState(() => Boolean(reducedMotion));

  useEffect(() => {
    if (reducedMotion) {
      setTypedCount(totalChars);
      setQuoteReady(true);
      return undefined;
    }

    let current = 0;
    let direction = 1;
    let timerId = 0;
    setTypedCount(0);

    const step = () => {
      if (direction === 1) {
        current += 1;
        setTypedCount(current);
        if (current >= totalChars) {
          setQuoteReady(true);
          direction = -1;
          timerId = window.setTimeout(step, 1800);
          return;
        }
        const delay = current === fullHeading.length ? 220 : current <= fullHeading.length ? 65 : 95;
        timerId = window.setTimeout(step, delay);
      } else {
        current -= 1;
        setTypedCount(current);
        if (current <= 0) {
          direction = 1;
          timerId = window.setTimeout(step, 380);
          return;
        }
        const delay = current > fullHeading.length ? 45 : 32;
        timerId = window.setTimeout(step, delay);
      }
    };

    timerId = window.setTimeout(step, 260);
    return () => window.clearTimeout(timerId);
  }, [fullHeading, fullName, totalChars, reducedMotion]);

  const typedHeading = fullHeading.slice(0, Math.min(typedCount, fullHeading.length));
  const typedName =
    typedCount > fullHeading.length
      ? fullName.slice(0, typedCount - fullHeading.length)
      : '';
  const typingHeading = typedCount <= fullHeading.length;

  const motes = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        left: `${(i * 19 + 7) % 94}%`,
        top: `${(i * 23 + 8) % 88}%`,
        delay: `${(i * 0.55) % 5.5}s`,
        duration: `${5.5 + (i % 5) * 1.4}s`,
        size: 1.5 + (i % 3) * 0.9,
      })),
    []
  );

  const opacity = Math.max(0, 1 - progress * 1.85);
  const translateY = -progress * 48;

  if (opacity <= 0.01) return null;

  return (
    <section
      className="intro-overlay"
      style={{
        opacity,
        transform: `translate3d(0, ${translateY}px, 0)`,
      }}
      aria-label="Birthday Welcome Screen"
    >
      {/* Soft aurora glow veils & ambient stardust */}
      <div className="intro-aurora intro-aurora-one" aria-hidden="true" />
      <div className="intro-aurora intro-aurora-two" aria-hidden="true" />
      <div className="intro-motes" aria-hidden="true">
        {motes.map((m) => (
          <span
            key={m.id}
            className="intro-mote"
            style={{
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              animationDelay: m.delay,
              animationDuration: m.duration,
            }}
          />
        ))}
      </div>

      {/* Centered Birthday Message */}
      <div className="intro-center-stage">
        <h1 className="intro-main-heading intro-type-slot" aria-label={fullHeading}>
          <span className="intro-type-ghost" aria-hidden="true">
            {fullHeading}
          </span>
          <span className="intro-type-live" aria-hidden="true">
            <span className="intro-heading-gradient">{typedHeading}</span>
            {typingHeading && <span className="typing-caret" />}
          </span>
        </h1>

        <p className="intro-recipient-name intro-type-slot" aria-label={fullName}>
          <span className="intro-type-ghost" aria-hidden="true">
            {fullName}
          </span>
          <span className="intro-type-live" aria-hidden="true">
            {typedName}
            {!typingHeading && <span className="typing-caret" />}
          </span>
        </p>

        <p className={`intro-quote ${quoteReady ? 'intro-quote-visible' : ''}`}>
          {BIRTHDAY_CONFIG.welcomeSubtitle}
        </p>
      </div>

      {/* Subtle Scroll Instruction */}
      <div className="intro-scroll-cue">
        <span className="intro-scroll-text">SCROLL GENTLY TO BEGIN</span>
        <span className="intro-scroll-arrow" aria-hidden="true">
          <svg width="18" height="22" viewBox="0 0 18 22" fill="none">
            <path
              d="M9 2V18M9 18L3.5 12.5M9 18L14.5 12.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </section>
  );
}

/**
 * Minimal arrow-shaped scroll progress indicator in the bottom-right corner.
 * Progressively fills downward as the user scrolls through the birthday journey.
 */
export function ScrollProgressArrow({ progress = 0 }) {
  const clamped = Math.max(0, Math.min(1, progress));
  const pct = Math.round(clamped * 100);
  // Arrow path spans y = 4 to y = 40 (height = 36) inside 36x44 viewBox
  const arrowTop = 4;
  const arrowSpan = 36;
  const fillHeight = clamped * arrowSpan;

  return (
    <aside
      className="scroll-progress-arrow"
      role="progressbar"
      aria-label="Journey scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <svg
        className="progress-arrow-svg"
        width="24"
        height="30"
        viewBox="0 0 36 44"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="arrow-fill-grad" x1="18" y1="4" x2="18" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--intro-accent)" />
            <stop offset="100%" stopColor="var(--intro-highlight)" />
          </linearGradient>
          <clipPath id="arrow-progress-clip">
            <rect
              x="0"
              y={arrowTop}
              width="36"
              height={fillHeight}
              style={{ transition: 'height 100ms linear' }}
            />
          </clipPath>
        </defs>

        {/* Unfilled arrow outline & subtle backing so it stays clearly visible */}
        <path
          d="M15 4H21V26.5L28.8 18.7L32.8 22.7L18 37.5L3.2 22.7L7.2 18.7L15 26.5V4Z"
          fill="var(--intro-accent)"
          fillOpacity="0.14"
          stroke="var(--intro-highlight)"
          strokeOpacity="0.68"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Progressively filled downward arrow */}
        <path
          d="M15 4H21V26.5L28.8 18.7L32.8 22.7L18 37.5L3.2 22.7L7.2 18.7L15 26.5V4Z"
          fill="url(#arrow-fill-grad)"
          stroke="var(--intro-highlight)"
          strokeWidth="1.6"
          strokeLinejoin="round"
          clipPath="url(#arrow-progress-clip)"
        />
      </svg>
      <span className="progress-arrow-pct">{pct}%</span>
    </aside>
  );
}

export default BirthdayIntro;
