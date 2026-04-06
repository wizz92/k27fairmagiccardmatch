import { useGame } from '../../../context/GameContext';
import { store } from '../../../store/store';
import { useAppSelector } from '../../../store/hooks';
import { useFrame } from '@react-three/fiber';
import React, { useRef } from 'react';
import * as THREE from 'three';
import { Group, Mesh } from 'three';
// LANE_POSITIONS and LaneIndex are defined locally below

type LaneIndex = 0 | 1 | 2;
const LANE_POSITIONS = [-3, 0, 3];

export const Barrier = ({ lane, z, themeColor }: { lane: LaneIndex, z: number, themeColor?: string }) => {
    const color = themeColor || '#ff0055';
    return (
        <group position={[LANE_POSITIONS[lane], 0.75, z]}>
            <mesh castShadow receiveShadow>
                <boxGeometry args={[2, 1.5, 0.5]} />
                <meshStandardMaterial color="#2d3436" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Neon Strips */}
            <mesh position={[0, 0.5, 0.26]}>
                <planeGeometry args={[1.8, 0.2]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
            </mesh>
            <mesh position={[0, 0, 0.26]}>
                <planeGeometry args={[1.8, 0.2]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
            </mesh>
            <mesh position={[0, -0.5, 0.26]}>
                <planeGeometry args={[1.8, 0.2]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
            </mesh>
        </group>
    );
};

export const HighBeam = ({ lane, z, themeColor }: { lane: LaneIndex, z: number, themeColor?: string }) => {
    const color = themeColor || '#0984e3';
    return (
        <group position={[LANE_POSITIONS[lane], 1.1, z]}>
            {/* The Deadly Beam */}
            <mesh castShadow>
                <boxGeometry args={[2.5, 0.4, 0.4]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} />
            </mesh>
            {/* Supports */}
            <mesh position={[-1.2, -0.6, 0]}>
                <cylinderGeometry args={[0.1, 0.1, 1.2]} />
                <meshStandardMaterial color="#636e72" />
            </mesh>
            <mesh position={[1.2, -0.6, 0]}>
                <cylinderGeometry args={[0.1, 0.1, 1.2]} />
                <meshStandardMaterial color="#636e72" />
            </mesh>
        </group>
    );
};



export const RazorDisc = ({ lane, z, themeColor }: { lane: LaneIndex, z: number, themeColor?: string }) => {
    const color = themeColor || '#e74c3c';
    const meshRef = useRef<Group>(null);
    useFrame((state) => {
        if (store.getState().game.isPaused) return;
        if (meshRef.current) {
            meshRef.current.rotation.x -= 0.3; // High speed spin
        }
    });

    return (
        <group position={[LANE_POSITIONS[lane], 0.9, z]}>
            {/* The Blade Group */}
            <group ref={meshRef}>
                {/* Core Disc */}
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.5, 0.5, 0.1, 32]} />
                    <meshStandardMaterial color="#95a5a6" emissive="#bdc3c7" emissiveIntensity={0.2} metalness={0.8} roughness={0.2} />
                </mesh>

                {/* Spikes / Teeth - Added Emissive for Visibility */}
                {[0, 1, 2, 3].map((i) => (
                    <mesh key={i} rotation={[i * (Math.PI / 4), 0, 0]} castShadow>
                        <boxGeometry args={[0.1, 1.8, 0.05]} />
                        <meshStandardMaterial color="#ecf0f1" emissive="#ecf0f1" emissiveIntensity={0.5} metalness={1} roughness={0.1} />
                    </mesh>
                ))}

                {/* Glowing Rim - Brighter */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.6, 0.02, 16, 32]} />
                    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={4} />
                </mesh>
            </group>

            {/* Ground Stand - Lighter */}
            <mesh position={[0, -0.9, 0]}>
                <boxGeometry args={[0.4, 0.2, 0.6]} />
                <meshStandardMaterial color="#dcdde1" metalness={0.5} roughness={0.5} />
            </mesh>
        </group>
    );
};

