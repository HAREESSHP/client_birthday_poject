import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Heart, Lock, RotateCcw, Sparkles, Unlock, X } from 'lucide-react';
import { BIRTHDAY_CONFIG, SECRET_VAULT } from '../data';

/**
 * Stylized vector hand carrying the cake plate from the left.
 */
function HandLeftCake({ stateClass }) {
  return (
    <div className={`hand-actor hand-left ${stateClass}`} aria-hidden="true">
      <svg width="118" height="64" viewBox="0 0 118 64" fill="none">
        {/* Cuff / sleeve */}
        <rect x="0" y="22" width="38" height="28" rx="8" fill="#5e3a6e" />
        <rect x="34" y="20" width="8" height="32" rx="4" fill="#fae1cf" />
        {/* Wrist & palm */}
        <path
          d="M40 24C56 22 72 18 86 19C95 20 104 24 108 29C111 33 107 38 100 38H84C92 40 99 44 96 49C93 53 84 52 75 50H40V24Z"
          fill="#f2c6ac"
        />
        {/* Thumb */}
        <path
          d="M66 22C71 14 82 12 89 16C93 18 91 24 84 25L68 26Z"
          fill="#f7d3bd"
        />
      </svg>
    </div>
  );
}

/**
 * Stylized vector hand lowering the candles onto the top tier from the right.
 */
function HandRightCandles({ stateClass }) {
  return (
    <div className={`hand-actor hand-right-candles ${stateClass}`} aria-hidden="true">
      <svg width="116" height="68" viewBox="0 0 116 68" fill="none">
        {/* Cuff / sleeve */}
        <rect x="78" y="12" width="38" height="26" rx="8" fill="#7c476b" />
        <rect x="73" y="10" width="8" height="30" rx="4" fill="#fae1cf" />
        {/* Hand gripping candles */}
        <path
          d="M74 14C58 14 44 17 32 23C24 27 20 34 25 39C30 43 40 40 48 36C41 42 36 48 41 52C46 56 56 50 64 43H74V14Z"
          fill="#eec0a4"
        />
        <path
          d="M52 24C43 22 33 25 27 31C23 35 28 40 35 38L52 31Z"
          fill="#f7d4be"
        />
      </svg>
    </div>
  );
}

/**
 * Stylized hand holding a lit wooden matchstick sweeping across the wicks.
 */
function HandLighter({ step }) {
  const active = step >= 1 && step <= 4;
  const poseClass =
    step === 1
      ? 'lighter-c1'
      : step === 2
        ? 'lighter-c2'
        : step === 3
          ? 'lighter-c3'
          : step === 4
            ? 'lighter-exit'
            : 'lighter-hidden';

  return (
    <div className={`hand-lighter ${poseClass}`} aria-hidden="true">
      {/* Matchstick flame */}
      {active && (
        <span className="match-flame">
          <span className="match-flame-core" />
        </span>
      )}
      {/* Wooden matchstick + hand */}
      <svg width="128" height="58" viewBox="0 0 128 58" fill="none">
        {/* Matchstick */}
        <line x1="6" y1="18" x2="54" y2="28" stroke="#d9a87e" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="6" cy="18" r="3.5" fill="#d94e4e" />
        {/* Hand fingers */}
        <path
          d="M46 21C58 16 74 16 88 20V46C72 47 58 45 48 38C43 34 42 25 46 21Z"
          fill="#f2c6ac"
        />
        <path
          d="M42 24C48 19 59 19 65 24C69 27 66 33 58 33L44 30Z"
          fill="#f9d8c3"
        />
        {/* Sleeve */}
        <rect x="86" y="17" width="42" height="31" rx="8" fill="#5e3a6e" />
        <rect x="82" y="15" width="8" height="35" rx="4" fill="#fae1cf" />
      </svg>
    </div>
  );
}

/**
 * Scene 7 Final Birthday Celebration:
 * Hand 1 brings cake -> Hand 2 places candles -> Matchstick lights candles ->
 * Prompts user to tap cake -> Blows out candles with rising smoke -> Bottom message pops up.
 */
