import { SEGMENT_SIZE, VISIBLE_SEGMENTS } from '../constants/trackConfig';

const totalLength = VISIBLE_SEGMENTS * SEGMENT_SIZE;

/** Same wrap math as TrackSegment (world z of segment origin = -posZ). */
export function segmentPosZ(index: number, distance: number): number {
  const scrollZ = distance % totalLength;
  let posZ = index * SEGMENT_SIZE - scrollZ;
  if (posZ > (VISIBLE_SEGMENTS - 2) * SEGMENT_SIZE) posZ -= totalLength;
  if (posZ < -SEGMENT_SIZE) posZ += totalLength;
  return posZ;
}

export function logicalSegmentIndex(distance: number, posZ: number): number {
  return Math.floor((distance + posZ) / SEGMENT_SIZE);
}
