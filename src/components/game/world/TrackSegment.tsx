import { useGame } from '../../../context/GameContext';
import { useAppSelector } from '../../../store/hooks';
import { useFrame } from '@react-three/fiber';
import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Group } from 'three';
import { Barrier, Coin, HighBeam, HoloWall, Hurdle, PowerUpItem, PulseMine, RazorDisc, Train } from './Obstacles';

export const SEGMENT_LENGTH = 20;
export const VISIBLE_SEGMENTS = 10;
const TOTAL_LENGTH = VISIBLE_SEGMENTS * SEGMENT_LENGTH;

interface TrackSegmentProps {
    initialSlotIndex: number;
    colors: { ground: string, neon: string };
}

export const TrackSegment = ({ initialSlotIndex, colors }: TrackSegmentProps) => {
    const groupRef = useRef<Group>(null);
    const { distanceRef } = useGame();
    const collectedCoins = useAppSelector((state) => state.game.collectedCoins);

    // We track 'logical index' to know what content to spawn
    const [logicalIndex, setLogicalIndex] = useState(initialSlotIndex);

    // Initial Z position relative to world origin (before moving)
    const baseZ = -initialSlotIndex * SEGMENT_LENGTH;

    // Memoize colors to prevent recreation on every render
    const groundColor = useMemo(() => new THREE.Color(colors.ground), [colors.ground]);
    const groundAlt = useMemo(() => {
        const c = groundColor.clone();
        c.offsetHSL(0, 0, 0.05);
        return c;
    }, [groundColor]);

    useFrame(() => {
        if (!groupRef.current) return;

        const dist = distanceRef.current;
        let z = (baseZ + dist) % TOTAL_LENGTH;

        if (z > SEGMENT_LENGTH) {
            z -= TOTAL_LENGTH;
        }

        groupRef.current.position.z = z;

        const newLogicalIndex = Math.round((dist - z) / SEGMENT_LENGTH);
        if (newLogicalIndex !== logicalIndex) {
            setLogicalIndex(newLogicalIndex);
        }
    });

    const content = useMemo(() => {
        if (logicalIndex < 3) return null;

        const seed = logicalIndex * 9301 + 49297;
        const random = (offset: number) => {
            const x = Math.sin(seed + offset) * 10000;
            return x - Math.floor(x);
        };

        const r = random(0);
        const lane = Math.floor(random(1) * 3) as 0 | 1 | 2;

        if (r < 0.12) {
            return <Barrier lane={lane} z={0} themeColor={colors.neon} />;
        } else if (r < 0.24) {
            return <Train lane={lane} z={0} themeColor={colors.neon} />;
        } else if (r < 0.36) {
            return <HighBeam lane={lane} z={0} themeColor={colors.neon} />;
        } else if (r < 0.48) {
            return <Hurdle lane={lane} z={0} themeColor={colors.neon} />;
        } else if (r < 0.60) {
            return <HoloWall lane={lane} z={0} themeColor={colors.neon} />;
        } else if (r < 0.72) {
            return <RazorDisc lane={lane} z={0} themeColor={colors.neon} />;
        } else if (r < 0.84) {
            return <PulseMine lane={lane} z={0} themeColor={colors.neon} />;
        } else if (r < 0.89) { // 5% Chance for PowerUp
            const pVal = random(2); // 0.0 to 1.0
            let type: any = 'SHIELD';
            if (pVal < 0.25) type = 'SHIELD';
            else if (pVal < 0.50) type = 'MAGNET';
            else if (pVal < 0.75) type = 'SCORE_X2';
            else type = 'PHASE_SHIFT';

            return <PowerUpItem lane={lane} z={0} type={type} />;
        } else {
            // Coin Group - Check individually
            const coinOffsets = [-2, 0, 2];
            return (
                <group>
                    {coinOffsets.map((offset, idx) => {
                        const coinId = `${logicalIndex}-${lane}-${idx}`;
                        if (collectedCoins[coinId]) return null;
                        return <Coin key={idx} lane={lane} z={-offset} />;
                    })}
                </group>
            );
        }
    }, [logicalIndex, collectedCoins, colors.neon]);

    return (
        <group ref={groupRef} position={[0, 0, baseZ]}>
            {/* Floor */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[12, SEGMENT_LENGTH]} />
                <meshStandardMaterial color={logicalIndex % 2 === 0 ? groundColor : groundAlt} />
            </mesh>

            {/* Lane Lines */}
            {/* Lane Lines (Inner) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.5, 0.01, 0]}>
                <planeGeometry args={[0.2, SEGMENT_LENGTH]} />
                <meshStandardMaterial color={colors.neon} emissive={colors.neon} emissiveIntensity={0.5} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.5, 0.01, 0]}>
                <planeGeometry args={[0.2, SEGMENT_LENGTH]} />
                <meshStandardMaterial color={colors.neon} emissive={colors.neon} emissiveIntensity={0.5} />
            </mesh>

            {/* Lane Lines (Outer) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4.5, 0.01, 0]}>
                <planeGeometry args={[0.2, SEGMENT_LENGTH]} />
                <meshStandardMaterial color={colors.neon} emissive={colors.neon} emissiveIntensity={0.5} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.5, 0.01, 0]}>
                <planeGeometry args={[0.2, SEGMENT_LENGTH]} />
                <meshStandardMaterial color={colors.neon} emissive={colors.neon} emissiveIntensity={0.5} />
            </mesh>

            {/* Obstacles */}
            {content}
        </group>
    );
};
