import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles as DreiSparkles } from '@react-three/drei';
import * as THREE from 'three';
import { Elevator3D, SignBoard, getRoomTextures } from './Elevator';
import { FriendRoom3D } from './FriendRoom';

export const FLOOR_HEIGHT = 3.7;

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * clamp01(t);
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * clamp01(t);
}

/**
 * Builds normalized scroll timeline segments dynamically from the friends array.
 */
export function buildJourneyTimeline(friends) {
  const rawSegments = [
    { id: 'intro', kind: 'intro', floor: 0, weight: 1.0, label: 'Welcome' },
    { id: 'explore', kind: 'explore', floor: 0, weight: 1.25, label: 'Exploring the Lounge' },
  ];

  friends.forEach((friend, i) => {
    if (i > 0) {
      rawSegments.push({
        id: `elevator-${i}`,
        kind: 'elevator',
        fromFloor: i - 1,
        toFloor: i,
        floor: i,
        friendIndex: i,
        weight: 1.75,
        label: `Elevator to ${friend.name}'s Room`,
      });
    }
    rawSegments.push({
      id: `friend-${i}`,
      kind: 'friend',
      floor: i,
      friendIndex: i,
      weight: 1.55,
      label: `Floor ${i + 1} · ${friend.name}`,
    });
  });

  const totalWeight = rawSegments.reduce((acc, seg) => acc + seg.weight, 0);
  let cursor = 0;

  return rawSegments.map((seg) => {
    const span = seg.weight / totalWeight;
    const item = {
      ...seg,
      start: cursor,
      end: cursor + span,
      vh: Math.round(seg.weight * 105),
    };
    cursor += span;
    return item;
  });
}

/**
 * Evaluates continuous character, elevator, camera, and active overlay state for progress in [0, 1].
 * Endpoints match identically between adjacent segments for glitch-free forward & backward scrolling.
 */
