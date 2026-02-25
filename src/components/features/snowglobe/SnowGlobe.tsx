'use client';

import React, { useRef, useMemo, useCallback, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float } from '@react-three/drei';
import * as THREE from 'three';

const SNOW_COUNT = 600;
const SNOW_FADE_TIME = 4.0;
const GLOBE_RADIUS = 2.8;
const BASE_HEIGHT = 0.6;
const COUPLE_Y = -GLOBE_RADIUS + BASE_HEIGHT + 0.1;

// --- Snow Particle System ---
function SnowParticles({ mousePos }: { mousePos: React.MutableRefObject<THREE.Vector3> }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const tempObj = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const data = [];
    for (let i = 0; i < SNOW_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const r = Math.random() * (GLOBE_RADIUS - 0.3);
      data.push({
        position: new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          Math.abs(r * Math.cos(phi)),
          r * Math.sin(phi) * Math.sin(theta)
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.002,
          -(Math.random() * 0.008 + 0.003),
          (Math.random() - 0.5) * 0.002
        ),
        life: Math.random() * SNOW_FADE_TIME,
        maxLife: SNOW_FADE_TIME,
        size: Math.random() * 0.03 + 0.015,
        nearCouple: false,
      });
    }
    return data;
  }, []);

  const coupleCenter = useMemo(() => new THREE.Vector3(0, COUPLE_Y + 0.6, 0), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const dt = Math.min(state.clock.getDelta(), 0.05) || 0.016;

    for (let i = 0; i < SNOW_COUNT; i++) {
      const p = particles[i];

      p.position.x += p.velocity.x + (mousePos.current.x - p.position.x) * 0.001;
      p.position.y += p.velocity.y;
      p.position.z += p.velocity.z + (mousePos.current.z - p.position.z) * 0.001;

      p.velocity.x += (Math.random() - 0.5) * 0.0004;
      p.velocity.z += (Math.random() - 0.5) * 0.0004;

      const dist = p.position.distanceTo(coupleCenter);
      p.nearCouple = dist < 1.0;

      if (p.nearCouple) {
        p.life -= dt * 1.5;
      } else {
        p.life -= dt * 0.3;
      }

      const distFromCenter = p.position.length();
      if (distFromCenter > GLOBE_RADIUS - 0.2) {
        p.position.normalize().multiplyScalar(GLOBE_RADIUS - 0.3);
        p.velocity.y = -Math.abs(p.velocity.y);
      }

      if (p.position.y < -GLOBE_RADIUS + BASE_HEIGHT + 0.05) {
        p.life -= dt * 2;
      }

      if (p.life <= 0) {
        const angle = Math.random() * Math.PI * 2;
        const spread = Math.random() * (GLOBE_RADIUS - 0.5);
        p.position.set(
          spread * Math.cos(angle) + mousePos.current.x * 0.3,
          GLOBE_RADIUS * 0.5 + Math.random() * GLOBE_RADIUS * 0.4,
          spread * Math.sin(angle) + mousePos.current.z * 0.3
        );
        p.velocity.set(
          (Math.random() - 0.5) * 0.002,
          -(Math.random() * 0.008 + 0.003),
          (Math.random() - 0.5) * 0.002
        );
        p.life = p.maxLife;
      }

      const opacity = Math.max(0, Math.min(1, p.life / p.maxLife));
      const scale = p.size * opacity;

      tempObj.position.copy(p.position);
      tempObj.scale.setScalar(scale);
      tempObj.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObj.matrix);

      const color = new THREE.Color().setHSL(0, 0, 0.85 + opacity * 0.15);
      meshRef.current.setColorAt(i, color);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, SNOW_COUNT]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial transparent opacity={0.9} />
    </instancedMesh>
  );
}

// --- Stylized Couple (man + woman holding hands) ---
function Couple() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={[0, COUPLE_Y, 0]}>
      {/* Woman (left) */}
      <group position={[-0.35, 0, 0]}>
        {/* Body / dress */}
        <mesh position={[0, 0.3, 0]}>
          <coneGeometry args={[0.3, 0.8, 8]} />
          <meshStandardMaterial color="#e74c7a" roughness={0.5} metalness={0.1} />
        </mesh>
        {/* Torso */}
        <mesh position={[0, 0.8, 0]}>
          <capsuleGeometry args={[0.15, 0.2, 4, 8]} />
          <meshStandardMaterial color="#e74c7a" roughness={0.5} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 1.15, 0]}>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial color="#fdbba0" roughness={0.6} />
        </mesh>
        {/* Hair */}
        <mesh position={[0, 1.28, -0.02]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshStandardMaterial color="#4a2810" roughness={0.8} />
        </mesh>
        {/* Right arm (reaching toward partner) */}
        <mesh position={[0.2, 0.7, 0]} rotation={[0, 0, -0.5]}>
          <capsuleGeometry args={[0.06, 0.3, 4, 8]} />
          <meshStandardMaterial color="#e74c7a" roughness={0.5} />
        </mesh>
      </group>

      {/* Man (right) */}
      <group position={[0.35, 0, 0]}>
        {/* Legs */}
        <mesh position={[-0.08, 0.25, 0]}>
          <capsuleGeometry args={[0.08, 0.35, 4, 8]} />
          <meshStandardMaterial color="#2c3e70" roughness={0.5} />
        </mesh>
        <mesh position={[0.08, 0.25, 0]}>
          <capsuleGeometry args={[0.08, 0.35, 4, 8]} />
          <meshStandardMaterial color="#2c3e70" roughness={0.5} />
        </mesh>
        {/* Torso */}
        <mesh position={[0, 0.75, 0]}>
          <capsuleGeometry args={[0.18, 0.3, 4, 8]} />
          <meshStandardMaterial color="#3b82f6" roughness={0.5} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 1.2, 0]}>
          <sphereGeometry args={[0.17, 16, 16]} />
          <meshStandardMaterial color="#f0c090" roughness={0.6} />
        </mesh>
        {/* Hair */}
        <mesh position={[0, 1.32, 0]}>
          <sphereGeometry args={[0.15, 16, 8]} />
          <meshStandardMaterial color="#2a1a0a" roughness={0.8} />
        </mesh>
        {/* Left arm (reaching toward partner) */}
        <mesh position={[-0.22, 0.7, 0]} rotation={[0, 0, 0.5]}>
          <capsuleGeometry args={[0.06, 0.3, 4, 8]} />
          <meshStandardMaterial color="#3b82f6" roughness={0.5} />
        </mesh>
      </group>

      {/* Joined hands (center) */}
      <mesh position={[0, 0.6, 0.05]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#f0c090" roughness={0.5} />
      </mesh>

      {/* Ground snow inside globe */}
      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[GLOBE_RADIUS * 0.85, 32]} />
        <meshStandardMaterial color="#e8edf5" roughness={0.9} />
      </mesh>
    </group>
  );
}

