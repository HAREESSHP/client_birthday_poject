import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FRIENDS } from './data';
import { BirthdayIntro, ScrollProgressArrow } from './components/BirthdayIntro';
import {
  ThreeDWorld,
  buildJourneyTimeline,
  evaluateJourneyState,
} from './components/ThreeDWorld';
import { FriendVideoOverlay } from './components/FriendRoom';
import { ElevatorBadge } from './components/Elevator';
import { Memories } from './components/Memories';
import { FinalScreen, SiteFooter } from './components/FinalScreen';
import { ButterflyCursor } from './components/ButterflyCursor';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const scrollRegionRef = useRef(null);
  const adventureProgressRef = useRef(0);

  const [adventureProgress, setAdventureProgress] = useState(0);
  const [totalProgress, setTotalProgress] = useState(0);
  const [stageOpacity, setStageOpacity] = useState(1);
  const [replayCount, setReplayCount] = useState(0);

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const timeline = useMemo(() => buildJourneyTimeline(FRIENDS), []);

  const journeyState = useMemo(
    () => evaluateJourneyState(timeline, adventureProgress, FRIENDS),
    [timeline, adventureProgress]
  );

  // Listen to OS reduced-motion preference changes
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Master GSAP ScrollTrigger orchestration for the entire continuous scroll journey
  useEffect(() => {
    const region = scrollRegionRef.current;
    if (!region) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: region,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0,
        onUpdate: (self) => {
          adventureProgressRef.current = self.progress;
          setAdventureProgress(self.progress);
        },
      });

      ScrollTrigger.create({
        trigger: '#memories',
        start: 'top 95%',
        end: 'top 35%',
        scrub: true,
        onUpdate: (self) => {
          setStageOpacity(1 - self.progress);
        },
      });
    });

    const updateTotalProgress = () => {
      const maxScrollY = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setTotalProgress(Math.max(0, Math.min(1, window.scrollY / maxScrollY)));
    };

    updateTotalProgress();
    window.addEventListener('scroll', updateTotalProgress, { passive: true });
    window.addEventListener('resize', updateTotalProgress, { passive: true });

    return () => {
      ctx.revert();
      window.removeEventListener('scroll', updateTotalProgress);
      window.removeEventListener('resize', updateTotalProgress);
    };
  }, [reducedMotion, timeline.length]);

  const handleReplay = () => {
    setReplayCount((c) => c + 1);
    if (reducedMotion) {
      window.scrollTo(0, 0);
      return;
    }

    const startY = window.scrollY;
    if (startY <= 0) return;

    const duration = 1100;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      // Cubic ease-in-out
      const eased =
        elapsed < 0.5
          ? 4 * elapsed * elapsed * elapsed
          : 1 - Math.pow(-2 * elapsed + 2, 3) / 2;
      window.scrollTo(0, Math.round(startY * (1 - eased)));
      if (elapsed < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  const activeFriend =
    journeyState.activeFriendIndex >= 0 ? FRIENDS[journeyState.activeFriendIndex] : null;

  return (
    <div className={`app-root ${reducedMotion ? 'reduced-motion' : ''}`}>
      {/* Fixed Stage Viewport for Scenes 1 - 5 */}
      <div className="stage-viewport">
        <ThreeDWorld
          progressRef={adventureProgressRef}
          timeline={timeline}
          journeyState={journeyState}
          friends={FRIENDS}
          reducedMotion={reducedMotion}
          stageOpacity={stageOpacity}
        />

        {stageOpacity > 0.05 && (
          <>
            <BirthdayIntro
              progress={journeyState.introProgress}
              reducedMotion={reducedMotion}
            />

            <ElevatorBadge
              visible={journeyState.elevatorRiding}
              fromFloor={journeyState.fromFloor}
              toFloor={journeyState.toFloor}
              label={journeyState.elevatorLabel}
            />

            <FriendVideoOverlay
              key={activeFriend?.id || 'none'}
              friend={activeFriend}
              index={journeyState.activeFriendIndex}
              totalFriends={FRIENDS.length}
              active={Boolean(activeFriend) && stageOpacity > 0.5}
            />
          </>
        )}
      </div>

      {/* Scroll Runway controlling Scenes 1 - 5 continuously */}
      <main>
        <div ref={scrollRegionRef} className="adventure-scroll-region" aria-hidden="true">
          {timeline.map((seg) => (
            <div
              key={seg.id}
              data-scene={seg.id}
              className="scroll-segment"
              style={{ height: `${seg.vh}vh` }}
            />
          ))}
        </div>

        {/* Scene 6 – Polaroid Memory Gallery */}
        <Memories reducedMotion={reducedMotion} />

        {/* Scene 7 – Final Birthday Cake & Celebration */}
        <FinalScreen
          onReplay={handleReplay}
          replayKey={replayCount}
          reducedMotion={reducedMotion}
        />

        <SiteFooter />
      </main>

      {/* Bottom-right arrow-shaped scroll progress indicator */}
      <ScrollProgressArrow progress={totalProgress} />

      {/* Realtime sapphire-blue butterfly cursor & scroll flyer */}
      <ButterflyCursor progress={totalProgress} reducedMotion={reducedMotion} />
    </div>
  );
}

export default App;

