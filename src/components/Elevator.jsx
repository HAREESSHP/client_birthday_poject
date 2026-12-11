import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ArrowUp, Sparkles } from 'lucide-react';
import * as THREE from 'three';

const ELEVATOR_X = 3.12;
const ELEVATOR_Z = -0.08;

let cachedRoomTextures = null;

/**
 * Generates and caches rich procedural PBR canvas textures (warm honey-walnut wood,
 * beveled architectural wainscoting walls, and woven velvet rug) for instant zero-network loading.
 */
export function getRoomTextures() {
  if (typeof document === 'undefined') return null;
  if (cachedRoomTextures) return cachedRoomTextures;

  // 1. Warm Honey-Walnut Hardwood Plank Texture
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 512;
  woodCanvas.height = 512;
  const wCtx = woodCanvas.getContext('2d');
  if (wCtx) {
    wCtx.fillStyle = '#a87d63';
    wCtx.fillRect(0, 0, 512, 512);
    const plankCount = 8;
    const plankH = 512 / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const y = i * plankH;
      const shade = i % 3 === 0 ? 10 : i % 2 === 0 ? -8 : 2;
      wCtx.fillStyle = `rgb(${164 + shade}, ${122 + shade}, ${96 + shade})`;
      wCtx.fillRect(0, y, 512, plankH - 2);
      wCtx.fillStyle = 'rgba(42, 24, 18, 0.45)';
      wCtx.fillRect(0, y + plankH - 2, 512, 2);

      // Subtle vertical plank stagger joint
      const seamX = ((i * 197 + 90) % 420) + 46;
      wCtx.fillRect(seamX, y, 2, plankH - 2);

      // Organic wood grain lines
      for (let g = 0; g < 16; g++) {
        wCtx.strokeStyle =
          g % 2 === 0 ? 'rgba(65, 38, 25, 0.14)' : 'rgba(235, 198, 170, 0.12)';
        wCtx.lineWidth = 1 + (g % 2) * 0.6;
        wCtx.beginPath();
        const gy = y + ((g + 0.5) / 16) * (plankH - 4);
        wCtx.moveTo(0, gy);
        wCtx.bezierCurveTo(
          160,
          gy + ((i + g) % 3) - 1,
          340,
          gy - ((i + g) % 2),
          512,
          gy
        );
        wCtx.stroke();
      }
    }
  }
  const woodMap = new THREE.CanvasTexture(woodCanvas);
  woodMap.wrapS = THREE.RepeatWrapping;
  woodMap.wrapT = THREE.RepeatWrapping;
  woodMap.repeat.set(3, 2);
  woodMap.colorSpace = THREE.SRGBColorSpace;
  woodMap.anisotropy = 4;

  // 2. Architectural Paneled Wainscoting Wall Texture
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = 512;
  wallCanvas.height = 512;
  const waCtx = wallCanvas.getContext('2d');
  if (waCtx) {
    const grad = waCtx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.62, '#ece5ef');
    grad.addColorStop(1, '#d8cedf');
    waCtx.fillStyle = grad;
    waCtx.fillRect(0, 0, 512, 512);

    // Subtle plaster texture dots
    waCtx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    for (let i = 0; i < 400; i++) {
      waCtx.fillRect((i * 73) % 512, (i * 137) % 310, 2, 2);
    }

    // Upper framed molding panels
    waCtx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    waCtx.lineWidth = 3;
    for (let p = 0; p < 3; p++) {
      const px = 22 + p * 166;
      waCtx.strokeRect(px, 34, 136, 232);
    }

    // Chair rail molding divider
    waCtx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    waCtx.fillRect(0, 304, 512, 10);
    waCtx.fillStyle = 'rgba(25, 14, 34, 0.22)';
    waCtx.fillRect(0, 314, 512, 4);

    // Lower raised wainscoting panels
    for (let p = 0; p < 4; p++) {
      const px = 16 + p * 124;
      waCtx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      waCtx.fillRect(px, 336, 104, 148);
      waCtx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      waCtx.lineWidth = 3;
      waCtx.strokeRect(px, 336, 104, 148);
      waCtx.strokeStyle = 'rgba(25, 14, 34, 0.18)';
      waCtx.lineWidth = 2;
      waCtx.strokeRect(px + 6, 342, 92, 136);
    }
  }
  const wallMap = new THREE.CanvasTexture(wallCanvas);
  wallMap.wrapS = THREE.RepeatWrapping;
  wallMap.colorSpace = THREE.SRGBColorSpace;
  wallMap.anisotropy = 4;

  // 3. Soft Woven Boucle / Velvet Rug Texture
  const rugCanvas = document.createElement('canvas');
  rugCanvas.width = 256;
  rugCanvas.height = 256;
  const rCtx = rugCanvas.getContext('2d');
  if (rCtx) {
    rCtx.fillStyle = '#e8e0e6';
    rCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      for (let x = 0; x < 256; x += 3) {
        rCtx.fillStyle =
          (x + y) % 6 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(25,12,35,0.14)';
        rCtx.fillRect(x, y, 2, 2);
      }
    }
  }
  const rugMap = new THREE.CanvasTexture(rugCanvas);
  rugMap.wrapS = THREE.RepeatWrapping;
  rugMap.wrapT = THREE.RepeatWrapping;
  rugMap.repeat.set(5, 5);
  rugMap.colorSpace = THREE.SRGBColorSpace;

  cachedRoomTextures = { woodMap, wallMap, rugMap };
  return cachedRoomTextures;
}

