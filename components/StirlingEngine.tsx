
import React, { useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Cylinder, Box, Sphere, Torus, OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { EngineState } from '../types';

interface StirlingEngineProps {
  state: EngineState;
  setState: React.Dispatch<React.SetStateAction<EngineState>>;
}

const StirlingEngine: React.FC<StirlingEngineProps> = ({ state, setState }) => {
  const mainDriveRef = useRef<THREE.Group>(null);
  const displacerRef = useRef<THREE.Group>(null);
  const powerPistonRef = useRef<THREE.Group>(null);
  const flameLightRef = useRef<THREE.PointLight>(null);
  const generatorPulleyRef = useRef<THREE.Group>(null);
  const bulbLightRef = useRef<THREE.PointLight>(null);
  const bulbMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const hotEndGlowRef = useRef<THREE.Mesh>(null);
  
  // Accumulators for smooth rotation
  const rotationRef = useRef(0);
  
  // Linkage Refs
  const yellowLinkageRef = useRef<THREE.Group>(null);
  const greenLinkageRef = useRef<THREE.Group>(null);
  
  // Crank assembly refs
  const powerCrankPinRef = useRef<THREE.Mesh>(null);
  const displacerCrankPinRef = useRef<THREE.Mesh>(null);

  // Crosshead refs
  const powerCrossheadRef = useRef<THREE.Group>(null);
  const displacerCrossheadRef = useRef<THREE.Group>(null);

  // Flame mesh refs
  const flameInnerRef = useRef<THREE.Mesh>(null);
  const flameOuterRef = useRef<THREE.Mesh>(null);

  const stroke = 1.0;
  const phaseShift = Math.PI / 2;
  const crankCenter = new THREE.Vector3(6, 0, 0);

  // Z-Axis Alignment Constants
  const Z_DISPLACER_LINK = 0;
  const Z_POWER_LINK_A = 0.85;
  const Z_POWER_LINK_B = -0.85;

  const isDark = state.theme === 'dark';

  // Materials Library
  const castIronMaterial = <meshStandardMaterial color={isDark ? "#1a1a1a" : "#2d3748"} metalness={0.8} roughness={0.6} />;
  const brushedSteelMaterial = <meshStandardMaterial color="#888888" metalness={1} roughness={0.3} />;
  const polishedBrassMaterial = <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.1} emissive="#442200" emissiveIntensity={0.1} />;
  const copperMaterial = <meshStandardMaterial color="#b87333" metalness={1} roughness={0.2} />;
  const glassMaterial = <meshPhysicalMaterial transparent opacity={0.4} color="#e0f2fe" roughness={0.05} metalness={0.1} transmission={0.9} thickness={0.5} />;

  // Interaction handlers
  const handlePointerOver = (e: ThreeEvent<PointerEvent>, name: string) => {
    e.stopPropagation();
    setState(prev => ({ ...prev, hoveredPart: name }));
  };

  const handlePointerOut = () => {
    setState(prev => ({ ...prev, hoveredPart: null }));
  };

  useFrame((stateCtx, delta) => {
    if (!state.isRunning) {
      if (flameLightRef.current) flameLightRef.current.intensity = 0;
      if (bulbLightRef.current) bulbLightRef.current.intensity = 0;
      if (hotEndGlowRef.current) hotEndGlowRef.current.visible = false;
      return;
    }

    rotationRef.current += delta * state.speed * 2.5;
    const time = rotationRef.current;
    
    // Drive Assembly Rotation
    if (mainDriveRef.current) {
      mainDriveRef.current.rotation.z = -time;
    }
    
    // Generator pulley rotation
    if (generatorPulleyRef.current) {
      generatorPulleyRef.current.rotation.y = time * 2.5; 
    }

    // Piston Dynamics
    const displacerX = Math.sin(time) * stroke;
    const powerX = Math.sin(time - phaseShift) * stroke;

    const crossheadPowerX = powerX + 2.5; 
    const crossheadDisplacerX = displacerX + 2.5;

    if (displacerRef.current) displacerRef.current.position.x = displacerX - 3.5;
    if (powerPistonRef.current) powerPistonRef.current.position.x = powerX - 0.5;
    
    if (powerCrossheadRef.current) powerCrossheadRef.current.position.x = crossheadPowerX;
    if (displacerCrossheadRef.current) displacerCrossheadRef.current.position.x = crossheadDisplacerX;

    // Crank Pin Target Positions for Linkages
    const pPinX = crankCenter.x + Math.cos(-time + phaseShift) * stroke;
    const pPinY = crankCenter.y + Math.sin(-time + phaseShift) * stroke;
    const dPinX = crankCenter.x + Math.cos(-time) * stroke;
    const dPinY = crankCenter.y + Math.sin(-time) * stroke;

    // Linkage logic
    if (yellowLinkageRef.current) {
        const dx = pPinX - crossheadPowerX;
        const dy = pPinY - 0;
        yellowLinkageRef.current.position.set(crossheadPowerX, 0, 0);
        yellowLinkageRef.current.rotation.z = Math.atan2(dy, dx);
        yellowLinkageRef.current.scale.x = Math.sqrt(dx * dx + dy * dy) / 4; 
    }

    if (greenLinkageRef.current) {
        const dx = dPinX - crossheadDisplacerX;
        const dy = dPinY - 0;
        greenLinkageRef.current.position.set(crossheadDisplacerX, 0, 0);
        greenLinkageRef.current.rotation.z = Math.atan2(dy, dx);
        greenLinkageRef.current.scale.x = Math.sqrt(dx * dx + dy * dy) / 4;
    }

    // Feedback
    const threshold = 0.4;
    const powerOutput = Math.max(0, (state.speed - threshold) / (5.0 - threshold));
    
    if (flameLightRef.current) flameLightRef.current.intensity = 1.8 + Math.sin(time * 22) * 0.6;
    if (hotEndGlowRef.current) {
      hotEndGlowRef.current.visible = true;
      (hotEndGlowRef.current.material as THREE.MeshBasicMaterial).opacity = 0.2 + Math.sin(time * 5) * 0.1;
    }
    
    if (bulbLightRef.current) {
      bulbLightRef.current.intensity = powerOutput * 12.0;
    }
    
    if (bulbMaterialRef.current) {
      bulbMaterialRef.current.emissiveIntensity = powerOutput * 8.0;
    }

    if (flameInnerRef.current && flameOuterRef.current) {
      const flicker = 1 + Math.sin(time * 25) * 0.12;
      flameInnerRef.current.scale.set(flicker, flicker, flicker);
    }
  });

  const beltAngle = Math.atan2(-1.8, 4.5);
  const beltDist = 5.2;

  return (
    <group position={[0, 0.8, 0]}>
      <ambientLight intensity={isDark ? 0.6 : 1.2} />
      <directionalLight position={[10, 20, 10]} intensity={isDark ? 1.8 : 1.2} castShadow shadow-mapSize={[2048, 2048]} />
      <pointLight position={[-15, 10, -10]} intensity={isDark ? 0.8 : 0.4} color="#ffffff" />
      
      <ContactShadows position={[0, -3.2, 0]} opacity={isDark ? 0.3 : 0.1} scale={40} blur={2.2} far={5} />
      <OrbitControls makeDefault minDistance={6} maxDistance={30} enableDamping dampingFactor={0.05} />
      
      {/* Heavy Industrial Chassis */}
      <group position={[0, -3.3, 0]} onPointerOver={(e) => handlePointerOver(e, 'Heavy Industrial Base')} onPointerOut={handlePointerOut}>
        <Box args={[0,0,0]} position={[0, 0, 0]}>
          <meshStandardMaterial color={isDark ? "#e2e8f0" : "#ffffff"} roughness={0.4} metalness={0.7} />
        </Box>
        {/* Decorative Rivets */}
        {[[-11.5, 5.5], [11.5, 5.5], [-11.5, -5.5], [11.5, -5.5], [0, 5.5], [0, -5.5]].map(([rx, rz], i) => (
          <Sphere key={i} args={[0.15, 16, 16]} position={[rx, 0.4, rz]}>
            <meshStandardMaterial color={isDark ? "#cbd5e1" : "#94a3b8"} metalness={1} />
          </Sphere>
        ))}
      </group>

      {/* Structural Support Rails */}
      <group position={[0, -2.85, 0]}>
         <Box args={[21, 0.3, 0.8]} position={[1, 0, -1.5]}>{castIronMaterial}</Box>
         <Box args={[21, 0.3, 0.8]} position={[1, 0, 1.5]}>{castIronMaterial}</Box>
         <Box args={[0.8, 0.3, 4]} position={[-8, 0, 0]}>{castIronMaterial}</Box>
         <Box args={[0.8, 0.3, 4]} position={[11, 0, 0]}>{castIronMaterial}</Box>
      </group>

      <group position={[-2, 0, 0]}>
        {/* Main Cylinder Assembly */}
        <group position={[-4, 0, 0]} onPointerOver={(e) => handlePointerOver(e, 'Heat Expansion Cylinder')} onPointerOut={handlePointerOut}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[1.2, 1.2, 8.5, 64]} />
              {glassMaterial}
            </mesh>
            <mesh ref={hotEndGlowRef} position={[-4.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[1.15, 1.15, 0.5, 32]} />
              <meshBasicMaterial color="#ff4400" transparent opacity={0.3} />
            </mesh>
            {[0, 0.3, 0.6, 0.9, 1.2, 1.5].map((off, i) => (
                <mesh key={i} position={[2.0 + off, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[1.75, 1.75, 0.1, 64]} />
                    {copperMaterial}
                </mesh>
            ))}
            <group position={[4.0, -1.6, 0]}>
                <Box args={[0.6, 3.8, 3.8]} position={[0, 0, 0]}>{castIronMaterial}</Box>
                <Box args={[3.5, 0.4, 3.8]} position={[-1.45, -1.7, 0]}>{castIronMaterial}</Box>
            </group>
        </group>

        {/* Pistons */}
        <group ref={displacerRef}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1.0, 1.0, 3.8, 32]} /><meshStandardMaterial color="#555" metalness={0.9} roughness={0.4} /></mesh><mesh position={[4.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.12, 0.12, 6, 8]} /><meshStandardMaterial color="#ddd" metalness={1} /></mesh></group>
        <group ref={powerPistonRef}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1.15, 1.15, 1.5, 64]} /><meshStandardMaterial color="#990000" metalness={0.8} /></mesh><mesh position={[1.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 2, 16]} /><meshStandardMaterial color="#666" metalness={1} /></mesh></group>

        {/* Structured Crankshaft & Flywheel Assembly */}
        <group position={[6, 0, 0]} ref={mainDriveRef}>
           <Cylinder args={[0.25, 0.25, 2.0]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>{castIronMaterial}</Cylinder>
           <Cylinder args={[0.25, 0.25, 2.5]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -3.5]}>{castIronMaterial}</Cylinder>

           <group position={[0, 0, 0]} rotation={[0, 0, 0]}>
              <Box args={[0.2, 2.0, 0.6]} position={[0, 0.8, 0.3]}>{castIronMaterial}</Box>
              <Box args={[0.2, 2.0, 0.6]} position={[0, 0.8, -0.3]}>{castIronMaterial}</Box>
              <Cylinder ref={displacerCrankPinRef} args={[0.18, 0.18, 0.6]} rotation={[Math.PI / 2, 0, 0]} position={[0, 1.6, 0]}>{brushedSteelMaterial}</Cylinder>
           </group>

           <group position={[0, 0, 0]} rotation={[0, 0, -phaseShift]}>
              <Box args={[0.2, 2.0, 0.6]} position={[0, 0.8, Z_POWER_LINK_A - 0.3]}>{castIronMaterial}</Box>
              <Box args={[0.2, 2.0, 0.6]} position={[0, 0.8, Z_POWER_LINK_A + 0.3]}>{castIronMaterial}</Box>
              <Cylinder ref={powerCrankPinRef} args={[0.18, 0.18, 0.6]} rotation={[Math.PI / 2, 0, 0]} position={[0, 1.6, Z_POWER_LINK_A]}>{polishedBrassMaterial}</Cylinder>
              <Box args={[0.2, 2.0, 0.6]} position={[0, 0.8, Z_POWER_LINK_B - 0.3]}>{castIronMaterial}</Box>
              <Box args={[0.2, 2.0, 0.6]} position={[0, 0.8, Z_POWER_LINK_B + 0.3]}>{castIronMaterial}</Box>
              <Cylinder args={[0.18, 0.18, 0.6]} rotation={[Math.PI / 2, 0, 0]} position={[0, 1.6, Z_POWER_LINK_B]}>{polishedBrassMaterial}</Cylinder>
           </group>

           <group position={[0, 0, -2.5]} onPointerOver={(e) => handlePointerOver(e, 'Inertial Flywheel')} onPointerOut={handlePointerOut}>
                <Torus args={[4.2, 0.45, 24, 100]}>
                    <meshStandardMaterial color={isDark ? "#1a1a1a" : "#2d3748"} metalness={1} roughness={0.3} />
                </Torus>
                <Cylinder args={[0.9, 0.9, 0.8, 32]} rotation={[Math.PI/2, 0, 0]}>{castIronMaterial}</Cylinder>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                    <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
                        <Box args={[3.4, 0.25, 0.35]} position={[2.2, 0, 0]}>
                            <meshStandardMaterial color={isDark ? "#222" : "#4a5568"} metalness={0.8} />
                        </Box>
                        <Box args={[1, 0.6, 0.35]} position={[0.8, 0, 0]} rotation={[0,0,0.2]}>{castIronMaterial}</Box>
                    </group>
                ))}
           </group>
        </group>

        <group ref={powerCrossheadRef}><Box args={[1.0, 0.8, 2.2]}><meshStandardMaterial color="#7b0000" metalness={0.6} /></Box><Cylinder args={[0.15, 0.15, 2.4]} rotation={[Math.PI/2, 0, 0]}>{polishedBrassMaterial}</Cylinder></group>
        <group ref={displacerCrossheadRef}><Box args={[0.6, 0.6, 0.6]}><meshStandardMaterial color={isDark ? "#222" : "#1a202c"} metalness={1} /></Box><Cylinder args={[0.15, 0.15, 0.8]} rotation={[Math.PI/2, 0, 0]}>{polishedBrassMaterial}</Cylinder></group>

        <group ref={yellowLinkageRef}><Box args={[4.5, 0.3, 0.2]} position={[2.25, 0, Z_POWER_LINK_A]}>{polishedBrassMaterial}</Box><Box args={[4.5, 0.3, 0.2]} position={[2.25, 0, Z_POWER_LINK_B]}>{polishedBrassMaterial}</Box></group>
        <group ref={greenLinkageRef}><Box args={[4.5, 0.2, 0.2]} position={[2.25, 0, Z_DISPLACER_LINK]}>{brushedSteelMaterial}</Box></group>

        {/* Ancillary Units */}
        <group position={[-8.5, -2.5, 0]}><mesh><cylinderGeometry args={[1.2, 1.2, 1.0, 32]} /><meshStandardMaterial color={isDark ? "#333" : "#4a5568"} metalness={0.8} /></mesh><Cylinder args={[0.3, 0.4, 0.6]} position={[0, 0.7, 0]}><meshStandardMaterial color="#f0f0f0" roughness={1} /></Cylinder>{state.isRunning && <group position={[0, 1.3, 0]}><mesh ref={flameInnerRef}><sphereGeometry args={[0.22, 16, 32]} /><meshBasicMaterial color="#ffffff" /></mesh><pointLight ref={flameLightRef} color="#ffaa00" intensity={2.5} distance={10} /></group>}</group>
        <group position={[10.5, -1.8, -2.5]}><Box args={[4.8, 0.4, 3.8]} position={[0, -1.4, 0]}>{castIronMaterial}</Box><group rotation={[Math.PI / 2, 0, 0]}><mesh><cylinderGeometry args={[1.6, 1.6, 3.8, 32]} /><meshStandardMaterial color={isDark ? "#050505" : "#1a202c"} metalness={1} /></mesh><group ref={generatorPulleyRef} position={[0, 2.3, 0]}><Torus args={[0.8, 0.2, 16, 32]} rotation={[Math.PI/2, 0, 0]}>{polishedBrassMaterial}</Torus></group></group></group>
        <group position={[10.5, -0.8, 2.0]}><Cylinder args={[0.5, 0.5, 0.8, 32]} position={[0, -1.8, 0]}>{polishedBrassMaterial}</Cylinder><mesh position={[0, -0.8, 0]}><sphereGeometry args={[0.7, 32, 32]} /><meshStandardMaterial ref={bulbMaterialRef} color={isDark ? "#333" : "#e2e8f0"} transparent opacity={0.6} emissive="#f1c40f" emissiveIntensity={0} /></mesh><pointLight ref={bulbLightRef} color="#f1c40f" intensity={0} distance={15} castShadow /></group>

        <group position={[8.25, -0.9, -2.5]} rotation={[0, 0, beltAngle]}>
            <mesh position={[0, 0.95, 0]}><boxGeometry args={[beltDist, 0.08, 0.4]} /><meshStandardMaterial color={isDark ? "#080808" : "#2d3748"} /></mesh>
            <mesh position={[0, -0.95, 0]}><boxGeometry args={[beltDist, 0.08, 0.4]} /><meshStandardMaterial color={isDark ? "#080808" : "#2d3748"} /></mesh>
        </group>
      </group>
    </group>
  );
};

export default StirlingEngine;