export const PulseMine = ({ lane, z, themeColor }: { lane: LaneIndex, z: number, themeColor?: string }) => {
    const color = themeColor || '#ff0000';
    const groupRef = useRef<Group>(null);
    useFrame((state) => {
        if (store.getState().game.isPaused) return;
        if (groupRef.current) {
            const t = state.clock.elapsedTime;
            // Side-to-Side Floating (Dynamic Difficulty)
            // Sways +/- 2 units. Combined with Lane Position, it threatens adjacent lanes.
            groupRef.current.position.x = Math.sin(t * 2) * 2;

            // Hover
            groupRef.current.position.y = 1.5 + Math.sin(t * 1.5) * 0.2;
            // Compound Rotation
            groupRef.current.rotation.y += 0.01;
            groupRef.current.rotation.z += 0.005;
        }
    });

    return (
        <group position={[LANE_POSITIONS[lane], 0, z]}>
            {/* Mine Body */}
            <group ref={groupRef}>
                {/* Core - Lighter Base + Emissive Glow */}
                <mesh castShadow>
                    <dodecahedronGeometry args={[0.4, 0]} />
                    <meshStandardMaterial
                        color="#636e72"
                        emissive="#2d3436"
                        emissiveIntensity={0.5}
                        metalness={0.8}
                        roughness={0.4}
                    />
                </mesh>

                {/* Spikes (3 Axis Cross) - Lighter */}
                <mesh rotation={[0, 0, 0]}>
                    <cylinderGeometry args={[0.05, 0.05, 1.4]} />
                    <meshStandardMaterial color="#b2bec3" emissive="#636e72" emissiveIntensity={0.2} />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.05, 0.05, 1.4]} />
                    <meshStandardMaterial color="#b2bec3" emissive="#636e72" emissiveIntensity={0.2} />
                </mesh>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.05, 0.05, 1.4]} />
                    <meshStandardMaterial color="#b2bec3" emissive="#636e72" emissiveIntensity={0.2} />
                </mesh>

                {/* Glowing Tips - Ultra Bright */}
                {[
                    [0, 0.7, 0], [0, -0.7, 0],
                    [0.7, 0, 0], [-0.7, 0, 0],
                    [0, 0, 0.7], [0, 0, -0.7]
                ].map((pos, i) => (
                    <mesh key={i} position={pos as any}>
                        <sphereGeometry args={[0.08, 8, 8]} />
                        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={5} />
                    </mesh>
                ))}
            </group>
        </group>
    );
};