export function evaluateJourneyState(timeline, progress, friends) {
  const p = clamp01(progress);
  const seg = timeline.find((s) => p >= s.start && p <= s.end) || timeline[timeline.length - 1];
  const localT = seg.end > seg.start ? clamp01((p - seg.start) / (seg.end - seg.start)) : 1;

  let charX = -4.65;
  let charY = 0;
  let charZ = 0.42;
  let charRotY = 0.25;
  let cabinY = 0;
  let doorOpen = 0;
  let elevatorRiding = false;
  let fromFloor = 1;
  let toFloor = 1;
  let elevatorLabel = '';
  let activeFriendIndex = -1;
  const introProgress = seg.kind === 'intro' ? localT : 1;
  let currentFloor = seg.floor;

  let camX = -4.2;
  let camY = -2.85;
  let camZ = 9.4;
  let lookX = -4.2;
  let lookY = -2.2;
  let lookZ = 1.8;

  if (seg.kind === 'intro') {
    const fly = smoothstep(0.16, 1.0, localT);
    charX = -4.65;
    charY = 0;
    charZ = 0.42;
    charRotY = lerpAngle(0.18, 0.35, fly);
    camX = lerp(-4.2, -5.85, fly);
    camY = lerp(-2.85, 1.88, fly);
    camZ = lerp(9.4, 4.35, fly);
    lookX = lerp(-4.2, -4.15, fly);
    lookY = lerp(-2.2, 1.18, fly);
    lookZ = lerp(1.8, -0.2, fly);
  } else if (seg.kind === 'explore') {
    const walkT = smoothstep(0.05, 0.96, localT);
    charX = lerp(-4.65, -2.4, walkT);
    charZ = lerp(0.42, 0.16, walkT);
    charRotY = lerpAngle(0.35, Math.PI * 0.48, smoothstep(0.02, 0.22, localT));
    camX = lerp(-5.85, -3.65, walkT);
    camY = lerp(1.88, 1.68, walkT);
    camZ = lerp(4.35, 4.55, walkT);
    lookX = lerp(-4.15, -2.0, walkT);
    lookY = lerp(1.18, 1.22, walkT);
    lookZ = lerp(-0.2, -0.25, walkT);
  } else if (seg.kind === 'friend') {
    const idx = seg.friendIndex;
    const isLastFriend = idx === friends.length - 1;
    const baseY = idx * FLOOR_HEIGHT;
    charY = baseY;
    cabinY = baseY;
    currentFloor = idx;

    if (idx === 0) {
      const walkT = smoothstep(0.0, 0.36, localT);
      charX = lerp(-2.4, -0.78, walkT);
      charZ = lerp(0.16, 0.22, walkT);
      // Smooth continuous turn toward the TV screen as she arrives
      const startYaw = Math.PI * 0.48;
      const viewYaw = Math.PI * 0.92;
      const exitYaw = Math.PI * 0.5;
      if (isLastFriend || localT < 0.88) {
        charRotY = lerpAngle(startYaw, viewYaw, smoothstep(0.22, 0.38, localT));
      } else {
        charRotY = lerpAngle(viewYaw, exitYaw, smoothstep(0.88, 1.0, localT));
      }
      camX = lerp(-3.65, -1.45, walkT);
      camY = baseY + lerp(1.68, 1.62, walkT);
      camZ = lerp(4.55, 4.95, walkT);
      lookX = lerp(-2.0, -0.28, walkT);
      lookY = baseY + lerp(1.22, 1.24, walkT);
      lookZ = lerp(-0.25, -0.32, walkT);
    } else {
      const walkT = smoothstep(0.0, 0.36, localT);
      charX = lerp(1.75, -0.78, walkT);
      charZ = lerp(-0.08, 0.22, walkT);
      const startYaw = -Math.PI * 0.5;
      const viewYaw = -Math.PI * 0.92;
      const exitYaw = Math.PI * 0.5;
      if (isLastFriend || localT < 0.88) {
        charRotY = lerpAngle(startYaw, viewYaw, smoothstep(0.24, 0.38, localT));
      } else {
        charRotY = lerpAngle(viewYaw, exitYaw, smoothstep(0.88, 1.0, localT));
      }
      // Sweep from right-3/4 entry angle across to cozy left-3/4 viewing angle
      camX = lerp(2.95, -1.45, walkT);
      camY = baseY + lerp(1.82, 1.62, walkT);
      camZ = lerp(4.45, 4.95, walkT);
      lookX = lerp(1.45, -0.28, walkT);
      lookY = baseY + lerp(1.22, 1.24, walkT);
      lookZ = lerp(-0.18, -0.32, walkT);
    }

    if (localT >= 0.36 && (isLastFriend ? localT <= 0.98 : localT <= 0.94)) {
      activeFriendIndex = idx;
    }
  } else if (seg.kind === 'elevator') {
    const startY = seg.fromFloor * FLOOR_HEIGHT;
    const endY = seg.toFloor * FLOOR_HEIGHT;
    fromFloor = seg.fromFloor + 1;
    toFloor = seg.toFloor + 1;
    elevatorLabel =
      seg.friendIndex === -1 ? 'VIP Suite' : friends[seg.friendIndex]?.name || 'Next Room';

    if (localT < 0.26) {
      // Steps 1-3: Walk to elevator, over-shoulder camera follows toward opening doors
      const walkToDoor = smoothstep(0.0, 0.2, localT);
      charX = lerp(-0.78, 1.98, walkToDoor);
      charY = startY;
      charZ = lerp(0.22, -0.08, walkToDoor);
      charRotY = Math.PI * 0.5;
      cabinY = startY;
      doorOpen = smoothstep(0.16, 0.25, localT);
      currentFloor = seg.fromFloor;
      camX = lerp(-1.45, 0.55, walkToDoor);
      camY = startY + lerp(1.62, 1.56, walkToDoor);
      camZ = lerp(4.95, 4.15, walkToDoor);
      lookX = lerp(-0.28, 2.15, walkToDoor);
      lookY = startY + lerp(1.24, 1.22, walkToDoor);
      lookZ = lerp(-0.32, -0.12, walkToDoor);
    } else if (localT < 0.54) {
      // Steps 4-5: Enter cabin while camera orbits smoothly to panoramic right-3/4 corner
      const enterT = smoothstep(0.26, 0.5, localT);
      charX = lerp(1.98, 3.12, smoothstep(0.26, 0.44, localT));
      charY = startY;
      charZ = -0.08;
      charRotY = lerpAngle(Math.PI * 0.5, 0, smoothstep(0.4, 0.51, localT));
      cabinY = startY;
      doorOpen = 1;
      currentFloor = seg.fromFloor;
      camX = lerp(0.55, 4.25, enterT);
      camY = startY + lerp(1.56, 1.62, enterT);
      camZ = lerp(4.15, 4.35, enterT);
      lookX = lerp(2.15, 2.95, enterT);
      lookY = startY + 1.22;
      lookZ = -0.12;
    } else if (localT < 0.59) {
      // Steps 6-7: Doors close smoothly & floor indicator activates
      charX = 3.12;
      charY = startY;
      charZ = -0.08;
      charRotY = 0;
      cabinY = startY;
      doorOpen = 1 - smoothstep(0.54, 0.585, localT);
      currentFloor = seg.fromFloor;
      camX = 4.25;
      camY = startY + 1.62;
      camZ = 4.35;
      lookX = 2.95;
      lookY = startY + 1.22;
      lookZ = -0.12;
    } else if (localT < 0.81) {
      // Steps 8-10: Eased elevator ascent with subtle low-to-level shaft tracking angle
      const rideT = easeInOutCubic((localT - 0.59) / (0.81 - 0.59));
      const y = lerp(startY, endY, rideT);
      charX = 3.12;
      charY = y;
      charZ = -0.08;
      charRotY = 0;
      cabinY = y;
      doorOpen = 0;
      elevatorRiding = true;
      currentFloor = rideT < 0.5 ? seg.fromFloor : seg.toFloor;
      camX = lerp(4.25, 3.85, rideT);
      camY = y + lerp(1.42, 1.72, rideT);
      camZ = lerp(4.35, 4.85, rideT);
      lookX = lerp(2.95, 2.75, rideT);
      lookY = y + 1.24;
      lookZ = -0.12;
    } else if (localT < 0.90) {
      // Steps 11-12: Floor arrives, doors open, camera holds crisp 3/4 glass view
      charX = 3.12;
      charY = endY;
      charZ = -0.08;
      charRotY = lerpAngle(0, -Math.PI * 0.5, smoothstep(0.84, 0.9, localT));
      cabinY = endY;
      doorOpen = smoothstep(0.81, 0.89, localT);
      currentFloor = seg.toFloor;
      camX = 3.85;
      camY = endY + 1.72;
      camZ = 4.85;
      lookX = 2.75;
      lookY = endY + 1.24;
      lookZ = -0.12;
    } else {
      // Steps 13-14: Exit elevator into destination room as camera swings behind into room view
      const outT = smoothstep(0.9, 1.0, localT);
      charX = lerp(3.12, 1.75, outT);
      charY = endY;
      charZ = -0.08;
      charRotY = -Math.PI * 0.5;
      cabinY = endY;
      doorOpen = 1 - smoothstep(0.93, 1.0, localT);
      currentFloor = seg.toFloor;
      camX = lerp(3.85, 2.95, outT);
      camY = endY + lerp(1.72, 1.82, outT);
      camZ = lerp(4.85, 4.45, outT);
      lookX = lerp(2.75, 1.45, outT);
      lookY = endY + lerp(1.24, 1.22, outT);
      lookZ = lerp(-0.12, -0.18, outT);
    }
  }

  return {
    charX,
    charY,
    charZ,
    charRotY,
    cabinY,
    doorOpen,
    elevatorRiding,
    fromFloor,
    toFloor,
    elevatorLabel,
    activeFriendIndex,
    introProgress,
    currentFloor,
    camX,
    camY,
    camZ,
    lookX,
    lookY,
    lookZ,
    sceneLabel: seg.label,
  };
}

