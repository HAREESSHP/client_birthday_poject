import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Float } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Heart, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { getRoomTheme } from '../data';
import { SignBoard, getRoomTextures } from './Elevator';

/**
 * Warm glowing fairy-light garland draped along the back wall.
 */
function FairyLights({ accent }) {
  const bulbs = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => {
        const t = i / 10;
        const x = -2.0 + t * 3.8;
        const sag = Math.sin(t * Math.PI) * 0.22;
        return { x, y: 2.74 - sag, color: i % 2 === 0 ? '#fae1cf' : accent };
      }),
    [accent]
  );

  return (
    <group position={[0, 0, -1.52]}>
      {bulbs.map((b, i) => (
        <group key={i} position={[b.x, b.y, 0]}>
          <mesh position={[0, 0.032, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.038, 8]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial
              color={b.color}
              emissive={b.color}
              emissiveIntensity={1.35}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Theme-specific 3D interior props so every floor feels distinct and lived-in.
 */
function ThemeProps({ propStyle, accent, glow }) {
  const spinRef = useRef();

  useFrame(({ clock }) => {
    if (!spinRef.current) return;
    spinRef.current.rotation.y = clock.elapsedTime * 0.5;
  });

  if (propStyle === 'stars') {
    return (
      <group>
        <Float speed={2.0} floatIntensity={0.2}>
          <group ref={spinRef} position={[1.08, 2.02, -0.78]}>
            <mesh>
              <octahedronGeometry args={[0.19, 0]} />
              <meshStandardMaterial
                color="#ffe57f"
                emissive="#ffd54f"
                emissiveIntensity={0.85}
                metalness={0.4}
              />
            </mesh>
          </group>
        </Float>
        <group position={[-1.92, 0, -0.82]}>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.22, 0.68, 16]} />
            <meshStandardMaterial color="#3c2652" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.14, 10]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.92, 0]}>
            <sphereGeometry args={[0.16, 16, 14]} />
            <meshStandardMaterial
              color={glow}
              emissive={glow}
              emissiveIntensity={0.95}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>
    );
  }

  if (propStyle === 'lanterns') {
    return (
      <group>
        <Float speed={1.9} floatIntensity={0.22}>
          <group position={[1.08, 2.02, -0.76]}>
            <mesh>
              <sphereGeometry args={[0.18, 16, 14]} />
              <meshStandardMaterial
                color="#ffbe76"
                emissive="#ff9f43"
                emissiveIntensity={0.95}
                roughness={0.3}
              />
            </mesh>
          </group>
        </Float>
        <group position={[-1.92, 0, -0.76]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[0.48, 0.48, 0.48]} />
            <meshStandardMaterial color="#87453a" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[0.52, 0.08, 0.52]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.55} roughness={0.3} />
          </mesh>
        </group>
      </group>
    );
  }

  if (propStyle === 'plants') {
    return (
      <group>
        <group position={[-1.92, 0, -0.76]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.21, 0.16, 0.48, 16]} />
            <meshStandardMaterial color="#e0cabf" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.3, 8]} />
            <meshStandardMaterial color="#594132" roughness={0.78} />
          </mesh>
          <mesh position={[-0.08, 0.74, 0.04]} castShadow>
            <dodecahedronGeometry args={[0.21, 1]} />
            <meshStandardMaterial color="#348c6f" roughness={0.6} />
          </mesh>
          <mesh position={[0.1, 0.84, -0.05]} castShadow>
            <dodecahedronGeometry args={[0.18, 1]} />
            <meshStandardMaterial color="#42a384" roughness={0.58} />
          </mesh>
        </group>
        <Float speed={2.2} floatIntensity={0.2}>
          <mesh ref={spinRef} position={[1.08, 1.96, -0.76]}>
            <torusGeometry args={[0.17, 0.042, 10, 24]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.75} roughness={0.22} />
          </mesh>
        </Float>
      </group>
    );
  }

  if (propStyle === 'disco') {
    return (
      <group>
        <Float speed={2.1} floatIntensity={0.2}>
          <mesh ref={spinRef} position={[0.98, 2.15, -0.68]}>
            <icosahedronGeometry args={[0.24, 2]} />
            <meshStandardMaterial color="#fae1cf" metalness={0.92} roughness={0.12} />
          </mesh>
        </Float>
        <mesh position={[-1.92, 0.27, -0.76]} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.54, 20]} />
          <meshStandardMaterial color={accent} roughness={0.4} metalness={0.3} />
        </mesh>
      </group>
    );
  }

  if (propStyle === 'crystals') {
    return (
      <group>
        <Float speed={2.0} floatIntensity={0.22}>
          <mesh ref={spinRef} position={[1.08, 2.02, -0.76]}>
            <octahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial
              color={glow}
              emissive={accent}
              emissiveIntensity={0.95}
              metalness={0.55}
              roughness={0.15}
            />
          </mesh>
        </Float>
        <group position={[-1.92, 0, -0.76]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.2, 0.6, 16]} />
            <meshStandardMaterial color="#1f2d52" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.68, 0]}>
            <cylinderGeometry args={[0.028, 0.035, 0.14, 10]} />
            <meshStandardMaterial color="#d8e6ff" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.88, 0]}>
            <sphereGeometry args={[0.16, 16, 14]} />
            <meshStandardMaterial color={glow} emissive={accent} emissiveIntensity={1.05} roughness={0.2} />
          </mesh>
        </group>
      </group>
    );
  }

  if (propStyle === 'blossoms') {
    return (
      <group>
        <Float speed={2.1} floatIntensity={0.22}>
          <group ref={spinRef} position={[1.08, 2.0, -0.76]}>
            <mesh>
              <torusGeometry args={[0.18, 0.045, 10, 24]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.65} roughness={0.25} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.08, 12, 10]} />
              <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={1.1} />
            </mesh>
          </group>
        </Float>
        <group position={[-1.92, 0, -0.76]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.2, 0.44, 16]} />
            <meshStandardMaterial color="#e8cdd6" roughness={0.5} />
          </mesh>
          <mesh position={[-0.06, 0.54, 0.03]}>
            <sphereGeometry args={[0.14, 12, 10]} />
            <meshStandardMaterial color={accent} roughness={0.65} />
          </mesh>
          <mesh position={[0.08, 0.58, -0.04]}>
            <sphereGeometry args={[0.12, 12, 10]} />
            <meshStandardMaterial color={glow} roughness={0.65} />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group>
      <Float speed={2.0} floatIntensity={0.24}>
        <group position={[1.08, 1.96, -0.76]}>
          <mesh position={[-0.14, 0, 0]} castShadow>
            <sphereGeometry args={[0.18, 18, 16]} />
            <meshStandardMaterial color="#c95b84" metalness={0.45} roughness={0.18} />
          </mesh>
          <mesh position={[0.17, 0.16, 0.06]} castShadow>
            <sphereGeometry args={[0.15, 18, 16]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.55} roughness={0.18} />
          </mesh>
        </group>
      </Float>
      <group position={[-1.92, 0, -0.76]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[0.46, 0.48, 0.46]} />
          <meshStandardMaterial color="#73345f" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.5, 0.08, 0.5]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.55} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Reusable 3D Friend Room with full ceiling + chandelier, hardwood flooring,
 * architectural wainscoting, moonlit curtained window, walnut credenza & OLED TV,
 * and flush elevator portal connecting directly to Elevator3D.
 */
