"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { getWalnutWoodTextures } from "./proceduralTextures";

export function ShowroomEnvironment() {
  const tableTextures = useMemo(() => getWalnutWoodTextures("#795238"), []);
  const curtainLeftRef = useRef<THREE.Mesh>(null);
  const curtainRightRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (curtainLeftRef.current) {
      curtainLeftRef.current.rotation.z = Math.sin(t * 0.45) * 0.014;
    }
    if (curtainRightRef.current) {
      curtainRightRef.current.rotation.z = -Math.sin(t * 0.45 + 1.1) * 0.014;
    }
  });

  return (
    <group>
      {/* HDRI Studio & Natural Window Reflection Rig */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          {/* Natural sunlit window reflection panel */}
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#FFF6E8"
            scale={[10, 6, 1]}
            position={[-6, 4, -4]}
            target={[0, 0, 0]}
          />
          {/* Warm architectural bounce */}
          <Lightformer
            form="circle"
            intensity={1.3}
            color="#E8DFD1"
            scale={8}
            position={[6, 5, 4]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.9}
            color="#C9B8A1"
            scale={[12, 4, 1]}
            position={[0, -3, 0]}
          />
        </group>
      </Environment>

      {/* Warm Natural Sunlight from Left Window */}
      <ambientLight intensity={0.48} color="#F7F1E7" />
      <hemisphereLight args={["#FFF8EE", "#8C6F58", 0.55]} />
      <directionalLight
        position={[-5.5, 6.8, 3.6]}
        intensity={2.35}
        color="#FFF3DF"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[4.5, 3.2, -3.5]} intensity={0.65} color="#E8DFD1" />

      {/* Realistic Walnut Wooden Table */}
      <mesh position={[0, -0.09, 0]} receiveShadow>
        <boxGeometry args={[10.5, 0.18, 6.4]} />
        <meshStandardMaterial
          map={tableTextures.map}
          bumpMap={tableTextures.bumpMap}
          bumpScale={0.018}
          roughness={0.44}
          metalness={0.04}
        />
      </mesh>
      {/* Table chamfered front trim */}
      <mesh position={[0, -0.19, 3.15]} receiveShadow>
        <boxGeometry args={[10.5, 0.08, 0.12]} />
        <meshStandardMaterial color="#5A3B26" roughness={0.5} />
      </mesh>

      {/* Soft Contact Shadows on Table */}
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.42}
        scale={7.5}
        blur={2.1}
        far={2.4}
        color="#30241C"
      />

      {/* Blurred Luxury Interior Background: Sunlit Wall, Window Frame & Soft Curtains */}
      <group position={[0, 1.8, -5.2]}>
        {/* Warm limestone architectural backdrop wall */}
        <mesh receiveShadow>
          <planeGeometry args={[26, 12]} />
          <meshStandardMaterial color="#E8DFD1" roughness={0.95} />
        </mesh>

        {/* Sunlit window opening glow on left */}
        <mesh position={[-4.5, 0.8, 0.05]}>
          <planeGeometry args={[4.4, 7.2]} />
          <meshBasicMaterial color="#FFF9EE" />
        </mesh>

        {/* Soft sheer linen curtains flanking window */}
        <mesh ref={curtainLeftRef} position={[-6.4, 0.8, 0.25]}>
          <planeGeometry args={[1.6, 7.4, 8, 1]} />
          <meshStandardMaterial
            color="#F7F1E7"
            roughness={0.92}
            transparent
            opacity={0.9}
          />
        </mesh>
        <mesh ref={curtainRightRef} position={[-2.5, 0.8, 0.25]}>
          <planeGeometry args={[1.8, 7.4, 8, 1]} />
          <meshStandardMaterial
            color="#F7F1E7"
            roughness={0.92}
            transparent
            opacity={0.86}
          />
        </mesh>

        {/* Subtle out-of-focus background architectural credenza & botanical silhouette */}
        <mesh position={[3.8, -1.6, 0.4]}>
          <boxGeometry args={[3.4, 1.1, 0.6]} />
          <meshStandardMaterial color="#795238" roughness={0.7} />
        </mesh>
        <mesh position={[5.2, -0.4, 0.4]}>
          <dodecahedronGeometry args={[0.75, 1]} />
          <meshStandardMaterial color="#62634B" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}