/**
 * Articulated female explorer character with cohesive hair/limbs, exact floor contact (y=0.000),
 * 1:1 cabin/floor Y-lock (zero vertical sinking), and distance-coupled anti-foot-sliding gait.
 */
function ExplorerCharacter({ targetPosRef, targetRotYRef }) {
  const groupRef = useRef();
  const hipsRef = useRef();
  const torsoRef = useRef();
  const headRef = useRef();
  const hairTailRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();

  const leftHipRef = useRef();
  const leftKneeRef = useRef();
  const rightHipRef = useRef();
  const rightKneeRef = useRef();

  const leftShoulderRef = useRef();
  const leftElbowRef = useRef();
  const rightShoulderRef = useRef();
  const rightElbowRef = useRef();

  const walkPhase = useRef(0);
  const strideWeight = useRef(0);
  const initializedRef = useRef(false);

  // Geometric stride length matching hip height (0.52m) and swing amplitude (0.44 rad)
  const STEP_LENGTH = 0.33;

  useFrame(({ clock }, rawDelta) => {
    if (!groupRef.current) return;
    const dt = Math.min(rawDelta, 0.05);
    const g = groupRef.current;

    const tx = targetPosRef.current.x;
    const ty = targetPosRef.current.y;
    const tz = targetPosRef.current.z;
    const trot = targetRotYRef.current;

    if (!initializedRef.current) {
      g.position.set(tx, ty, tz);
      g.rotation.y = trot;
      initializedRef.current = true;
    }

    const prevX = g.position.x;
    const prevZ = g.position.z;

    // 1:1 lock to WorldDirector's damped trajectory so feet stay flush with cabin & floors
    g.position.x = tx;
    g.position.y = ty;
    g.position.z = tz;

    // Silky shortest-angle heading interpolation
    let diff = trot - g.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    g.rotation.y += diff * (1 - Math.exp(-14 * dt));

    // Distance-coupled stride advancement guarantees zero foot sliding at any scroll speed
    const dx = g.position.x - prevX;
    const dz = g.position.z - prevZ;
    const ds = Math.hypot(dx, dz);
    const speed = dt > 0.0001 ? ds / dt : 0;

    // Determine forward vs reverse sign along facing heading so backward scroll steps cleanly
    const forwardX = Math.sin(g.rotation.y);
    const forwardZ = Math.cos(g.rotation.y);
    const dirSign = dx * forwardX + dz * forwardZ >= -0.0002 ? 1 : -1;

    const targetStride = THREE.MathUtils.clamp(speed / 1.45, 0, 1);
    strideWeight.current = THREE.MathUtils.damp(strideWeight.current, targetStride, 10, dt);
    const w = strideWeight.current;

    if (ds > 0.0001) {
      walkPhase.current += dirSign * (ds / STEP_LENGTH) * Math.PI;
    } else if (w < 0.06) {
      const nearestHalf = Math.round(walkPhase.current / Math.PI) * Math.PI;
      walkPhase.current = THREE.MathUtils.damp(walkPhase.current, nearestHalf, 8, dt);
    }

    const t = clock.elapsedTime;
    const phase = walkPhase.current;
    const legSwing = Math.sin(phase) * 0.46 * w;

    // Natural vertical bounce + gentle idle breathing
    const idleBreath = Math.sin(t * 2.1) * 0.008 * (1 - w);
    const walkBob = Math.abs(Math.sin(phase)) * 0.028 * w;

    if (hipsRef.current) {
      hipsRef.current.position.y = walkBob + idleBreath;
      hipsRef.current.rotation.y = Math.sin(phase) * 0.075 * w;
      hipsRef.current.rotation.z = Math.cos(phase) * 0.025 * w;
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.y = -Math.sin(phase) * 0.1 * w;
      torsoRef.current.rotation.x = 0.035 * w + Math.sin(t * 1.9) * 0.014 * (1 - w);
    }
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 1.35) * 0.03 * (1 - w);
      headRef.current.rotation.x = -0.02 * w + Math.sin(t * 1.1) * 0.02 * (1 - w);
      headRef.current.rotation.y = Math.sin(t * 0.85) * 0.055 * (1 - w);
    }
    if (hairTailRef.current) {
      hairTailRef.current.rotation.x = 0.14 + 0.16 * w + Math.sin(phase * 2) * 0.05 * w;
      hairTailRef.current.rotation.z = Math.sin(t * 1.6) * 0.03 * (1 - w);
    }

    // Articulated legs with knee flexion on swing phase
    if (leftHipRef.current) leftHipRef.current.rotation.x = legSwing;
    if (leftKneeRef.current) {
      leftKneeRef.current.rotation.x = Math.max(0, -Math.sin(phase - 0.45)) * 0.62 * w;
    }
    if (rightHipRef.current) rightHipRef.current.rotation.x = -legSwing;
    if (rightKneeRef.current) {
      rightKneeRef.current.rotation.x = Math.max(0, Math.sin(phase - 0.45)) * 0.62 * w;
    }

    // Natural opposing arm swing with soft resting elbow bend
    if (leftShoulderRef.current) leftShoulderRef.current.rotation.x = -legSwing * 0.65;
    if (leftElbowRef.current) {
      leftElbowRef.current.rotation.x = -0.2 - Math.max(0, Math.sin(phase)) * 0.3 * w;
    }
    if (rightShoulderRef.current) rightShoulderRef.current.rotation.x = legSwing * 0.65;
    if (rightElbowRef.current) {
      rightElbowRef.current.rotation.x = -0.2 - Math.max(0, -Math.sin(phase)) * 0.3 * w;
    }

    // Natural double-eye blink every ~3.4s
    const blinkCycle = t % 3.4;
    const eyeScaleY = blinkCycle > 3.26 ? 0.12 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY;
  });

  return (
    <group ref={groupRef} position={[-4.65, 0, 0.42]}>
      {/* Soft grounding contact shadow flush on y=0.01 */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.25, 24]} />
        <meshBasicMaterial color="#100816" transparent opacity={0.32} />
      </mesh>

      <group ref={hipsRef}>
        {/* Flowing pleated wine-rose A-line skirt */}
        <mesh position={[0, 0.68, 0]} castShadow>
          <cylinderGeometry args={[0.132, 0.255, 0.42, 24]} />
          <meshStandardMaterial color="#a63c67" roughness={0.62} />
        </mesh>
        {/* Champagne waist belt */}
        <mesh position={[0, 0.88, 0]}>
          <cylinderGeometry args={[0.136, 0.14, 0.045, 22]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.58} roughness={0.28} />
        </mesh>

        {/* Upper Torso + Cream Knit Top + Sculpted Head & Hair */}
        <group ref={torsoRef} position={[0, 0.89, 0]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.138, 0.126, 0.26, 20]} />
            <meshStandardMaterial color="#f9ebe0" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.272, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.078, 0.02, 8, 18]} />
            <meshStandardMaterial color="#fae1cf" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.31, 0]}>
            <cylinderGeometry args={[0.048, 0.054, 0.09, 14]} />
            <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
          </mesh>

          {/* Sculpted Head & Cohesive Hair Crown + Side-Swept Fringe */}
          <group ref={headRef} position={[0, 0.48, 0.01]}>
            <mesh castShadow>
              <sphereGeometry args={[0.192, 24, 20]} />
              <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
            </mesh>

            {/* Sleek espresso hair cap & back contour */}
            <mesh position={[0, 0.042, -0.036]} castShadow>
              <sphereGeometry args={[0.202, 22, 18]} />
              <meshStandardMaterial color="#2a1722" roughness={0.62} />
            </mesh>
            {/* Smooth curved fringe blending flush along forehead hairline */}
            <mesh position={[0, 0.088, 0.055]} rotation={[0.68, 0, 0]}>
              <sphereGeometry
                args={[0.178, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.44]}
              />
              <meshStandardMaterial color="#2a1722" roughness={0.62} />
            </mesh>
            {/* Soft side locks framing cheeks */}
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * 0.145, -0.02, 0.04]}
                rotation={[0.08, 0, side * -0.14]}
              >
                <capsuleGeometry args={[0.048, 0.14, 6, 10]} />
                <meshStandardMaterial color="#2a1722" roughness={0.64} />
              </mesh>
            ))}
            {/* Flowing ponytail + champagne scrunchie */}
            <group ref={hairTailRef} position={[0, 0.055, -0.195]} rotation={[0.18, 0, 0]}>
              <mesh position={[0, 0.035, 0]}>
                <torusGeometry args={[0.046, 0.014, 8, 14]} />
                <meshStandardMaterial color="#e6b89c" metalness={0.5} roughness={0.32} />
              </mesh>
              <mesh position={[0, -0.14, -0.02]}>
                <capsuleGeometry args={[0.064, 0.22, 8, 12]} />
                <meshStandardMaterial color="#2a1722" roughness={0.65} />
              </mesh>
            </group>

            {/* Subtle nose, rosy blush & blinking eyes */}
            <mesh position={[0, -0.018, 0.192]}>
              <sphereGeometry args={[0.015, 8, 8]} />
              <meshStandardMaterial color="#ebb8a2" roughness={0.52} />
            </mesh>
            {[
              { ex: -0.066, ref: leftEyeRef },
              { ex: 0.066, ref: rightEyeRef },
            ].map(({ ex, ref }, i) => (
              <group key={i}>
                <group ref={ref} position={[ex, 0.016, 0.17]}>
                  <mesh>
                    <sphereGeometry args={[0.024, 10, 10]} />
                    <meshStandardMaterial color="#1a0d14" roughness={0.12} />
                  </mesh>
                  <mesh position={[0.008, 0.009, 0.019]}>
                    <sphereGeometry args={[0.008, 8, 8]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                </group>
                <mesh position={[ex * 1.44, -0.045, 0.16]}>
                  <sphereGeometry args={[0.024, 8, 8]} />
                  <meshStandardMaterial color="#f092a8" roughness={0.85} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Articulated Left Arm with Shoulder Cap & Hand */}
          <group ref={leftShoulderRef} position={[-0.168, 0.225, 0]}>
            <mesh>
              <sphereGeometry args={[0.044, 10, 10]} />
              <meshStandardMaterial color="#f9ebe0" roughness={0.68} />
            </mesh>
            <mesh position={[0, -0.09, 0]} castShadow>
              <capsuleGeometry args={[0.04, 0.13, 6, 10]} />
              <meshStandardMaterial color="#f9ebe0" roughness={0.68} />
            </mesh>
            <group ref={leftElbowRef} position={[0, -0.175, 0]}>
              <mesh>
                <sphereGeometry args={[0.036, 10, 10]} />
                <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
              </mesh>
              <mesh position={[0, -0.08, 0]} castShadow>
                <capsuleGeometry args={[0.034, 0.12, 6, 10]} />
                <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
              </mesh>
              <mesh position={[0, -0.165, 0]}>
                <sphereGeometry args={[0.035, 10, 8]} />
                <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
              </mesh>
            </group>
          </group>

          {/* Articulated Right Arm with Shoulder Cap & Hand */}
          <group ref={rightShoulderRef} position={[0.168, 0.225, 0]}>
            <mesh>
              <sphereGeometry args={[0.044, 10, 10]} />
              <meshStandardMaterial color="#f9ebe0" roughness={0.68} />
            </mesh>
            <mesh position={[0, -0.09, 0]} castShadow>
              <capsuleGeometry args={[0.04, 0.13, 6, 10]} />
              <meshStandardMaterial color="#f9ebe0" roughness={0.68} />
            </mesh>
            <group ref={rightElbowRef} position={[0, -0.175, 0]}>
              <mesh>
                <sphereGeometry args={[0.036, 10, 10]} />
                <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
              </mesh>
              <mesh position={[0, -0.08, 0]} castShadow>
                <capsuleGeometry args={[0.034, 0.12, 6, 10]} />
                <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
              </mesh>
              <mesh position={[0, -0.165, 0]}>
                <sphereGeometry args={[0.035, 10, 8]} />
                <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Articulated Left & Right Legs (Hip y=0.52 -> Knee y=0.30 -> Ankle y=0.08 -> Sole y=0.000) */}
        {[
          { x: -0.078, hipRef: leftHipRef, kneeRef: leftKneeRef },
          { x: 0.078, hipRef: rightHipRef, kneeRef: rightKneeRef },
        ].map(({ x, hipRef, kneeRef }, idx) => (
          <group key={idx} ref={hipRef} position={[x, 0.52, 0]}>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.046, 0.14, 6, 10]} />
              <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
            </mesh>
            <group ref={kneeRef} position={[0, -0.22, 0]}>
              <mesh>
                <sphereGeometry args={[0.044, 10, 10]} />
                <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
              </mesh>
              <mesh position={[0, -0.11, 0]} castShadow>
                <capsuleGeometry args={[0.04, 0.14, 6, 10]} />
                <meshStandardMaterial color="#f6cdb8" roughness={0.52} />
              </mesh>
              {/* Sculpted Rounded Boot + Sole touching exact y=0.000 */}
              <group position={[0, -0.22, 0]}>
                <mesh position={[0, -0.035, 0.01]} castShadow>
                  <cylinderGeometry args={[0.044, 0.048, 0.07, 14]} />
                  <meshStandardMaterial color="#faece2" roughness={0.4} />
                </mesh>
                <mesh position={[0, -0.052, 0.052]} castShadow>
                  <sphereGeometry args={[0.046, 12, 10]} />
                  <meshStandardMaterial color="#faece2" roughness={0.4} />
                </mesh>
                <mesh position={[0, -0.073, 0.028]}>
                  <boxGeometry args={[0.082, 0.012, 0.115]} />
                  <meshStandardMaterial color="#3b2634" roughness={0.65} />
                </mesh>
              </group>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Scene 2 Realistic Full-Screen Entry Lounge with ground plinth, hardwood floor,
 * ceiling + pendant chandelier, velvet sofa, side table, standing lamp, olive plant & gifts.
 */
function MainEntryLounge3D({ isNear = true }) {
  const textures = useMemo(() => getRoomTextures(), []);

  return (
    <group position={[-4.75, 0, 0]}>
      {isNear && (
        <pointLight
          position={[0.35, 2.75, 0.45]}
          intensity={2.4}
          distance={8.5}
          decay={1.8}
          color="#fae1cf"
        />
      )}

      {/* Ground foundation plinth below Floor 0 so zero dark void shows underneath */}
      <mesh position={[2.2, -1.75, 0.05]}>
        <boxGeometry args={[9.4, 3.02, 3.4]} />
        <meshStandardMaterial color="#1a1126" roughness={0.68} />
      </mesh>

      {/* Honey-walnut hardwood plank floor (top at y = 0.000) */}
      <mesh position={[0, -0.12, 0.05]} receiveShadow>
        <boxGeometry args={[4.64, 0.24, 3.4]} />
        <meshStandardMaterial
          map={textures?.woodMap}
          color="#d2b09c"
          roughness={0.44}
          metalness={0.06}
        />
      </mesh>
      <mesh position={[0, -0.025, 1.74]}>
        <boxGeometry args={[4.64, 0.05, 0.05]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.16, 1.74]}>
        <boxGeometry args={[4.64, 0.18, 0.04]} />
        <meshStandardMaterial color="#2a1936" roughness={0.55} />
      </mesh>

      {/* Woven circular rug */}
      <mesh position={[0.15, 0.008, 0.15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.28, 36]} />
        <meshStandardMaterial map={textures?.rugMap} color="#e6b89c" roughness={0.9} />
      </mesh>
      <mesh position={[0.15, 0.012, 0.15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.14, 36]} />
        <meshStandardMaterial map={textures?.rugMap} color="#87385d" roughness={0.94} />
      </mesh>

      {/* Full architectural ceiling (y = 3.22..3.46) with flush brass pendant chandelier */}
      <mesh position={[0, 3.34, 0.05]}>
        <boxGeometry args={[4.64, 0.24, 3.4]} />
        <meshStandardMaterial color="#301e40" roughness={0.68} />
      </mesh>
      <mesh position={[0, 3.24, 1.74]}>
        <boxGeometry args={[4.64, 0.08, 0.05]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.65} roughness={0.28} />
      </mesh>
      <group position={[0.25, 3.16, 0.2]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.04, 18]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <sphereGeometry args={[0.14, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial
            color="#fff3de"
            emissive="#fae1cf"
            emissiveIntensity={1.25}
            roughness={0.24}
          />
        </mesh>
      </group>

      {/* Back & Left paneled wainscoting walls */}
      <mesh position={[0, 1.61, -1.62]} receiveShadow>
        <boxGeometry args={[4.64, 3.22, 0.14]} />
        <meshStandardMaterial map={textures?.wallMap} color="#3a2245" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.08, -1.53]}>
        <boxGeometry args={[4.62, 0.16, 0.05]} />
        <meshStandardMaterial color="#493157" roughness={0.42} />
      </mesh>
      <mesh position={[0, 3.14, -1.52]}>
        <boxGeometry args={[4.64, 0.16, 0.1]} />
        <meshStandardMaterial color="#c98ba6" metalness={0.32} roughness={0.38} />
      </mesh>
      <mesh position={[-2.25, 1.61, 0.05]} receiveShadow>
        <boxGeometry args={[0.14, 3.22, 3.4]} />
        <meshStandardMaterial map={textures?.wallMap} color="#341e3e" roughness={0.72} />
      </mesh>

      {/* Fluted Walnut Feature Backdrop Behind Sofa */}
      {[-0.4, -0.1, 0.2, 0.5, 0.8, 1.1].map((sx, i) => (
        <mesh key={i} position={[sx, 1.48, -1.52]} castShadow>
          <boxGeometry args={[0.09, 2.58, 0.04]} />
          <meshStandardMaterial map={textures?.woodMap} color="#6b4436" roughness={0.48} />
        </mesh>
      ))}

      {/* Welcome Marquee Banner + Flanking Framed Art Prints */}
      <SignBoard
        text="HAPPY BIRTHDAY!"
        position={[0.35, 2.38, -1.46]}
        width={2.48}
        height={0.46}
        bg="#1d1126"
        color="#fae1cf"
        fontSize={42}
      />
      <group position={[-1.48, 2.02, -1.52]}>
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
          <meshStandardMaterial color="#fae1cf" emissive="#e6b89c" emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* Left-Wall Tall Arched Brass Mirror & Entryway Console Table */}
      <group position={[-2.15, 1.66, 0.16]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.78, 1.32, 0.04]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.74} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.66, 1.2]} />
          <meshStandardMaterial color="#3c2a4d" metalness={0.86} roughness={0.14} />
        </mesh>
      </group>
      <group position={[-1.98, 0, 0.16]}>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.52, 1.08]} />
          <meshStandardMaterial map={textures?.woodMap} color="#7d5242" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0.67, -0.22]} castShadow>
          <boxGeometry args={[0.2, 0.13, 0.28]} />
          <meshStandardMaterial color="#e6b89c" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.72, 0.22]}>
          <cylinderGeometry args={[0.07, 0.05, 0.24, 14]} />
          <meshStandardMaterial color="#f2dce4" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.88, 0.22]}>
          <dodecahedronGeometry args={[0.11, 1]} />
          <meshStandardMaterial color="#3c9477" roughness={0.62} />
        </mesh>
      </group>

      {/* Tiered Satin Birthday Gift Stack with Ribbon Bows */}
      <group position={[-1.52, 0, -1.04]}>
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.48, 0.52]} />
          <meshStandardMaterial color="#68458c" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.56, 0.07, 0.56]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.58} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[0.35, 0.34, 0.35]} />
          <meshStandardMaterial color="#a63c67" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.89, 0]}>
          <boxGeometry args={[0.38, 0.05, 0.38]} />
          <meshStandardMaterial color="#fae1cf" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[-0.07, 0.95, 0]} rotation={[0, 0, 0.4]}>
          <torusGeometry args={[0.06, 0.018, 8, 14]} />
          <meshStandardMaterial color="#fae1cf" metalness={0.5} roughness={0.28} />
        </mesh>
        <mesh position={[0.07, 0.95, 0]} rotation={[0, 0, -0.4]}>
          <torusGeometry args={[0.06, 0.018, 8, 14]} />
          <meshStandardMaterial color="#fae1cf" metalness={0.5} roughness={0.28} />
        </mesh>
      </group>

      {/* Realistic Velvet Sofa with Cushions, Throw Blanket, Brass Legs & 3 Pillows */}
      <group position={[0.42, 0, -0.98]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.34, 0.24, 0.7]} />
          <meshStandardMaterial map={textures?.rugMap} color="#87385d" roughness={0.85} />
        </mesh>
        <mesh position={[-0.3, 0.37, 0.02]} castShadow>
          <boxGeometry args={[0.56, 0.12, 0.62]} />
          <meshStandardMaterial map={textures?.rugMap} color="#99426b" roughness={0.88} />
        </mesh>
        <mesh position={[0.3, 0.37, 0.02]} castShadow>
          <boxGeometry args={[0.56, 0.12, 0.62]} />
          <meshStandardMaterial map={textures?.rugMap} color="#99426b" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.58, -0.25]} castShadow>
          <boxGeometry args={[1.34, 0.54, 0.18]} />
          <meshStandardMaterial map={textures?.rugMap} color="#783051" roughness={0.88} />
        </mesh>
        {[-0.63, 0.63].map((ax, i) => (
          <mesh key={i} position={[ax, 0.42, 0]} castShadow>
            <boxGeometry args={[0.14, 0.42, 0.7]} />
            <meshStandardMaterial map={textures?.rugMap} color="#783051" roughness={0.88} />
          </mesh>
        ))}
        {/* Knit throw blanket draped over right arm */}
        <mesh position={[0.63, 0.52, 0.06]} castShadow>
          <boxGeometry args={[0.16, 0.28, 0.44]} />
          <meshStandardMaterial map={textures?.rugMap} color="#f0d9cd" roughness={0.92} />
        </mesh>
        {[
          [-0.56, -0.25],
          [0.56, -0.25],
          [-0.56, 0.25],
          [0.56, 0.25],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.05, lz]}>
            <cylinderGeometry args={[0.025, 0.02, 0.12, 8]} />
            <meshStandardMaterial color="#e6b89c" metalness={0.75} roughness={0.25} />
          </mesh>
        ))}
        {/* Three layered velvet & linen pillows */}
        <mesh position={[-0.4, 0.53, -0.07]} rotation={[0.12, 0.18, 0.22]} castShadow>
          <boxGeometry args={[0.25, 0.25, 0.1]} />
          <meshStandardMaterial color="#e6b89c" roughness={0.85} />
        </mesh>
        <mesh position={[0.38, 0.53, -0.07]} rotation={[0.12, -0.2, -0.18]} castShadow>
          <boxGeometry args={[0.24, 0.24, 0.1]} />
          <meshStandardMaterial color="#fae1cf" roughness={0.85} />
        </mesh>
        <mesh position={[0.02, 0.51, -0.08]} rotation={[0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.28, 0.2, 0.09]} />
          <meshStandardMaterial color="#c97b97" roughness={0.85} />
        </mesh>
      </group>

      {/* Round Travertine Marble & Brass Coffee Table with Brass Tray & Candle */}
      <group position={[-0.64, 0, -0.84]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 0.04, 18]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.42, 10]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.29, 0.29, 0.045, 26]} />
          <meshStandardMaterial color="#efe6e8" roughness={0.24} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.015, 18]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.76} roughness={0.24} />
        </mesh>
        <mesh position={[-0.04, 0.54, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.11, 12]} />
          <meshStandardMaterial color="#fae1cf" emissive="#ffd166" emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[0.07, 0.52, 0.03]}>
          <cylinderGeometry args={[0.036, 0.028, 0.07, 12]} />
          <meshStandardMaterial color="#c97b97" roughness={0.35} />
        </mesh>
      </group>

      {/* Tall Potted Olive Tree in Fluted Planter by the Right Corner */}
      <group position={[1.82, 0, -1.04]}>
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.15, 0.48, 16]} />
          <meshStandardMaterial color="#e0cabf" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <cylinderGeometry args={[0.026, 0.034, 0.44, 8]} />
          <meshStandardMaterial color="#594132" roughness={0.78} />
        </mesh>
        <mesh position={[-0.09, 0.88, 0.04]} castShadow>
          <dodecahedronGeometry args={[0.21, 1]} />
          <meshStandardMaterial color="#348c6f" roughness={0.62} />
        </mesh>
        <mesh position={[0.1, 1.0, -0.04]} castShadow>
          <dodecahedronGeometry args={[0.18, 1]} />
          <meshStandardMaterial color="#42a384" roughness={0.6} />
        </mesh>
      </group>

      {/* Warm Standing Brass Floor Lamp */}
      <group position={[1.38, 0, -1.08]}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 0.05, 16]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.84, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.035, 1.6, 12]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 1.62, 0]}>
          <cylinderGeometry args={[0.15, 0.23, 0.34, 18]} />
          <meshStandardMaterial
            color="#fae1cf"
            emissive="#e6b89c"
            emissiveIntensity={1.1}
            roughness={0.55}
          />
        </mesh>
      </group>

      {/* Anchored Champagne & Rose Balloon Stand (grounded solidly with brass stand & rods) */}
      <group position={[-1.08, 0, -1.16]}>
        <mesh position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.14, 0.16, 0.05, 16]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.92, 0]}>
          <cylinderGeometry args={[0.012, 0.014, 1.8, 8]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[-0.14, 1.72, 0.04]} castShadow>
          <sphereGeometry args={[0.17, 18, 16]} />
          <meshStandardMaterial color="#c95b84" metalness={0.45} roughness={0.18} />
        </mesh>
        <mesh position={[0.14, 1.9, 0.06]} castShadow>
          <sphereGeometry args={[0.15, 18, 16]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.55} roughness={0.18} />
        </mesh>
        <mesh position={[0.0, 1.58, -0.06]} castShadow>
          <sphereGeometry args={[0.14, 18, 16]} />
          <meshStandardMaterial color="#8c63b8" metalness={0.35} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 60fps Real-Time World Director driving damped progress, responsive FOV,
 * smooth third-person camera framing, elevator, doors, and character refs.
 */
