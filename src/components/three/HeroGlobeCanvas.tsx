"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { createScreenTexture } from "@/components/three/proceduralScreens";

function AtmosphereGlobe() {
  const globeRef = useRef<THREE.Group>(null);

  const atmosphereShader = useMemo(
    () => ({
      uniforms: {
        uColor: { value: new THREE.Color("#00D9FF") },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(uColor, 1.0) * intensity * 0.9;
        }
      `,
    }),
    []
  );

  // Dynamic curved network arcs around the globe
  const arcs = useMemo(() => {
    const pairs: [number, number, number][][] = [];
    const pts = [
      new THREE.Vector3(1.85, 0.8, 0.5),
      new THREE.Vector3(-1.4, 1.3, 0.8),
      new THREE.Vector3(-1.6, -0.9, 1.1),
      new THREE.Vector3(1.2, -1.4, 1.0),
      new THREE.Vector3(0.2, 1.9, -0.7),
      new THREE.Vector3(-0.6, -1.6, -1.1),
    ];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i].clone().normalize().multiplyScalar(2.05);
      const b = pts[(i + 2) % pts.length].clone().normalize().multiplyScalar(2.05);
      const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(2.85);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      pairs.push(curve.getPoints(28).map((v) => [v.x, v.y, v.z]));
    }
    return pairs;
  }, []);

  useFrame((_, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.14;
    }
  });

  return (
    <group ref={globeRef}>
      {/* Core dark obsidian sphere */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[2.0, 48, 48]} />
        <meshStandardMaterial color="#080F20" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Geodesic wireframe network */}
      <mesh>
        <icosahedronGeometry args={[2.03, 3]} />
        <meshBasicMaterial color="#2563FF" wireframe transparent opacity={0.34} />
      </mesh>

      {/* Atmosphere fresnel glow */}
      <mesh scale={1.14}>
        <sphereGeometry args={[2.0, 40, 40]} />
        <shaderMaterial
          args={[atmosphereShader]}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          transparent
        />
      </mesh>

      {/* Network Arcs */}
      {arcs.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color={i % 2 === 0 ? "#00D9FF" : "#7C3AED"}
          lineWidth={1.6}
          transparent
          opacity={0.78}
        />
      ))}

      {/* Orbital Rings */}
      <mesh rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[2.75, 0.014, 16, 128]} />
        <meshBasicMaterial color="#00D9FF" transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 3.2, -0.4, 0.3]}>
        <torusGeometry args={[3.2, 0.012, 16, 128]} />
        <meshBasicMaterial color="#7C3AED" transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

function FloatingDevices() {
  const webTex = useMemo(() => createScreenTexture("agency-web"), []);
  const mktTex = useMemo(() => createScreenTexture("marketing"), []);
  const ecomTex = useMemo(() => createScreenTexture("ecommerce"), []);

  useEffect(() => {
    return () => {
      webTex.dispose();
      mktTex.dispose();
      ecomTex.dispose();
    };
  }, [webTex, mktTex, ecomTex]);

  return (
    <>
      {/* Floating Laptop (right-front) */}
      <Float speed={1.6} rotationIntensity={0.28} floatIntensity={0.45}>
        <group position={[3.05, 0.55, 0.9]} rotation={[0.14, -0.58, 0.04]}>
          {/* Base */}
          <mesh position={[0, -0.45, 0.36]} rotation={[0.15, 0, 0]} castShadow>
            <boxGeometry args={[1.65, 0.06, 1.05]} />
            <meshStandardMaterial color="#C0C7D1" metalness={0.85} roughness={0.24} />
          </mesh>
          {/* Screen housing */}
          <mesh position={[0, 0.14, -0.14]} rotation={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[1.65, 1.05, 0.05]} />
            <meshStandardMaterial color="#080F20" metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Screen display */}
          <mesh position={[0, 0.14, -0.11]} rotation={[-0.14, 0, 0]}>
            <planeGeometry args={[1.54, 0.94]} />
            <meshBasicMaterial map={webTex} />
          </mesh>
        </group>
      </Float>

      {/* Floating Smartphone (left-front) */}
      <Float speed={2.1} rotationIntensity={0.35} floatIntensity={0.55}>
        <group position={[-2.9, -0.35, 1.25]} rotation={[-0.1, 0.55, -0.06]}>
          <mesh castShadow>
            <boxGeometry args={[0.72, 1.44, 0.06]} />
            <meshStandardMaterial color="#C0C7D1" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[0.64, 1.34]} />
            <meshBasicMaterial map={ecomTex} />
          </mesh>
        </group>
      </Float>

      {/* Floating Holographic Analytics Panel (top-left) */}
      <Float speed={1.4} rotationIntensity={0.22} floatIntensity={0.4}>
        <group position={[-2.65, 1.55, -0.45]} rotation={[0.12, 0.42, 0]}>
          <mesh>
            <planeGeometry args={[1.7, 1.05]} />
            <meshBasicMaterial map={mktTex} transparent opacity={0.92} />
          </mesh>
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[1.76, 1.11]} />
            <meshBasicMaterial color="#00D9FF" wireframe transparent opacity={0.35} />
          </mesh>
        </group>
      </Float>
    </>
  );
}

function HeroCameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const target = useRef(new THREE.Vector2(0, 0));

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      target.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state) => {
    if (reducedMotion) return;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, target.current.x * 0.95, 0.04);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, -target.current.y * 0.55 + 0.25, 0.04);
    state.camera.lookAt(0, 0, 0);
  });

  return null;
}

export function HeroGlobeCanvas({ reducedMotion = false }: { reducedMotion?: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.25, 7.2], fov: 42 }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.42} />
      <directionalLight position={[6, 8, 6]} intensity={1.8} color="#FFFFFF" castShadow />
      <pointLight position={[-6, 3, 4]} intensity={2.4} color="#2563FF" />
      <pointLight position={[5, -3, 3]} intensity={1.9} color="#7C3AED" />
      <pointLight position={[0, 4, -4]} intensity={1.6} color="#00D9FF" />

      <Sparkles count={140} scale={[14, 9, 10]} size={2} speed={reducedMotion ? 0 : 0.35} color="#00D9FF" />
      <AtmosphereGlobe />
      <FloatingDevices />
      <HeroCameraRig reducedMotion={reducedMotion} />
    </Canvas>
  );
}
