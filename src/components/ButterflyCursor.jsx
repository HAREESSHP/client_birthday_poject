import React, { useEffect, useId, useRef } from 'react';

const SPARK_COUNT = 18;
const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, [role="button"], [tabindex]:not([tabindex="-1"]), .memory-card, .physical-envelope, .cake-stage';

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

function normalizeDeg(deg) {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

/**
 * Shortest signed angular difference in degrees [-180, 180].
 */
function lerpAngleDeg(current, target, factor) {
  const diff = normalizeDeg(target - current);
  return normalizeDeg(current + diff * factor);
}

/**
 * Real-time animated sapphire-blue butterfly cursor & downward scroll flyer
 * with dynamic wing-flap speed, natural flight banking, and trailing wing sparks.
 */
export function ButterflyCursor({ progress = 0, reducedMotion = false }) {
  const gradId = useId().replace(/:/g, '');
  const actorRef = useRef(null);
  const rigRef = useRef(null);
  const sparkRefs = useRef([]);
  const progressRef = useRef(progress);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined;

    const finePointer =
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (finePointer) {
      document.documentElement.classList.add('butterfly-cursor-enabled');
    }

    const startW = window.innerWidth || 390;
    const startH = window.innerHeight || 844;

    const state = {
      x: startW * (finePointer ? 0.5 : 0.84),
      y: startH * 0.16,
      targetX: startW * (finePointer ? 0.5 : 0.84),
      targetY: startH * 0.16,
      angle: 145,
      targetAngle: 145,
      scale: 1,
      visible: !finePointer,
      hasPointer: false,
      isTouchMode: !finePointer,
      isInteractive: false,
      lastScrollY: window.scrollY || 0,
      scrollBoost: 0,
      scrollDir: 1,
      scrollOffset: 0,
      lastMouseAt: 0,
      lastScrollAt: 0,
      lastSparkX: startW * 0.5,
      lastSparkY: startH * 0.16,
      lastScrollSparkAt: 0,
      wingSide: 1,
      sparkIdx: 0,
    };

    const sparks = Array.from({ length: SPARK_COUNT }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.65,
      size: 6,
      rot: 0,
    }));

    const spawnSpark = (bx, by, angleDeg, extraSpeed = 0) => {
      const s = sparks[state.sparkIdx];
      state.sparkIdx = (state.sparkIdx + 1) % SPARK_COUNT;

      const rad = (angleDeg * Math.PI) / 180;
      const side = state.wingSide;
      state.wingSide *= -1;

      // Offset emission cleanly to alternating left/right wingtips
      const wingSpread = 13 + Math.random() * 6;
      const perpX = Math.cos(rad) * wingSpread * side;
      const perpY = Math.sin(rad) * wingSpread * side;
      const tailX = -Math.sin(rad) * (6 + Math.random() * 6);
      const tailY = Math.cos(rad) * (6 + Math.random() * 6);

      s.active = true;
      s.x = bx + perpX + tailX;
      s.y = by + perpY + tailY;
      s.vx = (Math.random() - 0.5) * 32 + perpX * 0.45;
      s.vy = 14 + Math.random() * 28 + extraSpeed * 0.15;
      s.life = 0;
      s.maxLife = 0.48 + Math.random() * 0.34;
      s.size = 4.5 + Math.random() * 5;
      s.rot = Math.random() * 180;
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch') {
        state.isTouchMode = true;
        return;
      }

      const now = performance.now();
      state.isTouchMode = false;
      state.hasPointer = true;
      state.visible = true;
      state.lastMouseAt = now;
      state.targetX = e.clientX;
      state.targetY = e.clientY;
      // Smoothly release any leftover scroll offset as user actively steers with mouse
      state.scrollOffset *= 0.6;

      const hit =
        e.target && typeof e.target.closest === 'function'
          ? Boolean(e.target.closest(INTERACTIVE_SELECTOR))
          : false;
      state.isInteractive = hit;
    };

    const handleTouchStart = () => {
      state.isTouchMode = true;
      state.visible = true;
    };

    const handleScroll = () => {
      const now = performance.now();
      const curY = window.scrollY || 0;
      const dy = curY - state.lastScrollY;
      state.lastScrollY = curY;

      if (Math.abs(dy) < 0.5) return;

      state.scrollDir = dy >= 0 ? 1 : -1;
      state.scrollBoost = clamp(state.scrollBoost + Math.min(48, Math.abs(dy) * 0.85), 0, 95);
      state.lastScrollAt = now;
      state.visible = true;

      // Propel butterfly smoothly downward when scrolling down, upward when scrolling up
      const vwH = window.innerHeight || 800;
      state.scrollOffset = clamp(state.scrollOffset + dy * 0.42, -vwH * 0.16, vwH * 0.28);

      // Update default anchor even if pointer hasn't moved yet
      if (!state.hasPointer || state.isTouchMode) {
        const vwW = window.innerWidth || 390;
        const p = progressRef.current;
        state.targetX = vwW * (state.isTouchMode ? 0.86 : 0.88) + Math.sin(p * Math.PI * 6) * 14;
        state.targetY = clamp(vwH * (0.14 + p * 0.72), 34, vwH - 34);
      }
    };

    const handlePointerLeave = () => {
      if (!state.isTouchMode && performance.now() - state.lastScrollAt > 500) {
        state.visible = false;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    let rafId = 0;
    let prevTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - prevTime) / 1000));
      prevTime = now;

      const vwW = window.innerWidth || 1280;
      const vwH = window.innerHeight || 800;
      const p = progressRef.current;
      const scrollingRecently = now - state.lastScrollAt < 260;

      // Choose active flight target: pointer on desktop, scroll path on touch or pre-pointer scroll
      let goalX = state.targetX;
      let goalY = state.targetY;

      if (!state.hasPointer || state.isTouchMode) {
        const sway = Math.sin(now * 0.0028 + p * 10) * 14;
        goalX = clamp(vwW * (state.isTouchMode ? 0.87 : 0.9) + sway, 32, vwW - 28);
        goalY = clamp(vwH * (0.13 + p * 0.73), 36, vwH - 36);
      } else {
        // On desktop, scroll smoothly pushes the butterfly downward in the viewport while retaining pointer tracking
        goalY = clamp(state.targetY + state.scrollOffset, 22, vwH - 22);
      }

      // Gentle alive hover drift when idle
      const idleFloatX = Math.sin(now * 0.0024) * 3.5;
      const idleFloatY = Math.cos(now * 0.0031) * 4.5;

      const nextX = state.x + (goalX + idleFloatX - state.x) * Math.min(1, dt * 13);
      const nextY = state.y + (goalY + idleFloatY - state.y) * Math.min(1, dt * 13);
      const vx = (nextX - state.x) / dt;
      const vy = (nextY - state.y) / dt;
      const speed = Math.hypot(vx, vy);

      state.x = nextX;
      state.y = nextY;

      // Decay scroll impulse & offset when scroll stops
      state.scrollBoost *= Math.pow(0.04, dt);
      if (!scrollingRecently) {
        state.scrollOffset *= Math.pow(0.18, dt);
      }

      // Compute natural flight heading:
      // Scrolling down angles butterfly downward (~165deg), scrolling up angles upward (~0deg),
      // free pointer motion turns smoothly toward flight direction.
      if (scrollingRecently || state.scrollBoost > 6) {
        const tiltFromVx = clamp(vx * 0.05, -24, 24);
        state.targetAngle = state.scrollDir >= 0 ? 168 - tiltFromVx : tiltFromVx;
      } else if (speed > 45) {
        state.targetAngle = (Math.atan2(vy, vx) * 180) / Math.PI + 90;
      } else {
        // Gentle resting perch tilt + subtle breathing sway
        state.targetAngle = 22 + Math.sin(now * 0.002) * 8;
      }

      state.angle = lerpAngleDeg(state.angle, state.targetAngle, Math.min(1, dt * 10));
      const targetScale = state.isInteractive ? 1.14 : scrollingRecently ? 1.08 : 1;
      state.scale += (targetScale - state.scale) * Math.min(1, dt * 10);

      // Spawn sparks along movement or active scrolling
      const moveDist = Math.hypot(state.x - state.lastSparkX, state.y - state.lastSparkY);
      if (state.visible && (moveDist >= 14 || (scrollingRecently && now - state.lastScrollSparkAt > 42))) {
        spawnSpark(state.x, state.y, state.angle, state.scrollBoost + speed * 0.08);
        state.lastSparkX = state.x;
        state.lastSparkY = state.y;
        if (scrollingRecently) {
          state.lastScrollSparkAt = now;
        }
      }

      // Update butterfly DOM element transform & wing-flap cadence directly (0 React re-renders)
      const actor = actorRef.current;
      if (actor) {
        const flapMs = Math.round(clamp(350 - speed * 0.25 - state.scrollBoost * 1.8, 135, 350));
        actor.style.opacity = state.visible ? '1' : '0';
        actor.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${state.angle.toFixed(1)}deg) scale(${state.scale.toFixed(3)})`;
        actor.style.setProperty('--flap-dur', `${flapMs}ms`);
      }

      if (rigRef.current) {
        rigRef.current.classList.toggle('is-scrolling-fast', scrollingRecently || speed > 220);
      }

      // Advance spark particle pool
      for (let i = 0; i < SPARK_COUNT; i += 1) {
        const s = sparks[i];
        const el = sparkRefs.current[i];
        if (!el) continue;

        if (!s.active) {
          if (el.style.opacity !== '0') el.style.opacity = '0';
          continue;
        }

        s.life += dt;
        if (s.life >= s.maxLife) {
          s.active = false;
          el.style.opacity = '0';
          continue;
        }

        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= Math.pow(0.35, dt);
        s.vy += 18 * dt;

        const t = s.life / s.maxLife;
        const opacity = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);
        const sc = 0.55 + Math.sin(t * Math.PI) * 0.75;

        el.style.opacity = opacity.toFixed(2);
        el.style.width = `${s.size.toFixed(1)}px`;
        el.style.height = `${s.size.toFixed(1)}px`;
        el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${(s.rot + t * 90).toFixed(0)}deg) scale(${sc.toFixed(2)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('butterfly-cursor-enabled');
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div className="butterfly-cursor-layer" aria-hidden="true">
      {Array.from({ length: SPARK_COUNT }, (_, idx) => (
        <span
          key={idx}
          ref={(node) => {
            sparkRefs.current[idx] = node;
          }}
          className="cursor-wing-spark"
          style={{ opacity: 0 }}
        />
      ))}

      <div ref={actorRef} className="cursor-butterfly-actor" style={{ opacity: 0 }}>
        <div ref={rigRef} className="cursor-butterfly-rig">
          <svg
            className="cursor-bf-wing cursor-bf-wing-left"
            width="24"
            height="32"
            viewBox="0 0 34 44"
            fill="none"
          >
            <defs>
              <linearGradient
                id={`${gradId}-L`}
                x1="0"
                y1="0"
                x2="34"
                y2="44"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#aef0ff" />
                <stop offset="48%" stopColor="#3c9eff" />
                <stop offset="100%" stopColor="#1444c4" />
              </linearGradient>
            </defs>
            <path
              d="M32 21C24 4 6 1 2 10C-1 17 9 23 22 24C11 26 5 33 10 40C15 45 27 39 32 26Z"
              fill={`url(#${gradId}-L)`}
              stroke="#daf6ff"
              strokeWidth="1.05"
            />
            <circle cx="13" cy="14" r="2.2" fill="#ecfaff" opacity="0.82" />
            <circle cx="17" cy="33" r="1.6" fill="#ecfaff" opacity="0.72" />
          </svg>

          <span className="cursor-bf-body">
            <span className="cursor-bf-antennae" />
          </span>

          <svg
            className="cursor-bf-wing cursor-bf-wing-right"
            width="24"
            height="32"
            viewBox="0 0 34 44"
            fill="none"
          >
            <defs>
              <linearGradient
                id={`${gradId}-R`}
                x1="34"
                y1="0"
                x2="0"
                y2="44"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#aef0ff" />
                <stop offset="48%" stopColor="#3c9eff" />
                <stop offset="100%" stopColor="#1444c4" />
              </linearGradient>
            </defs>
            <path
              d="M2 21C10 4 28 1 32 10C35 17 25 23 12 24C23 26 29 33 24 40C19 45 7 39 2 26Z"
              fill={`url(#${gradId}-R)`}
              stroke="#daf6ff"
              strokeWidth="1.05"
            />
            <circle cx="21" cy="14" r="2.2" fill="#ecfaff" opacity="0.82" />
            <circle cx="17" cy="33" r="1.6" fill="#ecfaff" opacity="0.72" />
          </svg>
        </div>
      </div>
    </div>
  );
}