function WorldDirector({ progressRef, timeline, friends, reducedMotion, children }) {
  const { camera, size, scene } = useThree();
  const smoothProgressRef = useRef(progressRef.current);
  const charPosRef = useRef(new THREE.Vector3(-4.65, 0, 0.42));
  const charRotYRef = useRef(0.25);
  const cabinYRef = useRef(0);
  const doorOpenRef = useRef(0);
  const lookTargetRef = useRef(new THREE.Vector3(-4.55, -2.2, 1.8));
  const bgColorRef = useRef(new THREE.Color('#120d18'));
  const targetBgColor = useMemo(() => new THREE.Color(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const targetP = progressRef.current;

    if (reducedMotion) {
      smoothProgressRef.current = targetP;
    } else {
      smoothProgressRef.current = THREE.MathUtils.damp(
        smoothProgressRef.current,
        targetP,
        8.5,
        dt
      );
    }

    const s = evaluateJourneyState(timeline, smoothProgressRef.current, friends);

    // Push smooth targets to 3D refs (zero React re-renders)
    charPosRef.current.set(s.charX, s.charY, s.charZ);
    charRotYRef.current = s.charRotY;
    cabinYRef.current = s.cabinY;
    doorOpenRef.current = s.doorOpen;

    // Smooth background atmosphere blend
    if (s.introProgress < 0.96) {
      tempColor.set('#1a1126');
      targetBgColor.set('#120d18').lerp(tempColor, smoothstep(0.2, 0.95, s.introProgress));
    } else {
      targetBgColor.set('#1a1126');
    }
    bgColorRef.current.lerp(targetBgColor, 1 - Math.exp(-6 * dt));
    if (scene.background && scene.background.isColor) {
      scene.background.copy(bgColorRef.current);
    }

    // Responsive mobile & desktop framing with dynamic FOV adaptation
    const aspect = size.width / Math.max(1, size.height);
    const isNarrowMobile = aspect < 0.85;
    const targetFov = isNarrowMobile ? lerp(43, 55, clamp01((0.85 - aspect) / 0.42)) : 42;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 8.0, dt);
      camera.updateProjectionMatrix();
    }

    // Preserve exact 3D perspective angle on narrow mobile via sightline pullback
    const mobileScale = isNarrowMobile ? clamp01((0.85 - aspect) / 0.42) * 0.52 : 0;
    const mobileLookDrop = isNarrowMobile ? -0.34 * smoothstep(0.25, 1.0, s.introProgress) : 0;

    const targetLookX = s.lookX;
    const targetLookY = s.lookY + mobileLookDrop;
    const targetLookZ = s.lookZ;

    const targetCamX = targetLookX + (s.camX - s.lookX) * (1 + mobileScale);
    const targetCamY = targetLookY + (s.camY - s.lookY) * (1 + mobileScale * 0.55);
    const targetCamZ = targetLookZ + (s.camZ - s.lookZ) * (1 + mobileScale);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 8.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 8.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 8.5, dt);

    lookTargetRef.current.x = THREE.MathUtils.damp(lookTargetRef.current.x, targetLookX, 8.5, dt);
    lookTargetRef.current.y = THREE.MathUtils.damp(lookTargetRef.current.y, targetLookY, 8.5, dt);
    lookTargetRef.current.z = THREE.MathUtils.damp(lookTargetRef.current.z, targetLookZ, 8.5, dt);

    camera.lookAt(lookTargetRef.current);
  });

  return children({ charPosRef, charRotYRef, cabinYRef, doorOpenRef });
}

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Main 3D Adventure Canvas with real-time 60fps damped movement, continuous multi-floor
 * architectural rooms, framed elevator & sliding doors, and adaptive mobile/desktop framing.
 */