export function FinalScreen({ onReplay, replayKey = 0, reducedMotion = false }) {
  const canvasRef = useRef(null);
  const sectionRef = useRef(null);

  const [entered, setEntered] = useState(false);
  const [cakeIn, setCakeIn] = useState(reducedMotion);
  const [cakeHandState, setCakeHandState] = useState('hidden');
  const [candlesPlaced, setCandlesPlaced] = useState(reducedMotion);
  const [candleHandState, setCandleHandState] = useState('hidden');
  const [lighterStep, setLighterStep] = useState(0);
  const [litCount, setLitCount] = useState(reducedMotion ? 3 : 0);
  const [readyToBlow, setReadyToBlow] = useState(reducedMotion);
  const [blownOut, setBlownOut] = useState(false);
  const [smokeActive, setSmokeActive] = useState(false);
  const [messagePopped, setMessagePopped] = useState(false);

  const floatingHearts = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 8) % 92}%`,
        delay: `${(i * 0.55) % 4}s`,
        duration: `${4.5 + (i % 3) * 1.3}s`,
        size: 13 + (i % 3) * 5,
      })),
    []
  );

  // Reset choreography when Replay Adventure is triggered
  useEffect(() => {
    setEntered(false);
    setBlownOut(false);
    setSmokeActive(false);
    setMessagePopped(false);
    if (reducedMotion) {
      setCakeIn(true);
      setCakeHandState('hidden');
      setCandlesPlaced(true);
      setCandleHandState('hidden');
      setLighterStep(0);
      setLitCount(3);
      setReadyToBlow(true);
    } else {
      setCakeIn(false);
      setCakeHandState('hidden');
      setCandlesPlaced(false);
      setCandleHandState('hidden');
      setLighterStep(0);
      setLitCount(0);
      setReadyToBlow(false);
    }
  }, [replayKey, reducedMotion]);

  // Detect when user enters the Final Celebration section
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || entered) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [entered, replayKey]);

  // Choreographed hand entrance, candle placement, and sequential lighting
  useEffect(() => {
    if (!entered || reducedMotion) return undefined;

    const timers = [];
    const at = (ms, fn) => {
      timers.push(window.setTimeout(fn, ms));
    };

    // 1. Hand 1 brings the cake in from left
    at(120, () => {
      setCakeHandState('enter');
      setCakeIn(true);
    });
    // 2. Hand 1 withdraws leaving cake centered
    at(1150, () => {
      setCakeHandState('exit');
    });
    // 3. Hand 2 brings candles from right and places them on top
    at(1600, () => {
      setCandleHandState('enter');
      setCandlesPlaced(true);
    });
    // 4. Hand 2 withdraws
    at(2550, () => {
      setCandleHandState('exit');
    });
    // 5. Matchstick hand lights candles 1 -> 2 -> 3
    at(3000, () => setLighterStep(1));
    at(3450, () => setLitCount(1));
    at(3650, () => setLighterStep(2));
    at(4000, () => setLitCount(2));
    at(4200, () => setLighterStep(3));
    at(4550, () => setLitCount(3));
    // 6. Matchstick withdraws & prompt user to tap the cake
    at(4850, () => setLighterStep(4));
    at(5200, () => {
      setLighterStep(0);
      setReadyToBlow(true);
    });

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [entered, reducedMotion]);

  // Subtle celebratory confetti canvas (intensifies after blowing out candles)
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section || reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let active = false;

    const colors = ['#e6b89c', '#fae1cf', '#ff6b9d', '#ffd166', '#b892ff', '#7ce0c3'];
    const pieces = Array.from({ length: 54 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.002,
      vy: 0.0015 + Math.random() * 0.0024,
      w: 6 + (i % 5) * 2,
      h: 9 + (i % 4) * 2,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.07,
      color: colors[i % colors.length],
    }));

    const resize = () => {
      const rect = section.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      if (!active) return;
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y > 1.05) {
          p.y = -0.05;
          p.x = Math.random();
        }
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;

        ctx.save();
        ctx.translate(p.x * width, p.y * height);
        ctx.rotate(p.rot);
        ctx.globalAlpha = blownOut ? 0.92 : 0.45;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      animId = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !active) {
          active = true;
          draw();
        } else if (!entry.isIntersecting && active) {
          active = false;
          cancelAnimationFrame(animId);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(section);

    return () => {
      active = false;
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion, blownOut]);

  const handleBlowCake = () => {
    if (!readyToBlow || blownOut) return;
    setLitCount(0);
    setBlownOut(true);
    setSmokeActive(true);
    window.setTimeout(() => {
      setMessagePopped(true);
    }, 380);
  };

  return (
    <section ref={sectionRef} id="finale" className="final-section" aria-label="Birthday Celebration">
      <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />

      <div className="final-hearts" aria-hidden="true">
        {floatingHearts.map((h) => (
          <span
            key={h.id}
            className="final-heart"
            style={{
              left: h.left,
              animationDelay: h.delay,
              animationDuration: h.duration,
            }}
          >
            <Heart size={h.size} fill="currentColor" />
          </span>
        ))}
      </div>

      <div className="final-card">
        <span className="final-kicker">
          <span>Make a Birthday Wish</span>
        </span>

        {/* Choreographed Cake Theater */}
        <div className="cake-theater">
          <div className="cake-scene-rig">
            <HandLeftCake stateClass={cakeHandState} />
            <HandRightCandles stateClass={candleHandState} />
            <HandLighter step={lighterStep} />

            <button
              type="button"
              className={`cake-stage ${cakeIn ? 'cake-stage-in' : ''} ${readyToBlow && !blownOut ? 'cake-clickable' : ''}`}
              onClick={handleBlowCake}
              disabled={!readyToBlow || blownOut}
              aria-label={
                blownOut
                  ? 'Candles blown out'
                  : readyToBlow
                    ? 'Tap the cake to blow out the candles'
                    : 'Preparing birthday cake'
              }
            >
              <div className={`candles-row ${candlesPlaced ? 'candles-placed' : ''}`}>
                {[0, 1, 2].map((idx) => {
                  const isLit = litCount > idx;
                  return (
                    <div key={idx} className="candle">
                      {/* Smoky puffs rising from top when blown out */}
                      {smokeActive && (
                        <span className="smoke-plume" aria-hidden="true">
                          <span className="smoke-puff smoke-puff-1" />
                          <span className="smoke-puff smoke-puff-2" />
                          <span className="smoke-puff smoke-puff-3" />
                          <span className="smoke-puff smoke-puff-4" />
                        </span>
                      )}

                      {isLit && (
                        <span className="candle-flame" aria-hidden="true">
                          <span className="candle-flame-inner" />
                        </span>
                      )}
                      <span className="candle-wick" />
                      <span className="candle-body" />
                    </div>
                  );
                })}
              </div>

              <div className="cake-tier cake-top">
                <span className="cake-icing" />
              </div>
              <div className="cake-tier cake-bottom">
                <span className="cake-icing" />
              </div>
              <div className="cake-plate" />
            </button>
          </div>

          {readyToBlow && !blownOut && (
            <button type="button" className="cake-blow-prompt" onClick={handleBlowCake}>
              <Sparkles size={14} />
              <span>Tap the cake to blow out the candles</span>
            </button>
          )}
        </div>

        {/* Message popped at the bottom after blowing out candles */}
        {messagePopped && (
          <div className="final-pop-message" role="status" aria-live="polite">
            <h2 className="final-title">{BIRTHDAY_CONFIG.finalTitle}</h2>
            <p className="final-message">{BIRTHDAY_CONFIG.finalMessage}</p>

            <button type="button" className="replay-btn" onClick={onReplay}>
              <RotateCcw size={17} />
              <span>Replay Adventure</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Closing site footer with pillars line, copyright notice, and right-aligned Secret Vault modal.
 */
export function SiteFooter() {
  const [vaultOpen, setVaultOpen] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [letterOpened, setLetterOpened] = useState(false);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    if (!vaultOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setVaultOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vaultOpen]);

  const handleOpen = () => {
    setErrorText('');
    setVaultOpen(true);
  };

  const handleClose = () => {
    setVaultOpen(false);
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    if (passcodeInput.trim().toLowerCase() === String(SECRET_VAULT.passcode).trim().toLowerCase()) {
      setUnlocked(true);
      setErrorText('');
    } else {
      setErrorText('Incorrect passcode — try again.');
    }
  };

  const handleLockAgain = () => {
    setUnlocked(false);
    setLetterOpened(false);
    setPasscodeInput('');
    setErrorText('');
  };

  return (
    <>
      <footer className="site-footer" aria-label="Site Footer">
        <div className="site-footer-inner">
          <p className="footer-pillars">
            Creativity • Innovation • Leadership • Collaboration
          </p>

          <div className="footer-bottom-row">
            <p className="footer-copyright">&copy; 2026 All rights reserved.</p>

            <button type="button" className="secret-vault-btn" onClick={handleOpen}>
              <Lock size={14} />
              <span>Secret Vault</span>
            </button>
          </div>
        </div>
      </footer>

      {vaultOpen && (
        <div
          className="vault-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Secret Vault"
          onClick={handleClose}
        >
          <div className="vault-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="vault-close-btn"
              onClick={handleClose}
              aria-label="Close Secret Vault"
            >
              <X size={18} />
            </button>

            {!unlocked ? (
              <form className="vault-form" onSubmit={handleUnlock}>
                <div className="vault-icon-badge" aria-hidden="true">
                  <Lock size={22} />
                </div>
                <h3 className="vault-title">Secret Vault</h3>
                <p className="vault-subtitle">
                  Enter the secret passcode to unlock this hidden message.
                </p>
                {SECRET_VAULT.hint && (
                  <p className="vault-hint">Hint: {SECRET_VAULT.hint}</p>
                )}

                <div className="vault-input-wrap">
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    className="vault-input"
                    value={passcodeInput}
                    onChange={(e) => {
                      setPasscodeInput(e.target.value);
                      if (errorText) setErrorText('');
                    }}
                    placeholder="Enter passcode"
                    autoFocus
                    aria-label="Secret Vault Passcode"
                  />
                  <button
                    type="button"
                    className="vault-eye-btn"
                    onClick={() => setShowPasscode((v) => !v)}
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  >
                    {showPasscode ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {errorText && (
                  <p className="vault-error" role="alert">
                    {errorText}
                  </p>
                )}

                <button type="submit" className="vault-submit-btn">
                  <span>Unlock Vault</span>
                </button>
              </form>
            ) : !letterOpened ? (
              <div className="vault-unlocked">
                <div className="vault-icon-badge unlocked" aria-hidden="true">
                  <Unlock size={22} />
                </div>
                <h3 className="vault-title">Vault Unlocked</h3>

                <button
                  type="button"
                  className="vault-envelope-btn"
                  onClick={() => setLetterOpened(true)}
                >
                  <span className="vault-envelope-flap" aria-hidden="true" />
                  <span className="vault-wax-seal" aria-hidden="true">
                    <Heart size={18} fill="currentColor" />
                  </span>
                  <span className="vault-envelope-title">{SECRET_VAULT.envelopeLabel}</span>
                  <span className="vault-envelope-hint">{SECRET_VAULT.envelopeHint}</span>
                </button>
              </div>
            ) : (
              <div className="vault-unlocked vault-letter-open">
                <h3 className="vault-title">{SECRET_VAULT.title}</h3>

                <div className="vault-letter-sheet">
                  <p className="vault-secret-message">{SECRET_VAULT.message}</p>
                </div>

                <div className="vault-actions">
                  <button type="button" className="vault-lock-btn" onClick={handleLockAgain}>
                    <Lock size={14} />
                    <span>Lock Vault</span>
                  </button>
                  <button type="button" className="vault-submit-btn" onClick={handleClose}>
                    <span>Close</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default FinalScreen;
