import React, { createContext, useCallback, useContext, useMemo, useRef } from 'react';
import { store } from '../store/store';
import { sounds } from '../managers/SoundManager';

export type LaneIndex = 0 | 1 | 2;

const JUMP_DURATION_MS = 800;
const ROLL_DURATION_MS = 800;

/**
 * Lane / jump / roll live in refs so changing them does NOT re-render React.
 * R3F components read refs inside useFrame — avoids stutter on every swipe.
 */
interface GameContextType {
  laneRef: React.MutableRefObject<LaneIndex>;
  jumpUntilRef: React.MutableRefObject<number>;
  rollUntilRef: React.MutableRefObject<number>;
  distanceRef: React.MutableRefObject<number>;
  moveLeft: () => void;
  moveRight: () => void;
  jump: () => void;
  roll: () => void;
  resetContext: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const laneRef = useRef<LaneIndex>(1);
  const jumpUntilRef = useRef(0);
  const rollUntilRef = useRef(0);
  const distanceRef = useRef(0);

  const moveLeft = useCallback(() => {
    if (store.getState().game.gameOver) return;
    const p = laneRef.current;
    if (p > 0) laneRef.current = (p - 1) as LaneIndex;
  }, []);

  const moveRight = useCallback(() => {
    if (store.getState().game.gameOver) return;
    const p = laneRef.current;
    if (p < 2) laneRef.current = (p + 1) as LaneIndex;
  }, []);

  const jump = useCallback(() => {
    const now = performance.now();
    if (now < jumpUntilRef.current || store.getState().game.gameOver) return;
    jumpUntilRef.current = now + JUMP_DURATION_MS;
    void sounds.play('jump');
  }, []);

  const roll = useCallback(() => {
    const now = performance.now();
    if (now < rollUntilRef.current || store.getState().game.gameOver) return;
    rollUntilRef.current = now + ROLL_DURATION_MS;
    void sounds.play('roll');
  }, []);

  const resetContext = useCallback(() => {
    distanceRef.current = 0;
    laneRef.current = 1;
    jumpUntilRef.current = 0;
    rollUntilRef.current = 0;
  }, []);

  const value = useMemo(
    () => ({
      laneRef,
      jumpUntilRef,
      rollUntilRef,
      distanceRef,
      moveLeft,
      moveRight,
      jump,
      roll,
      resetContext,
    }),
    [moveLeft, moveRight, jump, roll, resetContext]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
};
