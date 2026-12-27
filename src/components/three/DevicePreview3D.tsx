"use client";

import React, { useEffect, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Float, OrbitControls } from "@react-three/drei";
import { createScreenTexture } from "@/components/three/proceduralScreens";

interface DevicePreview3DProps {
  title: string;
  subtitle: string;
  accentColor?: string;
  deviceMode?: "laptop" | "tablet" | "mobile";
}

function DeviceMesh({ title, subtitle, accentColor, deviceMode = "laptop" }: DevicePreview3DProps) {
  const tex = useMemo(
    () =>
      createScreenTexture("portfolio", {
        title,
        subtitle,
        accent: accentColor,
      }),
    [title, subtitle, accentColor]
  );

  useEffect(() => {
    return () => tex.dispose();
  }, [tex]);

  return (
    <Float speed={1.2} rotationIntensity={0.18} floatIntensity={0.2}>
      {deviceMode === "laptop" && (
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, -0.62, 0.55]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[2.9, 0.09, 1.7]} />
            <meshStandardMaterial color="#C0C7D1" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.32, -0.25]} rotation={[-0.12, 0, 0]} castShadow>
            <boxGeometry args={[2.9, 1.85, 0.07]} />
            <meshStandardMaterial color="#080F20" metalness={0.82} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.32, -0.21]} rotation={[-0.12, 0, 0]}>
            <planeGeometry args={[2.72, 1.68]} />
            <meshBasicMaterial map={tex} />
          </mesh>
        </group>
      )}

      {deviceMode === "tablet" && (
        <group position={[0, 0.1, 0]}>
          <mesh castShadow>
            <boxGeometry args={[2.1, 2.7, 0.08]} />
            <meshStandardMaterial color="#C0C7D1" metalness={0.86} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.044]}>
            <planeGeometry args={[1.92, 2.5]} />
            <meshBasicMaterial map={tex} />
          </mesh>
        </group>
      )}

      {deviceMode === "mobile" && (
        <group position={[0, 0.1, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.15, 2.35, 0.09]} />
            <meshStandardMaterial color="#C0C7D1" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.048]}>
            <planeGeometry args={[1.04, 2.2]} />
            <meshBasicMaterial map={tex} />
          </mesh>
        </group>
      )}
    </Float>
  );
}

export function DevicePreview3D(props: DevicePreview3DProps) {
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [0, 0.5, 4.6], fov: 40 }} className="h-full w-full">
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} castShadow />
      <pointLight position={[-4, 2, 3]} intensity={1.8} color={props.accentColor || "#2563FF"} />
      <DeviceMesh {...props} />
      <ContactShadows position={[0, -1.35, 0]} opacity={0.45} scale={8} blur={2.4} />
      <OrbitControls enableZoom={false} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 1.7} />
    </Canvas>
  );
}
