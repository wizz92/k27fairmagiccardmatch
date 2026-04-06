/** Half-width of the road mesh (plane is 14 wide → half is 7). */
export const ROAD_HALF = 7;

export const SEGMENT_SIZE = 30;

export const VISIBLE_SEGMENTS = 12;

/** Three equal lanes: centers between outer edges. */
export const LANE_WIDTH = (2 * ROAD_HALF) / 3;

/** Lane index -1 (left), 0 (center), 1 (right). */
export function laneCenterX(lane: number): number {
  const i = lane + 1; // 0, 1, 2
  return -ROAD_HALF + (i + 0.5) * LANE_WIDTH;
}

/** World X positions of the two lane dividers (between the three lanes). */
export function laneDividerXs(): [number, number] {
  return [-ROAD_HALF + LANE_WIDTH, -ROAD_HALF + 2 * LANE_WIDTH];
}

export type ObstacleKind = 'barrier' | 'coin' | 'beam';

export function segmentHasObstacle(logicalIndex: number): boolean {
  return logicalIndex > 2 && logicalIndex % 3 === 0;
}

export function obstacleLane(logicalIndex: number): -1 | 0 | 1 {
  const h = Math.imul(logicalIndex, 2654435761) >>> 0;
  return ((h % 3) - 1) as -1 | 0 | 1;
}

export function obstacleKind(logicalIndex: number): ObstacleKind {
  switch (logicalIndex % 3) {
    case 0:
      return 'barrier';
    case 1:
      return 'coin';
    default:
      return 'beam';
  }
}
