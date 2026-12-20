'use client';

import { Float } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

function InstancedStarField({ count = 210 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    // Pure deterministic pseudo-random generator (Mulberry32) so renders never jitter
    let seed = 0x5f3759df;
    const rand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    return Array.from({ length: count }, (_, idx) => {
      const radius = 3.0 + rand() * 7.2;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      return {
        x: radius * Math.sin(phi) * Math.cos(theta),
        y: radius * Math.cos(phi) * 0.62,
        z: radius * Math.sin(phi) * Math.sin(theta) - 2.0,
        scale: 0.016 + rand() * 0.04,
        speed: 0.22 + rand() * 0.5,
        phase: idx * 0.17,
      };
    });
  }, [count]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!p) continue;
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.phase) * 0.14,
        p.y + Math.cos(t * p.speed * 0.78 + p.phase) * 0.18,
        p.z,
      );
      dummy.rotation.set(t * 0.4 + p.phase, t * 0.3, 0);
      const pulse = p.scale * (0.72 + 0.4 * Math.sin(t * 1.65 + p.phase));
      dummy.scale.setScalar(pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const palette = [
      new THREE.Color('#06f7ff'),
      new THREE.Color('#a855f7'),
      new THREE.Color('#f43f97'),
      new THREE.Color('#3b82f6'),
    ];
    for (let i = 0; i < count; i++) {
      const col = palette[i % palette.length];
      if (col) mesh.setColorAt(i, col);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial toneMapped={false} transparent opacity={0.9} />
    </instancedMesh>
  );
}

function CyberCore() {
  const outerShellRef = useRef<THREE.Mesh>(null);
  const coreGroupRef = useRef<THREE.Group>(null);
  const heartRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (coreGroupRef.current) {
      coreGroupRef.current.rotation.y += dt * 0.28;
      coreGroupRef.current.rotation.x = Math.sin(t * 0.42) * 0.16;
    }
    if (outerShellRef.current) {
      outerShellRef.current.rotation.y -= dt * 0.14;
      outerShellRef.current.rotation.z += dt * 0.09;
    }
    if (heartRef.current) {
      const breathe = 0.52 + Math.sin(t * 2.2) * 0.05;
      heartRef.current.scale.setScalar(breathe);
      heartRef.current.rotation.y -= dt * 0.9;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.34;
      ring1Ref.current.rotation.x = Math.PI * 0.37 + Math.sin(t * 0.28) * 0.12;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.24;
      ring2Ref.current.rotation.y = Math.PI * 0.25 + Math.cos(t * 0.24) * 0.15;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x += dt * 0.16;
      ring3Ref.current.rotation.y -= dt * 0.2;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.18} floatIntensity={0.42}>
      <group position={[0, 0.18, 0]}>
        {/* Central multi-layered reactor core */}
        <group ref={coreGroupRef}>
          {/* Inner obsidian armored icosahedron */}
          <mesh>
            <icosahedronGeometry args={[1.08, 1]} />
            <meshPhysicalMaterial
              color="#0b122c"
              emissive="#4c1d95"
              emissiveIntensity={0.8}
              metalness={0.9}
              roughness={0.16}
              clearcoat={1}
              clearcoatRoughness={0.12}
              transparent
              opacity={0.94}
            />
          </mesh>

          {/* Pulsing plasma heart */}
          <mesh ref={heartRef} scale={0.52}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#f43f97"
              emissive="#f43f97"
              emissiveIntensity={2.1}
              roughness={0.12}
              metalness={0.25}
              toneMapped={false}
            />
          </mesh>

          {/* Precision cyan wireframe cage */}
          <mesh scale={1.16}>
            <icosahedronGeometry args={[1, 1]} />
            <meshBasicMaterial color="#06f7ff" wireframe transparent opacity={0.52} />
          </mesh>
        </group>

        {/* Outer counter-rotating holographic geodesic shell */}
        <mesh ref={outerShellRef} scale={1.56}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color="#a855f7" wireframe transparent opacity={0.22} />
        </mesh>

        {/* Ring 1 + orbiting cyan telemetry node */}
        <group ref={ring1Ref}>
          <mesh>
            <torusGeometry args={[2.02, 0.025, 14, 112]} />
            <meshStandardMaterial
              color="#06f7ff"
              emissive="#06f7ff"
              emissiveIntensity={1.85}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[2.02, 0, 0]}>
            <sphereGeometry args={[0.085, 14, 14]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
          <mesh position={[-2.02, 0, 0]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshBasicMaterial color="#06f7ff" toneMapped={false} />
          </mesh>
        </group>

        {/* Ring 2 + orbiting purple node */}
        <group ref={ring2Ref}>
          <mesh>
            <torusGeometry args={[2.38, 0.02, 14, 112]} />
            <meshStandardMaterial
              color="#a855f7"
              emissive="#a855f7"
              emissiveIntensity={1.55}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 2.38, 0]}>
            <octahedronGeometry args={[0.095, 0]} />
            <meshBasicMaterial color="#e9d5ff" toneMapped={false} />
          </mesh>
        </group>

        {/* Ring 3 + magenta satellite */}
        <group ref={ring3Ref}>
          <mesh>
            <torusGeometry args={[2.76, 0.015, 12, 112]} />
            <meshStandardMaterial
              color="#f43f97"
              emissive="#f43f97"
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, -2.76, 0]}>
            <octahedronGeometry args={[0.08, 0]} />
            <meshBasicMaterial color="#fbcfe8" toneMapped={false} />
          </mesh>
        </group>

        {/* Floating holographic crystalline shards */}
        {[
          { pos: [-2.55, 1.15, -0.5] as [number, number, number], color: '#06f7ff', scale: 0.28 },
          { pos: [2.62, -0.92, -0.2] as [number, number, number], color: '#a855f7', scale: 0.34 },
          { pos: [1.95, 1.52, -1.0] as [number, number, number], color: '#f43f97', scale: 0.22 },
          { pos: [-2.05, -1.35, -0.7] as [number, number, number], color: '#3b82f6', scale: 0.25 },
        ].map((shard, idx) => (
          <Float key={idx} speed={2.1 + idx * 0.28} rotationIntensity={1.15} floatIntensity={0.85}>
            <group position={shard.pos} scale={shard.scale}>
              <mesh>
                <octahedronGeometry args={[1, 0]} />
                <meshStandardMaterial
                  color={shard.color}
                  emissive={shard.color}
                  emissiveIntensity={1.0}
                  metalness={0.65}
                  roughness={0.14}
                  transparent
                  opacity={0.82}
                />
              </mesh>
              <mesh scale={1.18}>
                <octahedronGeometry args={[1, 0]} />
                <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.3} />
              </mesh>
            </group>
          </Float>
        ))}
      </group>
    </Float>
  );
}

