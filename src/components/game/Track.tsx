import React from 'react';
import { useAppSelector } from '../../store/hooks';
import { THEMES } from '../../constants/gameData';
import { TrackSegment, VISIBLE_SEGMENTS } from './world/TrackSegment';

export function Track() {
  const selectedTheme = useAppSelector((s) => s.game.selectedTheme);
  const theme = THEMES.find((t) => t.id === selectedTheme) || THEMES[0];

  return (
    <group>
      {Array.from({ length: VISIBLE_SEGMENTS }).map((_, i) => (
        <TrackSegment key={i} initialSlotIndex={i} colors={theme.colors} />
      ))}
    </group>
  );
}
