'use client';

import { Float, Html } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { formatNumber } from '@/lib/utils';
import type { RankedPlayer } from '@/types/platform';

function PedestalMesh({
  position,
  height,
  color,
  player,
  crown,
}: {
  position: [number, number, number];
  height: number;
  color: string;
  player: RankedPlayer;
  crown?: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 0.72;
    }
    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.065 + Math.sin(clock.getElapsedTime() * 1.8 + position[0]) * 0.025;
    }
  });

  return (
    <group position={position}>
      {/* Subtle vertical holographic light column */}
      <mesh ref={beamRef} position={[0, height / 2 + 1.5, -0.35]}>
        <cylinderGeometry args={[0.92, 1.08, height + 3.0, 24, 1, true]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.075}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Main machined obsidian pedestal */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[1.65, height, 1.4]} />
        <meshPhysicalMaterial
          color="#0a1026"
          emissive={color}
          emissiveIntensity={0.22}
          metalness={0.82}
          roughness={0.22}
          clearcoat={0.7}
        />
      </mesh>

      {/* Vertical neon edge accents on front face */}
      <mesh position={[-0.76, height / 2, 0.705]}>
        <boxGeometry args={[0.04, height - 0.14, 0.02]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <mesh position={[0.76, height / 2, 0.705]}>
        <boxGeometry args={[0.04, height - 0.14, 0.02]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>

      {/* Glowing top rim cap */}
      <mesh position={[0, height + 0.045, 0]}>
        <boxGeometry args={[1.74, 0.09, 1.48]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.65}
          toneMapped={false}
        />
      </mesh>

      {/* Ground glow ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[1.02, 1.12, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>

      {/* Floating trophy octahedron + spinning halo */}
      <Float speed={2.2} rotationIntensity={0.38} floatIntensity={0.36}>
        <group position={[0, height + 0.88, 0]}>
          <mesh>
            <octahedronGeometry args={[crown ? 0.44 : 0.32, 0]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={1.35}
              metalness={0.65}
              roughness={0.18}
              toneMapped={false}
            />
          </mesh>
          <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[crown ? 0.68 : 0.52, 0.026, 12, 56]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={1.7}
              toneMapped={false}
            />
          </mesh>
        </group>
      </Float>

      {/* Crisp floating player rank card */}
      <Html
        position={[0, height + 1.92, 0]}
        center
        distanceFactor={8}
        style={{ pointerEvents: 'none' }}
      >
        <div className="min-w-[146px] rounded-xl border border-white/15 bg-[#060a18]/90 px-3 py-2 text-center shadow-glass backdrop-blur-md">
          <div
            className="font-mono text-[10px] font-bold uppercase tracking-widest"
            style={{ color }}
          >
            #{player.rank} {crown ? 'CHAMPION' : 'PODIUM'}
          </div>
          <div className="mt-0.5 whitespace-nowrap font-mono text-xs font-bold text-white">
            {player.handle}
          </div>
          <div className="font-mono text-[11px] text-slate-300">
            {formatNumber(player.xp)} XP
          </div>
        </div>
      </Html>
    </group>
  );
}

function PodiumCameraRig() {
  const { camera, pointer, size } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const baseZ = aspect < 1.0 ? 9.8 : aspect < 1.35 ? 8.2 : 7.35;
    target.set(pointer.x * 0.75, 2.32 + pointer.y * 0.32, baseZ);
    camera.position.lerp(target, 0.045);
    camera.lookAt(0, 0.3, 0);
  });

  return null;
}

export function PodiumScene({ topThree }: { topThree: RankedPlayer[] }) {
  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  if (!first || !second || !third) return null;

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.32, 7.35], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      aria-label="Interactive 3D esports leaderboard podium"
    >
      <fog attach="fog" args={['#040611', 8.5, 18]} />
      <ambientLight intensity={0.58} />
      <pointLight position={[0, 6.5, 5]} intensity={2.0} color="#06f7ff" />
      <pointLight position={[-5, 3, 2.5]} intensity={1.35} color="#a855f7" />
      <pointLight position={[5, 3, 2.5]} intensity={1.35} color="#f43f97" />

      <group position={[0, -1.25, 0]}>
        <PedestalMesh position={[-2.2, 0, 0]} height={1.45} color="#06f7ff" player={second} />
        <PedestalMesh
          position={[0, 0, 0.25]}
          height={2.15}
          color="#f59e0b"
          player={first}
          crown
        />
        <PedestalMesh position={[2.2, 0, 0]} height={1.1} color="#f43f97" player={third} />
        <gridHelper args={[16, 16, '#06f7ff', '#3b0764']} position={[0, 0, 0]} />
      </group>

      <PodiumCameraRig />
    </Canvas>
  );
}