// --- Glass Globe ---
function GlassSphere() {
  const meshRef = useRef<THREE.Mesh>(null);

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
      <meshPhysicalMaterial
        transparent
        transmission={0.92}
        roughness={0.05}
        metalness={0.0}
        ior={1.5}
        thickness={0.3}
        envMapIntensity={1.0}
        clearcoat={1}
        clearcoatRoughness={0.05}
        opacity={0.15}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

// --- Wooden Base ---
function Base() {
  return (
    <group position={[0, -GLOBE_RADIUS - BASE_HEIGHT / 2 + 0.1, 0]}>
      <mesh>
        <cylinderGeometry args={[GLOBE_RADIUS * 0.85, GLOBE_RADIUS * 0.95, BASE_HEIGHT, 32]} />
        <meshStandardMaterial color="#5c3a1e" roughness={0.8} metalness={0.1} />
      </mesh>
      <mesh position={[0, BASE_HEIGHT / 2 + 0.05, 0]}>
        <torusGeometry args={[GLOBE_RADIUS * 0.85, 0.06, 8, 32]} />
        <meshStandardMaterial color="#c9a04e" roughness={0.3} metalness={0.7} />
      </mesh>
    </group>
  );
}

// --- Festive decorations: tiny trees ---
function FestiveDecor() {
  const positions = useMemo(() => [
    [-1.5, COUPLE_Y - 0.05, -0.5],
    [1.3, COUPLE_Y - 0.05, -0.8],
    [-0.8, COUPLE_Y - 0.05, 1.0],
    [1.0, COUPLE_Y - 0.05, 0.9],
  ] as [number, number, number][], []);

  return (
    <>
      {positions.map((pos, i) => (
        <group key={i} position={pos}>
          {/* Trunk */}
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.3, 6]} />
            <meshStandardMaterial color="#5c3a1e" roughness={0.8} />
          </mesh>
          {/* Foliage layers */}
          <mesh position={[0, 0.5, 0]}>
            <coneGeometry args={[0.25, 0.5, 8]} />
            <meshStandardMaterial color="#1a6b3a" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <coneGeometry args={[0.18, 0.4, 8]} />
            <meshStandardMaterial color="#1f8045" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.0, 0]}>
            <coneGeometry args={[0.12, 0.3, 8]} />
            <meshStandardMaterial color="#25964f" roughness={0.7} />
          </mesh>
          {/* Star on top */}
          <mesh position={[0, 1.2, 0]}>
            <octahedronGeometry args={[0.05]} />
            <meshStandardMaterial color="#ffd700" emissive="#ffd700" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}
    </>
  );
}

// --- Mouse tracker ---
function MouseTracker({ mousePos }: { mousePos: React.MutableRefObject<THREE.Vector3> }) {
  const { camera, size } = useThree();
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const intersection = useMemo(() => new THREE.Vector3(), []);

  const onPointerMove = useCallback((event: PointerEvent) => {
    const x = (event.clientX / size.width) * 2 - 1;
    const y = -(event.clientY / size.height) * 2 + 1;
    raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
    raycaster.ray.intersectPlane(plane, intersection);
    const clamped = intersection.clone();
    clamped.clampLength(0, GLOBE_RADIUS * 0.6);
    mousePos.current.copy(clamped);
  }, [camera, size, plane, raycaster, intersection, mousePos]);

  useEffect(() => {
    window.addEventListener('pointermove', onPointerMove);
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [onPointerMove]);

  return null;
}

// --- Scene ---
function Scene() {
  const mousePos = useRef(new THREE.Vector3(0, 0, 0));

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} color="#fff5e6" />
      <pointLight position={[-3, 3, 2]} intensity={0.6} color="#8B6DFF" />
      <pointLight position={[3, -1, -2]} intensity={0.4} color="#FF8A65" />
      <pointLight position={[0, 2, 0]} intensity={0.3} color="#4CD3A1" />

      <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.3}>
        <group>
          <SnowParticles mousePos={mousePos} />
          <Couple />
          <FestiveDecor />
          <GlassSphere />
          <Base />
        </group>
      </Float>

      <MouseTracker mousePos={mousePos} />
      <Environment preset="city" />
    </>
  );
}

// --- Main export ---
const SnowGlobe: React.FC = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-white/20 border-t-[#8B6DFF] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full h-full pointer-events-auto" style={{ touchAction: 'none' }}>
      <Canvas
        camera={{ position: [0, 1, 8], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <Scene />
      </Canvas>
    </div>
  );
};

export default SnowGlobe;
