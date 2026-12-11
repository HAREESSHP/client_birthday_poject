import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Gift, Heart, Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { BOYFRIEND_SURPRISE } from '../data';
import { SignBoard, getRoomTextures } from './Elevator';

/**
 * Romantic penthouse 3D suite with hardwood flooring, velvet paneling,
 * candlelight glow, and an interactive luxury gift box.
 */
export function SpecialRoom3D({ floorIndex, floorHeight, revealed, onReveal, isActive, isNear = true }) {
  const textures = useMemo(() => getRoomTextures(), []);
  const lidRef = useRef();
  const auraRef = useRef();
  const sparklesRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (lidRef.current) {
      const targetY = revealed ? 1.15 : 0.62 + Math.sin(t * 2.2) * 0.03;
      const targetRot = revealed ? -0.45 : 0;
      lidRef.current.position.y += (targetY - lidRef.current.position.y) * 0.08;
      lidRef.current.rotation.z += (targetRot - lidRef.current.rotation.z) * 0.08;
    }
    if (auraRef.current) {
      const s = 1 + Math.sin(t * 2.5) * 0.06;
      auraRef.current.scale.set(s, s, 1);
    }
    if (sparklesRef.current) {
      sparklesRef.current.rotation.y = t * 0.35;
    }
  });

  return (
    <group position={[0, floorIndex * floorHeight, 0]}>
      {isNear && (
        <pointLight
          position={[-0.35, 2.7, 0.35]}
          intensity={isActive ? 2.5 : 1.75}
          distance={8.5}
          decay={1.8}
          color="#fae1cf"
        />
      )}

      {/* Honey-walnut hardwood floor slab (top at y = 0.000) */}
      <mesh position={[-0.1, -0.12, 0.05]} receiveShadow>
        <boxGeometry args={[4.76, 0.24, 3.4]} />
        <meshStandardMaterial
          map={textures?.woodMap}
          color="#a87e85"
          roughness={0.42}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[-0.1, -0.025, 1.74]}>
        <boxGeometry args={[4.76, 0.05, 0.05]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
      </mesh>
      <mesh position={[-0.1, -0.16, 1.74]}>
        <boxGeometry args={[4.76, 0.18, 0.04]} />
        <meshStandardMaterial color="#2a1936" roughness={0.55} />
      </mesh>

      {/* Soft woven velvet circular rug */}
      <mesh position={[-0.6, 0.008, 0.12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.32, 36]} />
        <meshStandardMaterial map={textures?.rugMap} color="#e6b89c" roughness={0.9} />
      </mesh>
      <mesh position={[-0.6, 0.012, 0.12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.18, 36]} />
        <meshStandardMaterial map={textures?.rugMap} color="#7d2c52" roughness={0.92} />
      </mesh>

      {/* Full architectural ceiling (y = 3.22..3.46) with romantic chandelier halo */}
      <mesh position={[-0.1, 3.34, 0.05]}>
        <boxGeometry args={[4.76, 0.24, 3.4]} />
        <meshStandardMaterial color="#2f1b3d" roughness={0.65} />
      </mesh>
      <mesh position={[-0.1, 3.24, 1.74]}>
        <boxGeometry args={[4.76, 0.08, 0.05]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.68} roughness={0.25} />
      </mesh>
      <group position={[-0.35, 3.16, 0.15]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.04, 20]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <sphereGeometry args={[0.15, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial
            color="#fff3de"
            emissive="#ffd6b3"
            emissiveIntensity={1.3}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Romantic starry wainscoting back & left walls */}
      <mesh position={[-0.1, 1.61, -1.62]} receiveShadow>
        <boxGeometry args={[4.76, 3.22, 0.14]} />
        <meshStandardMaterial map={textures?.wallMap} color="#3a1f47" roughness={0.72} />
      </mesh>
      <mesh position={[-0.1, 3.14, -1.52]}>
        <boxGeometry args={[4.76, 0.16, 0.1]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.45} roughness={0.32} />
      </mesh>
      <mesh position={[-2.44, 1.61, 0.05]} receiveShadow>
        <boxGeometry args={[0.14, 3.22, 3.4]} />
        <meshStandardMaterial map={textures?.wallMap} color="#40224f" roughness={0.72} />
      </mesh>

      {/* Right elevator vestibule wall aligned flush with Elevator3D */}
      <group position={[2.24, 0, 0]}>
        <mesh position={[0, 1.61, -1.19]}>
          <boxGeometry args={[0.14, 3.22, 0.92]} />
          <meshStandardMaterial map={textures?.wallMap} color="#3a1f47" roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.61, 1.66]}>
          <boxGeometry args={[0.14, 3.22, 0.16]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[0, 2.8, 0.42]}>
          <boxGeometry args={[0.14, 0.84, 2.4]} />
          <meshStandardMaterial map={textures?.wallMap} color="#3a1f47" roughness={0.72} />
        </mesh>
        <mesh position={[0, 2.38, 0.42]}>
          <boxGeometry args={[0.18, 0.06, 2.42]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.24} />
        </mesh>
      </group>

      {/* Glowing golden-pink portal arch behind the gift */}
      <group position={[-0.9, 1.32, -1.35]}>
        <mesh ref={auraRef}>
          <torusGeometry args={[0.92, 0.07, 14, 36]} />
          <meshStandardMaterial
            color="#ffd166"
            emissive="#ff75a0"
            emissiveIntensity={isActive ? 1.2 : 0.45}
          />
        </mesh>
        <mesh position={[0, 0, -0.05]}>
          <circleGeometry args={[0.88, 32]} />
          <meshStandardMaterial
            color="#4a1942"
            emissive="#ff4d8d"
            emissiveIntensity={revealed ? 0.85 : 0.35}
          />
        </mesh>
        <SignBoard
          text={revealed ? 'For You ♥' : 'Special Surprise'}
          position={[0, 0.2, 0.04]}
          width={1.32}
          height={0.34}
          bg="#4a1942"
          color="#ffe8b3"
          fontSize={38}
        />
      </group>

      {/* Interactive Glowing 3D Gift Box */}
      <group
        position={[-0.9, 0.05, -0.65]}
        onClick={(e) => {
          e.stopPropagation();
          if (isActive && !revealed) onReveal();
        }}
      >
        {/* Gift base */}
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.72, 0.56, 0.72]} />
          <meshStandardMaterial
            color="#ff4d8d"
            emissive="#ff2a73"
            emissiveIntensity={0.35}
            roughness={0.3}
          />
        </mesh>
        {/* Vertical ribbons */}
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.75, 0.56, 0.14]} />
          <meshStandardMaterial color="#ffd166" metalness={0.4} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.14, 0.56, 0.75]} />
          <meshStandardMaterial color="#ffd166" metalness={0.4} roughness={0.25} />
        </mesh>

        {/* Animated Lid + Bow */}
        <group ref={lidRef} position={[0, 0.62, 0]}>
          <mesh>
            <boxGeometry args={[0.78, 0.14, 0.78]} />
            <meshStandardMaterial color="#ff6ba0" roughness={0.3} />
          </mesh>
          <mesh position={[-0.12, 0.14, 0]} rotation={[0, 0, 0.4]}>
            <torusGeometry args={[0.12, 0.04, 8, 16]} />
            <meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0.12, 0.14, 0]} rotation={[0, 0, -0.4]}>
            <torusGeometry args={[0.12, 0.04, 8, 16]} />
            <meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={0.35} />
          </mesh>
        </group>
      </group>

      {/* Orbiting golden sparkles */}
      <group ref={sparklesRef} position={[-0.9, 1.0, -0.7]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 1.15, (i % 2) * 0.35, Math.sin(angle) * 0.7]}
            >
              <octahedronGeometry args={[0.07, 0]} />
              <meshStandardMaterial
                color="#ffe082"
                emissive="#ffd54f"
                emissiveIntensity={1.1}
              />
            </mesh>
          );
        })}
      </group>

      {/* Warm romantic candle-like pedestals */}
      {[-1.9, 0.25].map((px, i) => (
        <group key={i} position={[px, 0, -0.95]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 0.5, 12]} />
            <meshStandardMaterial color="#fff3e0" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.57, 0]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color="#ffbe0b" emissive="#ff9f1c" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Overlay UI for Scene 5: Reveal prompt -> Boyfriend's heartfelt letter & special video.
 */
export function SpecialSurpriseOverlay({ active, revealed, onReveal }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!active || !revealed) {
      if (vid) vid.pause();
      setIsPlaying(false);
      return;
    }

    if (vid) {
      setVideoError(false);
      const p = vid.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setIsPlaying(true);
          setNeedsTap(false);
        }).catch(() => {
          setIsPlaying(false);
          setNeedsTap(true);
        });
      }
    }

    return () => {
      if (vid) vid.pause();
    };
  }, [active, revealed]);

  if (!active) return null;

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid || videoError) return;
    if (vid.paused) {
      vid
        .play()
        .then(() => {
          setIsPlaying(true);
          setNeedsTap(false);
        })
        .catch(() => setNeedsTap(true));
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  if (!revealed) {
    return (
      <div className="room-overlay-wrap special-prompt-wrap">
        <div className="special-prompt-card">
          <div className="special-icon-ring">
            <Gift size={28} />
          </div>
          <p className="special-kicker">Final Floor · VIP Suite</p>
          <h2 className="special-prompt-title">{BOYFRIEND_SURPRISE.promptText}</h2>
          <button type="button" className="reveal-btn" onClick={onReveal}>
            <Sparkles size={18} />
            <span>{BOYFRIEND_SURPRISE.buttonLabel}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="room-overlay-wrap" role="region" aria-label="Boyfriend special surprise">
      <article className="wish-card special-wish-card">
        <div className="wish-card-header">
          <div className="wish-badge special-badge">
            <Heart size={14} fill="currentColor" />
            <span>Special Surprise · From {BOYFRIEND_SURPRISE.sender}</span>
          </div>
        </div>

        <h2 className="wish-name special-title">{BOYFRIEND_SURPRISE.title}</h2>

        <div className="wish-video-frame">
          {!videoError ? (
            <>
              <video
                ref={videoRef}
                src={BOYFRIEND_SURPRISE.videoPath}
                playsInline
                preload="auto"
                loop
                muted={isMuted}
                onPlay={() => {
                  setIsPlaying(true);
                  setNeedsTap(false);
                }}
                onPause={() => setIsPlaying(false)}
                onError={() => setVideoError(true)}
                onClick={togglePlay}
                className="wish-video"
              />
              {needsTap && !isPlaying && (
                <button type="button" className="video-tap-overlay" onClick={togglePlay}>
                  <Play size={28} fill="currentColor" />
                  <span>Tap to Play Your Special Video</span>
                </button>
              )}
              <div className="video-controls">
                <button
                  type="button"
                  className="video-ctrl-btn"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  className="video-ctrl-btn icon-only"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                >
                  {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
              </div>
            </>
          ) : (
            <div className="video-fallback">
              <Heart size={32} />
              <p>Special video ready at {BOYFRIEND_SURPRISE.videoPath}</p>
            </div>
          )}
        </div>

        {BOYFRIEND_SURPRISE.message ? (
          <p className="wish-message special-letter">&ldquo;{BOYFRIEND_SURPRISE.message}&rdquo;</p>
        ) : null}
      </article>
    </div>
  );
}

export default SpecialRoom3D;