export const Train = ({ lane, z, themeColor }: { lane: LaneIndex, z: number, themeColor?: string }) => {
    const color = themeColor || '#00d2d3';
    const groupRef = useRef<Group>(null);

    useFrame((state) => {
        if (store.getState().game.isPaused) return;
        if (groupRef.current) {
            // Hover Effect (Anti-Gravity)
            groupRef.current.position.y = 1.5 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
            // Slight roll
            groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.5) * 0.02;
        }
    });

    return (
        <group ref={groupRef} position={[LANE_POSITIONS[lane], 1.5, z]}>
            {/* Main Body - Added Emissive Glow */}
            <mesh castShadow receiveShadow>
                <boxGeometry args={[2.2, 3, 6]} />
                <meshStandardMaterial
                    color={color}
                    metalness={0.9}
                    roughness={0.1}
                    emissive={color}
                    emissiveIntensity={0.2}
                />
            </mesh>
            {/* Front Headlight */}
            <mesh position={[0, 0, 3.01]}>
                <circleGeometry args={[0.8, 32]} />
                <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={5} />
            </mesh>

            {/* Cyber Details - Brighter */}
            <mesh position={[1.11, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[5, 2]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} />
            </mesh>
            <mesh position={[-1.11, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[5, 2]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} />
            </mesh>
        </group>
    );
};



export const Hurdle = ({ lane, z, themeColor }: { lane: LaneIndex, z: number, themeColor?: string }) => {
    const color = themeColor || '#e67e22';
    return (
        <group position={[LANE_POSITIONS[lane], 0.2, z]}>
            {/* Low Obstacle - Must Jump */}
            <mesh castShadow receiveShadow>
                <boxGeometry args={[2, 0.4, 0.4]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
            </mesh>
            {/* Side posts */}
            <mesh position={[-0.9, 0, 0]}>
                <boxGeometry args={[0.2, 0.5, 0.5]} />
                <meshStandardMaterial color="#333" />
            </mesh>
            <mesh position={[0.9, 0, 0]}>
                <boxGeometry args={[0.2, 0.5, 0.5]} />
                <meshStandardMaterial color="#333" />
            </mesh>
        </group>
    );
};

export const HoloWall = ({ lane, z, themeColor }: { lane: LaneIndex, z: number, themeColor?: string }) => {
    const color = themeColor || '#00d2d3';
    const scanline1 = useRef<Mesh>(null);
    const scanline2 = useRef<Mesh>(null);

    useFrame((state) => {
        if (store.getState().game.isPaused) return;
        const t = state.clock.elapsedTime * 2;
        if (scanline1.current) {
            // Move up loop
            scanline1.current.position.y = -1 + (t % 2.5);
        }
        if (scanline2.current) {
            // Move up loop offset
            scanline2.current.position.y = -1 + ((t + 1.25) % 2.5);
        }
    });

    return (
        <group position={[LANE_POSITIONS[lane], 1.5, z]}>
            {/* Support Pillars */}
            <mesh position={[-0.9, 0, 0]} castShadow>
                <boxGeometry args={[0.2, 3, 0.2]} />
                <meshStandardMaterial color="#2d3436" metalness={0.8} />
            </mesh>
            <mesh position={[0.9, 0, 0]} castShadow>
                <boxGeometry args={[0.2, 3, 0.2]} />
                <meshStandardMaterial color="#2d3436" metalness={0.8} />
            </mesh>

            {/* Energy Field */}
            <mesh>
                <boxGeometry args={[1.6, 2.8, 0.05]} />
                <meshStandardMaterial
                    color={color}
                    transparent
                    opacity={0.3}
                    emissive={color}
                    emissiveIntensity={0.5}
                />
            </mesh>

            {/* Scanlines */}
            <mesh ref={scanline1} position={[0, 0.8, 0.06]}>
                <boxGeometry args={[1.5, 0.05, 0.01]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
            </mesh>
            <mesh ref={scanline2} position={[0, -0.2, 0.06]}>
                <boxGeometry args={[1.5, 0.05, 0.01]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
            </mesh>
        </group>
    );
};

export const PowerUpItem = ({ lane, z, type }: { lane: LaneIndex, z: number, type: 'SHIELD' | 'MAGNET' | 'SCORE_X2' | 'PHASE_SHIFT' }) => {
    const meshRef = useRef<Mesh>(null);
    useFrame((state) => {
        if (store.getState().game.isPaused) return;
        if (!meshRef.current) return;
        meshRef.current.position.y = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.3;
        meshRef.current.rotation.y += 0.05;
    });

    let color = '#0984e3'; // Shield (Blue)
    if (type === 'MAGNET') color = '#8e44ad'; // Magnet (Purple)
    if (type === 'SCORE_X2') color = '#2ecc71'; // Score (Green)
    if (type === 'PHASE_SHIFT') color = '#ecf0f1'; // Phase (White)

    return (
        <group position={[LANE_POSITIONS[lane], 0, z]}>
            <mesh ref={meshRef} position={[0, 1, 0]} castShadow>
                {type === 'SHIELD' && <sphereGeometry args={[0.4, 16, 16]} />}
                {type === 'MAGNET' && <torusGeometry args={[0.3, 0.15, 16, 32]} />}
                {type === 'SCORE_X2' && <octahedronGeometry args={[0.4, 0]} />}
                {type === 'PHASE_SHIFT' && <icosahedronGeometry args={[0.4, 0]} />}
                <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={2}
                    metalness={0.8}
                    roughness={0.2}
                />
            </mesh>
            {/* Outer Ring / Glow Effect */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1, 0]}>
                <torusGeometry args={[0.6, 0.02, 16, 32]} />
                <meshBasicMaterial color={color} transparent opacity={0.5} />
            </mesh>
        </group>
    );
};

export const Coin = ({ lane, z }: { lane: LaneIndex, z: number }) => {
    const meshRef = useRef<Mesh>(null);
    const { laneRef } = useGame();
    const activePowerup = useAppSelector((s) => s.game.activePowerup);

    useFrame((state, delta) => {
        if (store.getState().game.isPaused) return;
        if (!meshRef.current) return;
        // Spin
        meshRef.current.rotation.z += 0.05;
        // Float
        meshRef.current.position.y = 1 + Math.sin(state.clock.elapsedTime * 3 + z) * 0.2;

        // Magnet Logic
        // activePowerup is reactive now via hook, or we can use generic store access if preferred
        // using hook ensures we have latest value if store updates
        if (activePowerup === 'MAGNET') {
            // Move towards player lane
            // Simple approach: lerp X to target lane X
            const targetX = LANE_POSITIONS[laneRef.current];
            meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, 5 * delta);

            // Move towards player Y (0.5)
            meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, 0.5, 5 * delta);

            // Optional: Move towards Player Z?
            // Since everything moves towards player (-Z), pushing slightly +Z accelerates approach?
            // meshRef.current.position.z += 5 * delta; 
        }
    });

    return (
        <mesh
            ref={meshRef}
            position={[LANE_POSITIONS[lane], 1, z]}
            rotation={[Math.PI / 2, 0, Math.PI / 4]}
        >
            <cylinderGeometry args={[0.4, 0.4, 0.1, 16]} />
            <meshStandardMaterial
                color="#f1c40f"
                metalness={0.8}
                roughness={0.2}
                emissive="#f1c40f"
                emissiveIntensity={0.2}
            />
        </mesh>
    );
};
