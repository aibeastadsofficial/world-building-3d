"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { createScreenTexture } from "@/components/three/proceduralScreens";

interface JourneySceneProps {
  activeScene: number;
  progress: number;
  reducedMotion?: boolean;
}

function JourneyWorld({ activeScene, progress, reducedMotion }: JourneySceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const camTarget = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  const textures = useMemo(
    () => ({
      web: createScreenTexture("agency-web"),
      ecom: createScreenTexture("ecommerce"),
      mkt: createScreenTexture("marketing"),
      seo: createScreenTexture("seo"),
      social: createScreenTexture("social"),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  useFrame((state, delta) => {
    // Smooth orbital camera travel across the 6 scenes
    const angle = progress * Math.PI * 1.4 - 0.5;
    const radius = 6.2 - Math.sin(progress * Math.PI) * 0.7;
    const targetX = Math.sin(angle) * (reducedMotion ? 0.5 : 1.45);
    const targetY = Math.cos(progress * Math.PI * 2) * 0.35 + 0.3;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.06);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.06);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, radius, 0.06);
    state.camera.lookAt(camTarget);

    if (rootRef.current && !reducedMotion) {
      rootRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[6, 8, 6]} intensity={1.7} color="#FFFFFF" />
      <pointLight position={[-5, 2, 4]} intensity={2.4} color="#2563FF" />
      <pointLight position={[5, -2, 4]} intensity={2.0} color="#7C3AED" />
      <pointLight position={[0, 4, -3]} intensity={1.6} color="#00D9FF" />

      <Sparkles count={90} scale={[12, 7, 8]} size={1.8} speed={reducedMotion ? 0 : 0.3} color="#00D9FF" />

      <group ref={rootRef}>
        {/* SCENE 0 — Website Designing & Development */}
        {activeScene === 0 && (
          <group>
            <Float speed={1.6} floatIntensity={0.3}>
              {/* Laptop centerpiece */}
              <group position={[0, 0.1, 0]}>
                <mesh position={[0, -0.56, 0.48]} rotation={[0.14, 0, 0]}>
                  <boxGeometry args={[2.3, 0.08, 1.35]} />
                  <meshStandardMaterial color="#C0C7D1" metalness={0.88} roughness={0.22} />
                </mesh>
                <mesh position={[0, 0.22, -0.22]} rotation={[-0.12, 0, 0]}>
                  <boxGeometry args={[2.3, 1.45, 0.06]} />
                  <meshStandardMaterial color="#080F20" metalness={0.8} roughness={0.24} />
                </mesh>
                <mesh position={[0, 0.22, -0.18]} rotation={[-0.12, 0, 0]}>
                  <planeGeometry args={[2.16, 1.32]} />
                  <meshBasicMaterial map={textures.web} />
                </mesh>
              </group>
            </Float>

            {/* Tablet & Smartphone emerging beside laptop */}
            <Float speed={2.1} floatIntensity={0.4}>
              <group position={[-2.1, -0.1, 0.55]} rotation={[0, 0.42, 0]}>
                <mesh>
                  <boxGeometry args={[1.05, 1.45, 0.06]} />
                  <meshStandardMaterial color="#C0C7D1" metalness={0.85} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0, 0.032]}>
                  <planeGeometry args={[0.96, 1.34]} />
                  <meshBasicMaterial map={textures.web} />
                </mesh>
              </group>
            </Float>
            <Float speed={2.4} floatIntensity={0.45}>
              <group position={[2.0, -0.2, 0.65]} rotation={[0, -0.42, 0]}>
                <mesh>
                  <boxGeometry args={[0.66, 1.3, 0.06]} />
                  <meshStandardMaterial color="#080F20" metalness={0.85} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0, 0.032]}>
                  <planeGeometry args={[0.58, 1.2]} />
                  <meshBasicMaterial map={textures.web} />
                </mesh>
              </group>
            </Float>

            {/* Floating Wireframe Assembly Planes */}
            <mesh position={[0, 1.5, -1.2]}>
              <planeGeometry args={[3.2, 1.4, 8, 4]} />
              <meshBasicMaterial color="#00D9FF" wireframe transparent opacity={0.32} />
            </mesh>
          </group>
        )}

        {/* SCENE 1 — E-commerce Development */}
        {activeScene === 1 && (
          <group>
            {/* Central Holographic Storefront */}
            <mesh position={[0, 0.25, -0.6]}>
              <planeGeometry args={[3.2, 2.0]} />
              <meshBasicMaterial map={textures.ecom} />
            </mesh>

            {/* Perfume Bottle (Glass + Gold/Silver Cap) */}
            <Float speed={1.9} floatIntensity={0.45}>
              <group position={[-2.05, -0.2, 0.8]}>
                <mesh>
                  <boxGeometry args={[0.68, 0.92, 0.42]} />
                  <meshPhysicalMaterial
                    color="#00D9FF"
                    transmission={0.72}
                    thickness={0.5}
                    roughness={0.08}
                    metalness={0.1}
                  />
                </mesh>
                <mesh position={[0, 0.62, 0]}>
                  <cylinderGeometry args={[0.18, 0.18, 0.28, 24]} />
                  <meshStandardMaterial color="#C0C7D1" metalness={0.95} roughness={0.15} />
                </mesh>
              </group>
            </Float>

            {/* Faceted Jewel */}
            <Float speed={2.2} floatIntensity={0.5}>
              <mesh position={[2.05, 0.25, 0.85]}>
                <octahedronGeometry args={[0.58, 0]} />
                <meshStandardMaterial
                  color="#7C3AED"
                  emissive="#2563FF"
                  emissiveIntensity={0.5}
                  metalness={0.9}
                  roughness={0.1}
                />
              </mesh>
            </Float>

            {/* Sleek Electronics / Watch Monolith */}
            <Float speed={1.7} floatIntensity={0.35}>
              <mesh position={[0, -1.05, 0.95]} rotation={[0.3, 0.2, 0]}>
                <torusGeometry args={[0.45, 0.12, 16, 48]} />
                <meshStandardMaterial color="#C0C7D1" metalness={0.92} roughness={0.16} />
              </mesh>
            </Float>
          </group>
        )}

        {/* SCENE 2 — Digital Marketing */}
        {activeScene === 2 && (
          <group>
            <mesh>
              <sphereGeometry args={[1.45, 36, 36]} />
              <meshStandardMaterial color="#080F20" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[1.48, 2]} />
              <meshBasicMaterial color="#00D9FF" wireframe transparent opacity={0.42} />
            </mesh>

            {/* Campaign Analytics Cards */}
            <Float speed={1.6} floatIntensity={0.4}>
              <mesh position={[-2.25, 0.45, 0.7]} rotation={[0, 0.4, 0]}>
                <planeGeometry args={[1.8, 1.12]} />
                <meshBasicMaterial map={textures.mkt} />
              </mesh>
            </Float>
            <Float speed={1.9} floatIntensity={0.4}>
              <mesh position={[2.25, -0.25, 0.7]} rotation={[0, -0.4, 0]}>
                <planeGeometry args={[1.8, 1.12]} />
                <meshBasicMaterial map={textures.mkt} />
              </mesh>
            </Float>

            {/* Audience Node Ring */}
            <mesh rotation={[Math.PI / 2.3, 0.2, 0]}>
              <torusGeometry args={[2.35, 0.018, 16, 96]} />
              <meshBasicMaterial color="#7C3AED" transparent opacity={0.7} />
            </mesh>
          </group>
        )}

        {/* SCENE 3 — Search Engine Optimization (SEO) */}
        {activeScene === 3 && (
          <group>
            {/* Floating Search Visibility Screen */}
            <mesh position={[0, 0.85, -0.5]}>
              <planeGeometry args={[3.1, 1.65]} />
              <meshBasicMaterial map={textures.seo} />
            </mesh>

            {/* Ascending Digital Staircase */}
            {Array.from({ length: 7 }).map((_, i) => {
              const h = 0.28 + i * 0.22;
              return (
                <mesh key={i} position={[-1.65 + i * 0.55, -1.2 + h / 2, 0.6]}>
                  <boxGeometry args={[0.42, h, 0.42]} />
                  <meshStandardMaterial
                    color={i > 4 ? "#00D9FF" : "#2563FF"}
                    emissive={i > 4 ? "#00D9FF" : "#2563FF"}
                    emissiveIntensity={0.35 + i * 0.08}
                    metalness={0.75}
                    roughness={0.22}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {/* SCENE 4 — Social Media & Creative Branding */}
        {activeScene === 4 && (
          <group>
            {[-1.9, -0.65, 0.65, 1.9].map((x, idx) => (
              <Float key={idx} speed={1.5 + idx * 0.2} floatIntensity={0.35}>
                <group position={[x, idx % 2 === 0 ? 0.2 : -0.2, Math.abs(x) * -0.15]} rotation={[0, -x * 0.14, 0]}>
                  <mesh>
                    <boxGeometry args={[0.92, 1.65, 0.06]} />
                    <meshStandardMaterial color="#080F20" metalness={0.85} roughness={0.2} />
                  </mesh>
                  <mesh position={[0, 0, 0.034]}>
                    <planeGeometry args={[0.84, 1.54]} />
                    <meshBasicMaterial map={textures.social} />
                  </mesh>
                </group>
              </Float>
            ))}
          </group>
        )}

        {/* SCENE 5 — Digital World Assembly */}
        {activeScene === 5 && (
          <group>
            {/* Central WORLD BUILDERS Core */}
            <mesh>
              <octahedronGeometry args={[1.05, 1]} />
              <meshStandardMaterial
                color="#00D9FF"
                emissive="#2563FF"
                emissiveIntensity={0.85}
                metalness={0.9}
                roughness={0.12}
              />
            </mesh>
            {[0, 1, 2, 3, 4].map((idx) => {
              const angle = (idx / 5) * Math.PI * 2;
              const px = Math.cos(angle) * 2.4;
              const pz = Math.sin(angle) * 2.4;
              const texList = [textures.web, textures.ecom, textures.mkt, textures.seo, textures.social];
              return (
                <group key={idx}>
                  <Line
                    points={[
                      [0, 0, 0],
                      [px, 0, pz],
                    ]}
                    color="#00D9FF"
                    lineWidth={1.5}
                    transparent
                    opacity={0.75}
                  />
                  <mesh position={[px, 0, pz]} rotation={[0, -angle + Math.PI / 2, 0]}>
                    <planeGeometry args={[1.15, 0.72]} />
                    <meshBasicMaterial map={texList[idx]} />
                  </mesh>
                </group>
              );
            })}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2.4, 0.02, 16, 120]} />
              <meshBasicMaterial color="#7C3AED" transparent opacity={0.65} />
            </mesh>
          </group>
        )}
      </group>
    </>
  );
}

export function JourneySceneCanvas({ activeScene, progress, reducedMotion = false }: JourneySceneProps) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.3, 6.2], fov: 44 }} className="h-full w-full">
      <JourneyWorld activeScene={activeScene} progress={progress} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
