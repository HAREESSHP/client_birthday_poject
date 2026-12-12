import React, { useEffect, useMemo, useRef, useState } from 'react';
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
 * Theme-specific grounded 3D interior showcase pieces so every floor feels distinct and lived-in.
 */
function ThemeProps({ propStyle, accent, glow }) {
  const spinRef = useRef();

  useFrame(({ clock }) => {
    if (!spinRef.current) return;
    spinRef.current.rotation.y = clock.elapsedTime * 0.45;
  });

  if (propStyle === 'stars') {
    return (
      <group>
        {/* Fluted bedside pedestal with glowing celestial orb lamp */}
        <group position={[-1.92, 0, -0.98]}>
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.21, 0.23, 0.68, 18]} />
            <meshStandardMaterial color="#3c2652" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.69, 0]}>
            <cylinderGeometry args={[0.23, 0.23, 0.04, 18]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.77, 0]}>
            <cylinderGeometry args={[0.032, 0.042, 0.14, 10]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <sphereGeometry args={[0.16, 18, 16]} />
            <meshStandardMaterial
              color={glow}
              emissive={glow}
              emissiveIntensity={1.0}
              roughness={0.18}
            />
          </mesh>
          {/* Seated brass geometric star accent on marble plinth */}
          <mesh ref={spinRef} position={[0.15, 0.8, 0.12]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#ffe57f" emissive="#ffd54f" emissiveIntensity={0.7} metalness={0.5} />
          </mesh>
        </group>
      </group>
    );
  }

  if (propStyle === 'lanterns') {
    return (
      <group>
        {/* Grounded brass & warm amber floor lantern + wrapped birthday gift */}
        <group position={[-1.92, 0, -0.98]}>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.4, 0.48]} />
            <meshStandardMaterial color="#87453a" roughness={0.46} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <boxGeometry args={[0.52, 0.06, 0.52]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.62} roughness={0.28} />
          </mesh>
          {/* Lantern housing sitting solidly on the cabinet */}
          <mesh position={[0, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.14, 0.34, 8]} />
            <meshStandardMaterial color="#ffbe76" emissive="#ff9f43" emissiveIntensity={0.95} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.81, 0]}>
            <coneGeometry args={[0.16, 0.1, 8]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.24} />
          </mesh>
        </group>
      </group>
    );
  }

  if (propStyle === 'plants') {
    return (
      <group>
        {/* Tall indoor botanical olive/monstera tree in ceramic ribbed planter */}
        <group position={[-1.92, 0, -0.98]}>
          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.21, 0.16, 0.48, 18]} />
            <meshStandardMaterial color="#e0cabf" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.04, 18]} />
            <meshStandardMaterial color="#c99f87" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.68, 0]}>
            <cylinderGeometry args={[0.028, 0.036, 0.42, 8]} />
            <meshStandardMaterial color="#594132" roughness={0.78} />
          </mesh>
          <mesh position={[-0.1, 0.88, 0.05]} castShadow>
            <dodecahedronGeometry args={[0.22, 1]} />
            <meshStandardMaterial color="#348c6f" roughness={0.6} />
          </mesh>
          <mesh position={[0.11, 1.0, -0.04]} castShadow>
            <dodecahedronGeometry args={[0.19, 1]} />
            <meshStandardMaterial color="#42a384" roughness={0.58} />
          </mesh>
          <mesh position={[0, 1.12, 0.04]} castShadow>
            <dodecahedronGeometry args={[0.15, 1]} />
            <meshStandardMaterial color="#4eb896" roughness={0.56} />
          </mesh>
        </group>
      </group>
    );
  }

  if (propStyle === 'disco') {
    return (
      <group>
        {/* Brushed-brass showcase plinth holding rotating champagne mirror disco orb */}
        <group position={[-1.92, 0, -0.98]}>
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.24, 0.68, 20]} />
            <meshStandardMaterial color="#2e1e36" roughness={0.44} />
          </mesh>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.05, 20]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.77, 0]}>
            <cylinderGeometry args={[0.04, 0.07, 0.1, 14]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh ref={spinRef} position={[0, 1.0, 0]} castShadow>
            <icosahedronGeometry args={[0.21, 2]} />
            <meshStandardMaterial color="#fae1cf" metalness={0.94} roughness={0.1} />
          </mesh>
        </group>
      </group>
    );
  }

  if (propStyle === 'crystals') {
    return (
      <group>
        {/* Midnight-sapphire plinth with illuminated faceted crystal lamp */}
        <group position={[-1.92, 0, -0.98]}>
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.19, 0.22, 0.64, 18]} />
            <meshStandardMaterial color="#1f2d52" roughness={0.44} />
          </mesh>
          <mesh position={[0, 0.66, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.04, 18]} />
            <meshStandardMaterial color="#d8e6ff" metalness={0.78} roughness={0.22} />
          </mesh>
          <mesh ref={spinRef} position={[0, 0.9, 0]}>
            <octahedronGeometry args={[0.19, 0]} />
            <meshStandardMaterial
              color={glow}
              emissive={accent}
              emissiveIntensity={0.95}
              metalness={0.55}
              roughness={0.14}
            />
          </mesh>
        </group>
      </group>
    );
  }

  if (propStyle === 'blossoms') {
    return (
      <group>
        {/* Sculpted ceramic urn with layered rose & blush floral bouquet */}
        <group position={[-1.92, 0, -0.98]}>
          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.22, 0.48, 18]} />
            <meshStandardMaterial color="#3c1b2e" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.56, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.11, 0.24, 16]} />
            <meshStandardMaterial color="#f2dce4" roughness={0.35} />
          </mesh>
          <mesh position={[-0.07, 0.74, 0.04]}>
            <sphereGeometry args={[0.12, 12, 10]} />
            <meshStandardMaterial color={accent} roughness={0.62} />
          </mesh>
          <mesh position={[0.08, 0.77, -0.04]}>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshStandardMaterial color={glow} roughness={0.62} />
          </mesh>
          <mesh position={[0.01, 0.84, 0.03]}>
            <sphereGeometry args={[0.095, 12, 10]} />
            <meshStandardMaterial color="#ffd1df" roughness={0.6} />
          </mesh>
        </group>
      </group>
    );
  }

  if (propStyle === 'candles') {
    return (
      <group>
        {/* Pearl & brushed-brass plinth with glowing triple candle arrangement */}
        <group position={[-1.92, 0, -0.98]}>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.22, 0.56, 18]} />
            <meshStandardMaterial color="#372552" roughness={0.46} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.23, 0.23, 0.04, 18]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
          </mesh>
          {[
            { x: -0.07, h: 0.22, z: 0.02 },
            { x: 0.02, h: 0.3, z: -0.04 },
            { x: 0.08, h: 0.17, z: 0.05 },
          ].map((c, idx) => (
            <group key={idx} position={[c.x, 0.6, c.z]}>
              <mesh position={[0, c.h / 2, 0]}>
                <cylinderGeometry args={[0.036, 0.038, c.h, 12]} />
                <meshStandardMaterial color="#f8ecf5" roughness={0.35} />
              </mesh>
              <mesh position={[0, c.h + 0.03, 0]}>
                <sphereGeometry args={[0.026, 8, 8]} />
                <meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={1.5} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    );
  }

  // Default 'hearts' — Tiered satin birthday gift stack & ribbon bows
  return (
    <group>
      <group position={[-1.92, 0, -0.98]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.44, 0.48]} />
          <meshStandardMaterial color="#6e3056" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <boxGeometry args={[0.52, 0.07, 0.52]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.58} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[0.32, 0.3, 0.32]} />
          <meshStandardMaterial color="#a63c67" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.81, 0]}>
          <boxGeometry args={[0.35, 0.05, 0.35]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[-0.06, 0.87, 0]} rotation={[0, 0, 0.4]}>
          <torusGeometry args={[0.055, 0.018, 8, 14]} />
          <meshStandardMaterial color="#fae1cf" metalness={0.5} roughness={0.28} />
        </mesh>
        <mesh position={[0.06, 0.87, 0]} rotation={[0, 0, -0.4]}>
          <torusGeometry args={[0.055, 0.018, 8, 14]} />
          <meshStandardMaterial color="#fae1cf" metalness={0.5} roughness={0.28} />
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

      {/* Recessed Moonlit Window with Brass Curtain Rod & Full-Length Sheer Drapes */}
      <group position={[1.32, 1.64, -1.53]}>
        <mesh>
          <boxGeometry args={[1.02, 1.24, 0.06]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[0.86, 1.08]} />
          <meshStandardMaterial
            color="#161030"
            emissive="#4a2e82"
            emissiveIntensity={0.56}
          />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[0.03, 1.08, 0.02]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[0.86, 0.03, 0.02]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.5} />
        </mesh>
        <mesh position={[0.18, 0.26, 0.04]}>
          <circleGeometry args={[0.11, 20]} />
          <meshBasicMaterial color="#fae1cf" />
        </mesh>
        {/* Brushed-brass curtain rod & finials */}
        <mesh position={[0, 0.72, 0.085]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 1.32, 10]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.8} roughness={0.22} />
        </mesh>
        {/* Full-length pleated curtains */}
        <mesh position={[-0.44, -0.34, 0.09]}>
          <cylinderGeometry args={[0.09, 0.12, 2.12, 12]} />
          <meshStandardMaterial color="#e6d4de" transparent opacity={0.84} roughness={0.88} />
        </mesh>
        <mesh position={[0.44, -0.34, 0.09]}>
          <cylinderGeometry args={[0.09, 0.12, 2.12, 12]} />
          <meshStandardMaterial color="#e6d4de" transparent opacity={0.84} roughness={0.88} />
        </mesh>
      </group>

      {/* Framed artwork + warm wall sconce on left back wall */}
      <group position={[-1.94, 1.88, -1.53]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.68, 0.05]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[0.42, 0.54]} />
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

      {/* Warm brushed-brass wall sconce between TV & window */}
      <group position={[0.42, 1.88, -1.52]}>
        <mesh>
          <cylinderGeometry args={[0.06, 0.06, 0.04, 14]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.8} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.1, 0.08]}>
          <sphereGeometry args={[0.075, 14, 12]} />
          <meshStandardMaterial color="#fff3de" emissive="#fae1cf" emissiveIntensity={1.2} />
        </mesh>
      </group>

      <FairyLights accent={theme.accent} />

      {/* Left architectural wall with tall mirror & console on Floors 2-7 (or open archway on Floor 1) */}
      {!openLeftWall ? (
        <group>
          <mesh position={[-2.44, 1.61, 0.05]} receiveShadow>
            <boxGeometry args={[0.14, 3.22, 3.4]} />
            <meshStandardMaterial map={textures?.wallMap} color={theme.wall} roughness={0.72} />
          </mesh>
          {/* Tall framed left-wall accent mirror & sleek bookcase console */}
          <group position={[-2.35, 1.66, 0.18]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[0.74, 1.24, 0.04]} />
              <meshStandardMaterial color="#e6b89c" metalness={0.72} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0, 0.024]}>
              <planeGeometry args={[0.62, 1.12]} />
              <meshStandardMaterial color="#3c2a4d" metalness={0.86} roughness={0.14} />
            </mesh>
          </group>
          <group position={[-2.18, 0, 0.2]}>
            <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.38, 0.56, 1.05]} />
              <meshStandardMaterial map={textures?.woodMap} color="#7d5242" roughness={0.44} />
            </mesh>
            <mesh position={[0, 0.72, -0.22]} castShadow>
              <boxGeometry args={[0.2, 0.14, 0.28]} />
              <meshStandardMaterial color={theme.trim} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.78, 0.22]}>
              <cylinderGeometry args={[0.07, 0.055, 0.24, 14]} />
              <meshStandardMaterial color="#f2dce4" roughness={0.35} />
            </mesh>
          </group>
        </group>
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

      {/* Fluted Wood Media Feature Wall, Styled Walnut Credenza & Cinema OLED TV */}
      <group position={[-0.75, 0, -1.1]}>
        {/* Architectural fluted wood slat backing */}
        {[-0.76, -0.46, -0.16, 0.16, 0.46, 0.76].map((sx, i) => (
          <mesh key={i} position={[sx, 1.38, -0.4]} castShadow>
            <boxGeometry args={[0.09, 2.38, 0.04]} />
            <meshStandardMaterial map={textures?.woodMap} color="#6b4436" roughness={0.48} />
          </mesh>
        ))}

        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.82, 0.46, 0.5]} />
          <meshStandardMaterial map={textures?.woodMap} color="#7d5242" roughness={0.44} />
        </mesh>
        {/* Brass drawer pulls */}
        {[-0.5, 0, 0.5].map((hx, i) => (
          <mesh key={i} position={[hx, 0.36, 0.26]}>
            <boxGeometry args={[0.2, 0.028, 0.03]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.8} roughness={0.22} />
          </mesh>
        ))}
        {/* Credenza brass legs */}
        {[-0.74, 0.74].map((lx, i) => (
          <mesh key={i} position={[lx, 0.06, 0]}>
            <cylinderGeometry args={[0.035, 0.03, 0.14, 10]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
          </mesh>
        ))}

        {/* Styled credenza tabletop decor: stacked art books + glowing candle + bud vase */}
        <group position={[-0.64, 0.57, 0.12]}>
          <mesh position={[0, 0.025, 0]}>
            <boxGeometry args={[0.26, 0.04, 0.18]} />
            <meshStandardMaterial color="#e6b89c" roughness={0.5} />
          </mesh>
          <mesh position={[0.01, 0.062, 0]}>
            <boxGeometry args={[0.22, 0.035, 0.16]} />
            <meshStandardMaterial color={theme.trim} roughness={0.5} />
          </mesh>
        </group>
        <group position={[0.66, 0.57, 0.12]}>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 0.14, 14]} />
            <meshStandardMaterial color="#fae1cf" emissive="#ffd166" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[-0.16, 0.09, -0.02]}>
            <cylinderGeometry args={[0.045, 0.035, 0.18, 12]} />
            <meshStandardMaterial color="#f2dce4" roughness={0.35} />
          </mesh>
        </group>

        {/* Slim metallic bezel + glowing OLED display */}
        <mesh position={[0, 1.24, 0]} castShadow>
          <boxGeometry args={[1.82, 1.08, 0.07]} />
          <meshStandardMaterial color="#1f1529" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.24, 0.044]}>
          <planeGeometry args={[1.66, 0.92]} />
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
          position={[0, 1.24, 0.062]}
          width={1.5}
          height={0.4}
          bg="#1d1229"
          color="#fae1cf"
          fontSize={38}
        />

        {/* Room nameplate */}
        <SignBoard
          text={`Room ${index + 1} · ${friend.name}`}
          position={[0, 2.08, -0.18]}
          width={1.68}
          height={0.34}
          bg="#1d1229"
          color="#fae1cf"
          fontSize={38}
        />
      </group>

      {/* Mid-Century Curved Velvet Lounge Armchair + Brass Martini Side Table */}
      <group position={[0.88, 0, -0.86]}>
        {/* Splayed brass legs */}
        {[
          [-0.24, -0.22],
          [0.24, -0.22],
          [-0.24, 0.22],
          [0.24, 0.22],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.1, lz]}>
            <cylinderGeometry args={[0.022, 0.018, 0.2, 8]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
          </mesh>
        ))}
        {/* Thick seat base & cushioned top */}
        <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.16, 0.62]} />
          <meshStandardMaterial map={textures?.rugMap} color={theme.rug} roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.38, 0.02]} castShadow>
          <boxGeometry args={[0.56, 0.1, 0.54]} />
          <meshStandardMaterial map={textures?.rugMap} color={theme.trim} roughness={0.88} />
        </mesh>
        {/* Upholstered curved backrest & side armrests */}
        <mesh position={[0, 0.6, -0.24]} rotation={[0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.64, 0.44, 0.14]} />
          <meshStandardMaterial map={textures?.rugMap} color={theme.rug} roughness={0.88} />
        </mesh>
        {[-0.29, 0.29].map((ax, i) => (
          <mesh key={i} position={[ax, 0.44, -0.02]} castShadow>
            <boxGeometry args={[0.1, 0.28, 0.56]} />
            <meshStandardMaterial map={textures?.rugMap} color={theme.rug} roughness={0.88} />
          </mesh>
        ))}
        {/* Lumbar accent pillow */}
        <mesh position={[0, 0.5, -0.1]} rotation={[-0.18, 0, 0.06]} castShadow>
          <boxGeometry args={[0.32, 0.18, 0.09]} />
          <meshStandardMaterial color="#fae1cf" roughness={0.85} />
        </mesh>
      </group>

      {/* Marble Martini Side Table with Warm Glowing Dome Lamp */}
      <group position={[1.66, 0, -0.96]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.14, 0.15, 0.04, 16]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.024, 0.028, 0.48, 10]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.21, 0.21, 0.035, 22]} />
          <meshStandardMaterial color="#efe6e8" roughness={0.24} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.026, 0.045, 0.14, 12]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.75} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <sphereGeometry args={[0.11, 16, 12]} />
          <meshStandardMaterial color="#fff3de" emissive="#fae1cf" emissiveIntensity={1.05} roughness={0.2} />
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