export function FriendRoom3D({
  friend,
  index,
  floorHeight,
  isActive,
  isNear = true,
  openLeftWall = false,
}) {
  const theme = getRoomTheme(friend.theme, index);
  const textures = useMemo(() => getRoomTextures(), []);
  const screenRef = useRef();

  useFrame(({ clock }) => {
    if (!screenRef.current) return;
    screenRef.current.emissiveIntensity = isActive
      ? 0.92 + Math.sin(clock.elapsedTime * 3.0) * 0.14
      : 0.42;
  });

  return (
    <group position={[0, index * floorHeight, 0]}>
      {/* Warm interior ceiling chandelier illumination for active & neighboring floors */}
      {isNear && (
        <pointLight
          position={[-0.25, 2.7, 0.4]}
          intensity={isActive ? 2.45 : 1.7}
          distance={8.5}
          decay={1.8}
          color="#fae1cf"
        />
      )}

      {/* Continuous hardwood floor slab (top surface sits at exact y = 0.000) */}
      <mesh position={[-0.1, -0.12, 0.05]} receiveShadow>
        <boxGeometry args={[4.76, 0.24, 3.4]} />
        <meshStandardMaterial
          map={textures?.woodMap}
          color="#d2b09c"
          roughness={0.44}
          metalness={0.06}
        />
      </mesh>
      {/* Front architectural brass floor fascia trim */}
      <mesh position={[-0.1, -0.025, 1.74]}>
        <boxGeometry args={[4.76, 0.05, 0.05]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.76} roughness={0.24} />
      </mesh>
      <mesh position={[-0.1, -0.16, 1.74]}>
        <boxGeometry args={[4.76, 0.18, 0.04]} />
        <meshStandardMaterial color="#2a1936" roughness={0.55} />
      </mesh>

      {/* Woven circular area rug */}
      <mesh position={[-0.55, 0.008, 0.16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.28, 36]} />
        <meshStandardMaterial map={textures?.rugMap} color={theme.trim} roughness={0.92} />
      </mesh>
      <mesh position={[-0.55, 0.012, 0.16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.08, 36]} />
        <meshStandardMaterial map={textures?.rugMap} color={theme.rug} roughness={0.94} />
      </mesh>

      {/* Full architectural ceiling (y = 3.22..3.46) with flush brass pendant chandelier */}
      <mesh position={[-0.1, 3.34, 0.05]}>
        <boxGeometry args={[4.76, 0.24, 3.4]} />
        <meshStandardMaterial color="#301e40" roughness={0.68} />
      </mesh>
      <mesh position={[-0.1, 3.24, 1.74]}>
        <boxGeometry args={[4.76, 0.08, 0.05]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.65} roughness={0.28} />
      </mesh>
      <group position={[-0.25, 3.16, 0.2]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.04, 18]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <sphereGeometry args={[0.14, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial
            color="#fff3de"
            emissive="#fae1cf"
            emissiveIntensity={1.2}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Back wall with architectural wainscoting, baseboard & crown molding */}
      <mesh position={[-0.1, 1.61, -1.62]} receiveShadow>
        <boxGeometry args={[4.76, 3.22, 0.14]} />
        <meshStandardMaterial map={textures?.wallMap} color={theme.wall} roughness={0.72} />
      </mesh>
      <mesh position={[-0.1, 0.08, -1.53]}>
        <boxGeometry args={[4.74, 0.16, 0.05]} />
        <meshStandardMaterial color="#493157" roughness={0.42} />
      </mesh>
      <mesh position={[-0.1, 3.14, -1.52]}>
        <boxGeometry args={[4.76, 0.16, 0.1]} />
        <meshStandardMaterial color={theme.trim} metalness={0.35} roughness={0.38} />
      </mesh>

      {/* Recessed Moonlit Window with Mullions & Sheer Side Curtains */}
      <group position={[1.32, 1.64, -1.53]}>
        <mesh>
          <boxGeometry args={[0.98, 1.16, 0.06]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[0.82, 1.0]} />
          <meshStandardMaterial
            color="#1a1236"
            emissive="#4a2e82"
            emissiveIntensity={0.56}
          />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[0.03, 1.0, 0.02]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[0.82, 0.03, 0.02]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.5} />
        </mesh>
        <mesh position={[0.18, 0.24, 0.04]}>
          <circleGeometry args={[0.11, 20]} />
          <meshBasicMaterial color="#fae1cf" />
        </mesh>
        <mesh position={[-0.36, 0, 0.07]}>
          <cylinderGeometry args={[0.08, 0.11, 1.24, 12]} />
          <meshStandardMaterial color="#e3cfd9" transparent opacity={0.82} roughness={0.88} />
        </mesh>
        <mesh position={[0.36, 0, 0.07]}>
          <cylinderGeometry args={[0.08, 0.11, 1.24, 12]} />
          <meshStandardMaterial color="#e3cfd9" transparent opacity={0.82} roughness={0.88} />
        </mesh>
      </group>

      {/* Framed artwork on left back wall */}
      <group position={[-1.94, 1.84, -1.53]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.66, 0.05]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[0.42, 0.52]} />
          <meshStandardMaterial color="#241733" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.02, 0.042]}>
          <octahedronGeometry args={[0.085, 0]} />
          <meshStandardMaterial
            color={theme.glow}
            emissive={theme.accent}
            emissiveIntensity={0.8}
          />
        </mesh>
      </group>

      <FairyLights accent={theme.accent} />

      {/* Left architectural wall (or open unobstructed cased archway on Floor 0) */}
      {!openLeftWall ? (
        <mesh position={[-2.44, 1.61, 0.05]} receiveShadow>
          <boxGeometry args={[0.14, 3.22, 3.4]} />
          <meshStandardMaterial map={textures?.wallMap} color={theme.wall} roughness={0.72} />
        </mesh>
      ) : (
        <group position={[-2.44, 0, 0]}>
          {/* Back jamb */}
          <mesh position={[0, 1.61, -1.04]}>
            <boxGeometry args={[0.16, 3.22, 1.18]} />
            <meshStandardMaterial map={textures?.wallMap} color={theme.wall} roughness={0.72} />
          </mesh>
          {/* Overhead archway header */}
          <mesh position={[0, 2.8, 0.62]}>
            <boxGeometry args={[0.16, 0.84, 2.18]} />
            <meshStandardMaterial map={textures?.wallMap} color={theme.wall} roughness={0.72} />
          </mesh>
          {/* Champagne-brass interior archway trim */}
          <mesh position={[0, 2.38, 0.62]}>
            <boxGeometry args={[0.19, 0.06, 2.18]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.7} roughness={0.28} />
          </mesh>
        </group>
      )}

      {/* Right elevator vestibule portal aligned flush with Elevator3D */}
      <group position={[2.24, 0, 0]}>
        <mesh position={[0, 1.61, -1.19]}>
          <boxGeometry args={[0.14, 3.22, 0.92]} />
          <meshStandardMaterial map={textures?.wallMap} color={theme.wall} roughness={0.72} />
        </mesh>
        <mesh position={[0, 1.61, 1.66]}>
          <boxGeometry args={[0.14, 3.22, 0.16]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.62} roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.8, 0.42]}>
          <boxGeometry args={[0.14, 0.84, 2.4]} />
          <meshStandardMaterial map={textures?.wallMap} color={theme.wall} roughness={0.72} />
        </mesh>
        {/* Brushed champagne doorway trim frame */}
        <mesh position={[0, 2.38, 0.42]}>
          <boxGeometry args={[0.18, 0.06, 2.42]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.75} roughness={0.25} />
        </mesh>
      </group>

      {/* Warm Walnut & Brass Credenza + Slim OLED Cinema TV */}
      <group position={[-0.75, 0, -1.1]}>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.7, 0.46, 0.48]} />
          <meshStandardMaterial map={textures?.woodMap} color="#7d5242" roughness={0.44} />
        </mesh>
        {/* Brass drawer pulls */}
        {[-0.45, 0.45].map((hx, i) => (
          <mesh key={i} position={[hx, 0.36, 0.25]}>
            <boxGeometry args={[0.24, 0.03, 0.03]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.8} roughness={0.22} />
          </mesh>
        ))}
        {/* Credenza brass legs */}
        {[-0.68, 0.68].map((lx, i) => (
          <mesh key={i} position={[lx, 0.06, 0]}>
            <cylinderGeometry args={[0.035, 0.03, 0.14, 10]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
          </mesh>
        ))}

        {/* Slim metallic bezel + glowing OLED display */}
        <mesh position={[0, 1.18, 0]} castShadow>
          <boxGeometry args={[1.82, 1.1, 0.07]} />
          <meshStandardMaterial color="#1f1529" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.18, 0.044]}>
          <planeGeometry args={[1.66, 0.94]} />
          <meshStandardMaterial
            ref={screenRef}
            color={theme.glow}
            emissive={theme.accent}
            emissiveIntensity={0.62}
            roughness={0.18}
          />
        </mesh>
        <SignBoard
          text={`${friend.name}'s Wish`}
          position={[0, 1.18, 0.062]}
          width={1.5}
          height={0.4}
          bg="#1d1229"
          color="#fae1cf"
          fontSize={38}
        />

        {/* Room nameplate */}
        <SignBoard
          text={`Room ${index + 1} · ${friend.name}`}
          position={[0, 2.02, -0.18]}
          width={1.68}
          height={0.34}
          bg="#1d1229"
          color="#fae1cf"
          fontSize={38}
        />
      </group>

      {/* Cozy velvet accent armchair */}
      <group position={[0.96, 0, -0.82]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.33, 0.29, 0.34, 20]} />
          <meshStandardMaterial map={textures?.rugMap} color={theme.rug} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.48, -0.2]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.48, 0.26, 0.14]} />
          <meshStandardMaterial map={textures?.rugMap} color={theme.rug} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.21, 0.21, 0.1, 16]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.72} roughness={0.24} />
        </mesh>
      </group>

      <ThemeProps propStyle={theme.propStyle} accent={theme.accent} glow={theme.glow} />
    </group>
  );
}