export function ThreeDWorld({
  progressRef,
  timeline,
  journeyState,
  friends,
  reducedMotion = false,
  stageOpacity = 1,
}) {
  const currentFloor = journeyState.currentFloor;
  const inIntro = journeyState.introProgress < 0.96;

  const [isCompactViewport, setIsCompactViewport] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );

  useEffect(() => {
    const onResize = () => setIsCompactViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const visibleFriends = useMemo(
    () =>
      friends.map((friend, idx) => ({
        friend,
        idx,
        visible: Math.abs(idx - currentFloor) <= 2,
      })),
    [friends, currentFloor]
  );

  const shadowConfig = useMemo(() => ({ type: THREE.PCFShadowMap }), []);
  const shadowSize = isCompactViewport ? [512, 512] : [1024, 1024];
  const isActiveStage = stageOpacity > 0.01;

  if (!isActiveStage) return null;

  return (
    <div className="three-stage" style={{ opacity: stageOpacity }}>
      <CanvasErrorBoundary fallback={null}>
        <Canvas
          frameloop={isActiveStage ? 'always' : 'demand'}
          shadows={shadowConfig}
          dpr={isCompactViewport ? [1, 1.5] : [1, 2]}
          camera={{ position: [-3.8, -2.85, 9.4], fov: 44, near: 0.1, far: 80 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <color attach="background" args={['#120d18']} />
          <ambientLight intensity={0.85} />
          <hemisphereLight args={['#fae1cf', '#3c214c', 0.95]} />
          <directionalLight
            castShadow
            position={[4.5, 10, 8]}
            intensity={1.15}
            color="#fff2e6"
            shadow-mapSize={shadowSize}
            shadow-bias={-0.0004}
          />
          <directionalLight position={[-6, 4, -4]} intensity={0.5} color="#b892ff" />

          <Suspense fallback={null}>
            <DreiSparkles
              count={inIntro ? 14 : isCompactViewport ? 18 : 26}
              scale={[10, 4.5, 4]}
              size={inIntro ? 1.4 : 1.8}
              speed={0.22}
              opacity={inIntro ? 0.36 : 0.55}
              color="#e6b89c"
              position={[
                0,
                journeyState.introProgress < 0.9 ? -2.8 : currentFloor * FLOOR_HEIGHT + 1.5,
                0.5,
              ]}
            />

            <WorldDirector
              progressRef={progressRef}
              timeline={timeline}
              friends={friends}
              reducedMotion={reducedMotion}
            >
              {({ charPosRef, charRotYRef, cabinYRef, doorOpenRef }) => (
                <>
                  {/* Scene 2 Full-Screen Entry Birthday Lounge */}
                  {currentFloor <= 1 && <MainEntryLounge3D isNear={currentFloor === 0} />}

                  {/* Scene 3 & 4 Reusable Dynamic Friend Rooms */}
                  {visibleFriends.map(({ friend, idx, visible }) =>
                    visible ? (
                      <FriendRoom3D
                        key={friend.id}
                        friend={friend}
                        index={idx}
                        floorHeight={FLOOR_HEIGHT}
                        isActive={journeyState.activeFriendIndex === idx}
                        isNear={Math.abs(idx - currentFloor) <= 1}
                        openLeftWall={idx === 0}
                      />
                    ) : null
                  )}

                  {/* Continuous Panoramic Elevator Shaft & Cabin */}
                  <Elevator3D
                    totalFloors={friends.length}
                    floorHeight={FLOOR_HEIGHT}
                    cabinYRef={cabinYRef}
                    doorOpenRef={doorOpenRef}
                    activeFloorIndex={currentFloor}
                    isRiding={journeyState.elevatorRiding}
                    currentFloorLabel={
                      journeyState.elevatorRiding
                        ? `▲ FLOOR ${journeyState.toFloor}`
                        : `FLOOR ${currentFloor + 1}`
                    }
                  />

                  {/* Realistic Articulated Female Explorer Character */}
                  <ExplorerCharacter targetPosRef={charPosRef} targetRotYRef={charRotYRef} />
                </>
              )}
            </WorldDirector>
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}

export default ThreeDWorld;