function CameraParallaxRig() {
  const { camera, pointer, size } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const baseZ = aspect < 0.9 ? 8.2 : aspect < 1.25 ? 7.0 : 6.2;
    target.set(pointer.x * 0.9, pointer.y * 0.52 + 0.14, baseZ);
    camera.position.lerp(target, 0.045);
    camera.lookAt(0, 0.05, 0);
  });

  return null;
}

function CyberHorizonFloor() {
  return (
    <group position={[0, -2.55, 0]}>
      <gridHelper args={[28, 28, '#06f7ff', '#4c1d95']} />
      {/* Glowing floor portal ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[1.65, 1.78, 72]} />
        <meshBasicMaterial color="#06f7ff" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[2.35, 2.42, 72]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.38} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function HeroArenaCanvas({ compact = false }: { compact?: boolean }) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div
        aria-hidden="true"
        className="flex h-full w-full items-center justify-center rounded-2xl border border-accent-cyan/25 bg-[#060918]/70 font-mono text-xs text-cyan-200/80"
      >
        CODEARENA 3D PAUSED
      </div>
    );
  }

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.14, 6.2], fov: 44 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        const handleLost = (event: Event) => {
          event.preventDefault();
          setContextLost(true);
        };
        gl.domElement.addEventListener('webglcontextlost', handleLost, false);
      }}
      aria-hidden="true"
      className="h-full w-full"
    >
      <fog attach="fog" args={['#03040a', 7.2, 17.5]} />
      <ambientLight intensity={0.48} />
      <pointLight position={[5, 4.5, 5]} intensity={2.1} color="#06f7ff" />
      <pointLight position={[-5, -1.5, 3.5]} intensity={1.8} color="#a855f7" />
      <pointLight position={[0, -3.5, 4.5]} intensity={1.25} color="#f43f97" />

      <CyberCore />
      <InstancedStarField count={compact ? 110 : 200} />
      <CyberHorizonFloor />
      <CameraParallaxRig />
    </Canvas>
  );
}