/**
 * Responsive HTML5 video & message card displayed only while the friend's room is active.
 */
export function FriendVideoOverlay({ friend, index, totalFriends, active }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);

  const theme = friend ? getRoomTheme(friend.theme, index) : null;

  useEffect(() => {
    const vid = videoRef.current;
    if (!active || !vid) {
      if (vid) vid.pause();
      setIsPlaying(false);
      setNeedsTap(false);
      return;
    }

    setVideoError(false);
    setIsPortrait(false);
    vid.currentTime = 0;

    const playPromise = vid.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setNeedsTap(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setNeedsTap(true);
        });
    }

    return () => {
      vid.pause();
    };
  }, [active, friend?.id]);

  if (!active || !friend) return null;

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

  return (
    <div className="room-overlay-wrap" role="region" aria-label={`Birthday wish from ${friend.name}`}>
      <article
        className="wish-card"
        style={{
          '--card-accent': theme.accent,
          '--card-glow': theme.glow,
        }}
      >
        <h2 className="wish-name">
          <Heart size={18} className="wish-heart-icon" fill="currentColor" />
          {friend.name}
        </h2>

        <div className={`wish-video-frame${isPortrait ? ' is-portrait' : ''}`}>
          {!videoError ? (
            <>
              <video
                ref={videoRef}
                src={friend.videoPath}
                playsInline
                preload="auto"
                loop
                muted={isMuted}
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  if (v.videoWidth && v.videoHeight) {
                    setIsPortrait(v.videoHeight > v.videoWidth);
                  }
                }}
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
                  <span>Tap to Play {friend.name}&apos;s Video</span>
                </button>
              )}
              <div className="video-controls">
                <button
                  type="button"
                  className="video-ctrl-btn"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                >
                  {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  className="video-ctrl-btn icon-only"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                >
                  {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
              </div>
            </>
          ) : (
            <div className="video-fallback">
              <Heart size={30} />
              <p>Video ready at {friend.videoPath}</p>
            </div>
          )}
        </div>

        {friend.message ? (
          <p className="wish-message">&ldquo;{friend.message}&rdquo;</p>
        ) : null}
      </article>
    </div>
  );
}

export default FriendRoom3D;