/**
 * Crisp CanvasTexture architectural plaque — never triggers Suspense network font fetches.
 */
export function SignBoard({
  text,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 1.6,
  height = 0.4,
  bg = '#20132e',
  color = '#fae1cf',
  borderColor = 'rgba(230, 184, 156, 0.72)',
  fontSize = 44,
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 512, 128);
      ctx.fillStyle = bg;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(6, 6, 500, 116, 22);
      } else {
        ctx.rect(6, 6, 500, 116);
      }
      ctx.fill();

      if (borderColor) {
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 5;
        ctx.stroke();
      }

      ctx.fillStyle = color;
      ctx.font = `700 ${fontSize}px system-ui, -apple-system, Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 256, 66, 464);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [text, bg, color, borderColor, fontSize]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent />
    </mesh>
  );
}

/**
 * Framed frosted-glass & brushed-brass sliding elevator door panel.
 */
function FramedDoorPanel({ meshRef, positionZ, zOffsetSign }) {
  return (
    <group ref={meshRef} position={[0, 0, positionZ]}>
      {/* Frosted warm-tinted glass inset */}
      <mesh>
        <boxGeometry args={[0.036, 2.22, 0.66]} />
        <meshStandardMaterial
          color="#f2d6c4"
          transparent
          opacity={0.56}
          metalness={0.22}
          roughness={0.18}
        />
      </mesh>
      {/* Brushed champagne-brass perimeter stiles & rails */}
      <mesh position={[0, 1.09, 0]}>
        <boxGeometry args={[0.055, 0.07, 0.69]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.24} />
      </mesh>
      <mesh position={[0, -1.09, 0]}>
        <boxGeometry args={[0.055, 0.07, 0.69]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0, 0.325 * zOffsetSign]}>
        <boxGeometry args={[0.058, 2.24, 0.05]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, -0.325 * zOffsetSign]}>
        <boxGeometry args={[0.052, 2.24, 0.045]} />
        <meshStandardMaterial color="#d4a083" metalness={0.75} roughness={0.26} />
      </mesh>
      {/* Horizontal mid-rail trim */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[0.05, 0.045, 0.66]} />
        <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.24} />
      </mesh>
    </group>
  );
}

/**
 * Panoramic Smoked-Glass & Brushed-Brass 3D Elevator shaft + cabin driven at 60fps via refs.
 * Floor top surface sits at exact y = 0.000 relative to cabinYRef for zero foot clipping.
 */
export function Elevator3D({
  totalFloors,
  floorHeight,
  cabinYRef,
  doorOpenRef,
  currentFloorLabel,
  activeFloorIndex = 0,
  isRiding = false,
}) {
  const textures = useMemo(() => getRoomTextures(), []);
  const cabinRef = useRef();
  const doorBackRef = useRef();
  const doorFrontRef = useRef();
  const haloMatRef = useRef();

  const shaftHeight = totalFloors * floorHeight + 1.8;
  const shaftCenterY = (totalFloors * floorHeight) / 2 - 0.9;

  const floorLandings = useMemo(
    () => Array.from({ length: totalFloors }, (_, i) => i),
    [totalFloors]
  );

  const shaftLights = useMemo(
    () => Array.from({ length: Math.max(12, totalFloors * 3) }, (_, i) => i * 1.2 + 0.5),
    [totalFloors]
  );

  useFrame(({ clock }) => {
    if (cabinRef.current && cabinYRef) {
      cabinRef.current.position.y = cabinYRef.current;
    }
    if (doorOpenRef) {
      const offset = doorOpenRef.current * 0.64;
      if (doorBackRef.current) doorBackRef.current.position.z = -0.345 - offset;
      if (doorFrontRef.current) doorFrontRef.current.position.z = 0.345 + offset;
    }
    if (haloMatRef.current) {
      haloMatRef.current.emissiveIntensity = isRiding
        ? 1.55 + Math.sin(clock.elapsedTime * 5.0) * 0.25
        : 1.15;
    }
  });

  return (
    <group position={[ELEVATOR_X, 0, ELEVATOR_Z]}>
      {/* Ground foundation plinth for elevator shaft */}
      <mesh position={[0, -1.75, 0]}>
        <boxGeometry args={[1.92, 3.02, 1.9]} />
        <meshStandardMaterial color="#1a1126" roughness={0.6} />
      </mesh>

      {/* Four brushed champagne-brass structural corner columns */}
      {[
        [-0.88, -0.88],
        [0.88, -0.88],
        [-0.88, 0.88],
        [0.88, 0.88],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, shaftCenterY, pz]} castShadow>
          <cylinderGeometry args={[0.055, 0.055, shaftHeight, 14]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>
      ))}

      {/* Architectural paneled shaft rear wall + warm gold vertical light rails */}
      <mesh position={[0, shaftCenterY, -0.88]}>
        <boxGeometry args={[1.76, shaftHeight, 0.08]} />
        <meshStandardMaterial color="#191026" roughness={0.65} />
      </mesh>
      {[-0.5, 0.5].map((lx, idx) => (
        <mesh key={idx} position={[lx, shaftCenterY, -0.82]}>
          <boxGeometry args={[0.04, shaftHeight - 0.3, 0.04]} />
          <meshStandardMaterial
            color="#fae1cf"
            emissive="#e6b89c"
            emissiveIntensity={0.85}
          />
        </mesh>
      ))}

      {/* Right exterior glass enclosure mullion bars */}
      <mesh position={[0.88, shaftCenterY, 0]}>
        <boxGeometry args={[0.04, shaftHeight, 1.72]} />
        <meshStandardMaterial
          color="#302145"
          transparent
          opacity={0.24}
          roughness={0.15}
          metalness={0.2}
        />
      </mesh>

      {/* Vertical guide starlights along the shaft */}
      {shaftLights.map((ly, idx) => (
        <mesh key={idx} position={[0, ly, -0.8]}>
          <octahedronGeometry args={[0.05, 0]} />
          <meshStandardMaterial
            color="#fae1cf"
            emissive="#ffd166"
            emissiveIntensity={0.9}
          />
        </mesh>
      ))}

      {/* Floor landing sills, call-button indicators & floor headers */}
      {floorLandings.map((floorIdx) => {
        const isCurrentFloor = activeFloorIndex === floorIdx;
        return (
          <group key={floorIdx} position={[0, floorIdx * floorHeight, 0]}>
            {/* Structural landing deck matching room slab thickness (y = -0.24..0) */}
            <mesh position={[0, -0.12, 0]} receiveShadow>
              <boxGeometry args={[1.88, 0.24, 1.88]} />
              <meshStandardMaterial color="#2a1936" roughness={0.45} />
            </mesh>
            {/* Front champagne-brass landing sill */}
            <mesh position={[0, -0.02, 0.92]}>
              <boxGeometry args={[1.86, 0.06, 0.06]} />
              <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
            </mesh>
            {/* Illuminated landing call indicator on jamb */}
            <mesh position={[-0.87, 1.15, 0.78]}>
              <boxGeometry args={[0.06, 0.2, 0.09]} />
              <meshStandardMaterial color="#261836" metalness={0.4} roughness={0.35} />
            </mesh>
            <mesh position={[-0.87, 1.15, 0.82]}>
              <sphereGeometry args={[0.028, 10, 10]} />
              <meshStandardMaterial
                color={isCurrentFloor ? '#ffd166' : '#e6b89c'}
                emissive={isCurrentFloor ? '#ffb703' : '#7b5575'}
                emissiveIntensity={isCurrentFloor ? 1.5 : 0.35}
              />
            </mesh>
            {/* Floor plaque mounted cleanly on landing header */}
            <SignBoard
              text={`FLOOR ${floorIdx + 1}`}
              position={[0, 2.74, 0.9]}
              width={0.98}
              height={0.28}
              bg="#1a1026"
              color={isCurrentFloor ? '#ffd166' : '#fae1cf'}
              fontSize={40}
            />
          </group>
        );
      })}

      {/* Moving Elevator Cabin — Floor top surface sits at exact local y = 0.000 */}
      <group ref={cabinRef} position={[0, 0, 0]}>
        {/* Warm cabin interior light illuminating character cleanly */}
        <pointLight
          position={[0, 2.15, 0.25]}
          intensity={isRiding ? 2.4 : 1.75}
          distance={5.5}
          decay={2}
          color="#fae1cf"
        />

        {/* Cabin structural floor (top surface at y = 0.000) */}
        <mesh position={[0, -0.11, 0]} receiveShadow>
          <boxGeometry args={[1.68, 0.22, 1.62]} />
          <meshStandardMaterial color="#2c1b3a" roughness={0.35} metalness={0.18} />
        </mesh>
        {/* Woven circular cabin carpet inlay */}
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.56, 28]} />
          <meshStandardMaterial map={textures?.rugMap} color="#783052" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.54, 0.59, 28]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.78} roughness={0.22} />
        </mesh>

        {/* Canopy ceiling with warm glowing chandelier halo */}
        <mesh position={[0, 2.46, 0]}>
          <boxGeometry args={[1.7, 0.14, 1.62]} />
          <meshStandardMaterial color="#331e42" metalness={0.35} roughness={0.32} />
        </mesh>
        <mesh position={[0, 2.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.45, 0.045, 10, 28]} />
          <meshStandardMaterial
            ref={haloMatRef}
            color="#fff3d6"
            emissive="#e6b89c"
            emissiveIntensity={1.15}
          />
        </mesh>

        {/* Velvet back wall with brass handrail & vanity mirror */}
        <mesh position={[0, 1.21, -0.76]}>
          <boxGeometry args={[1.6, 2.36, 0.08]} />
          <meshStandardMaterial map={textures?.wallMap} color="#341e42" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.94, -0.69]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 1.24, 10]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.82} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.54, -0.71]}>
          <circleGeometry args={[0.4, 28]} />
          <meshStandardMaterial
            color="#4a315c"
            emissive="#e6b89c"
            emissiveIntensity={0.22}
            metalness={0.86}
            roughness={0.12}
          />
        </mesh>
        <mesh position={[0, 1.54, -0.7]}>
          <torusGeometry args={[0.41, 0.028, 10, 28]} />
          <meshStandardMaterial color="#e6b89c" metalness={0.82} roughness={0.2} />
        </mesh>

        {/* Right glass panoramic wall */}
        <mesh position={[0.8, 1.21, 0]}>
          <boxGeometry args={[0.04, 2.34, 1.52]} />
          <meshStandardMaterial
            color="#f7d9c4"
            transparent
            opacity={0.26}
            roughness={0.12}
            metalness={0.18}
          />
        </mesh>

        {/* Two framed sliding champagne-glass doors facing the room (-X) */}
        <group position={[-0.82, 1.15, 0]}>
          <FramedDoorPanel meshRef={doorBackRef} positionZ={-0.345} zOffsetSign={-1} />
          <FramedDoorPanel meshRef={doorFrontRef} positionZ={0.345} zOffsetSign={1} />
        </group>

        {/* Cabin Top Digital Floor Indicator */}
        <SignBoard
          text={currentFloorLabel}
          position={[0, 2.26, 0.8]}
          width={1.48}
          height={0.24}
          bg="#20122c"
          color="#fae1cf"
          fontSize={40}
        />
      </group>
    </group>
  );
}

/**
 * Floating UI pill shown while riding the elevator between floors.
 */
export function ElevatorBadge({ visible, fromFloor, toFloor, label }) {
  if (!visible) return null;

  return (
    <div className="elevator-pill" aria-live="polite">
      <span className="elevator-pill-icon">
        <ArrowUp size={15} />
      </span>
      <span>
        Floor {fromFloor} → Floor {toFloor} · {label}
      </span>
      <Sparkles size={14} className="elevator-sparkle" />
    </div>
  );
}

export default Elevator3D;
