import type { Landmark, SignLetter } from '../types.ts';

const dist2D = (a: Landmark, b: Landmark) => Math.hypot(a.x - b.x, a.y - b.y);

function fingerExtended(lm: Landmark[], tip: number, pip: number, mcp: number, palmSize: number): boolean {
  return (
    dist2D(lm[tip], lm[0]) > dist2D(lm[pip], lm[0]) * 1.08 &&
    dist2D(lm[tip], lm[mcp]) > palmSize * 0.4
  );
}

function fingerCurled(lm: Landmark[], tip: number, pip: number): boolean {
  return dist2D(lm[tip], lm[0]) < dist2D(lm[pip], lm[0]) * 1.12;
}

/**
 * Accurate scale-invariant static ASL fingerspelling recognizer.
 * Fixes the v1 finger mapping bugs (L vs D, U vs V spread, W 3-finger check, B vs S).
 */
export function recognizeASLLetter(lm: Landmark[] | null): SignLetter | null {
  if (!lm || lm.length < 21) return null;

  const palmSize = Math.max(dist2D(lm[0], lm[9]), 0.04);

  const idx = fingerExtended(lm, 8, 6, 5, palmSize);
  const mid = fingerExtended(lm, 12, 10, 9, palmSize);
  const ring = fingerExtended(lm, 16, 14, 13, palmSize);
  const pink = fingerExtended(lm, 20, 18, 17, palmSize);

  const allCurled =
    fingerCurled(lm, 8, 6) &&
    fingerCurled(lm, 12, 10) &&
    fingerCurled(lm, 16, 14) &&
    fingerCurled(lm, 20, 18);

  const thumbToPinkyBase = dist2D(lm[4], lm[17]) / palmSize;
  const thumbToIndexBase = dist2D(lm[4], lm[5]) / palmSize;
  const thumbOut = thumbToPinkyBase > 0.96 && thumbToIndexBase > 0.4;
  const thumbIndexTouch = dist2D(lm[4], lm[8]) / palmSize < 0.44;
  const indexMiddleSpread = dist2D(lm[8], lm[12]) / palmSize;

  // L: index up + thumb out to side, other fingers curled
  if (idx && !mid && !ring && !pink && thumbOut) return 'L';

  // D: index up + thumb tucked toward middle/ring
  if (idx && !mid && !ring && !pink && !thumbOut) return 'D';

  // V vs U: index + middle up; spread apart = V, held together = U
  if (idx && mid && !ring && !pink) {
    return indexMiddleSpread > 0.32 ? 'V' : 'U';
  }

  // W: index + middle + ring up, pinky curled
  if (idx && mid && ring && !pink) return 'W';

  // F: thumb + index circle touching, middle + ring + pinky up
  if (!idx && mid && ring && pink && thumbIndexTouch) return 'F';

  // B: all four fingers up (forgiving thumb tuck for young kids)
  if (idx && mid && ring && pink && thumbToIndexBase < 0.68) return 'B';

  // Y: thumb + pinky extended, middle three curled
  if (!idx && !mid && !ring && pink && thumbOut) return 'Y';

  // O: fingers curved to touch thumb tip
  if (!idx && !mid && !ring && !pink && thumbIndexTouch && !allCurled) return 'O';

  // A: closed fist with thumb resting out to the side
  if (allCurled && thumbOut) return 'A';

  // S: closed fist with thumb tucked in front
  if (allCurled && !thumbOut) return 'S';

  return null;
}

export interface SignTickResult {
  detected: SignLetter | null;
  holdProgress: number; // 0 to 1
  done: boolean;
}

export interface SignTracker {
  expected: SignLetter;
  tick: (lm: Landmark[] | null) => SignTickResult;
}

export function createSignTracker(expected: SignLetter, requiredFrames = 7): SignTracker {
  let streak = 0;

  return {
    expected,
    tick(lm) {
      const detected = recognizeASLLetter(lm);
      if (detected === expected) {
        streak = Math.min(requiredFrames, streak + 1);
      } else {
        // Gentle decay so a single jittery frame doesn't wipe a kid's progress
        streak = Math.max(0, streak - 1);
      }
      return {
        detected,
        holdProgress: streak / requiredFrames,
        done: streak >= requiredFrames,
      };
    },
  };
}

const HAND_CONNECTIONS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

const PALM_POLYGON = [0, 1, 2, 5, 9, 13, 17];
const FINGERTIPS = new Set([4, 8, 12, 16, 20]);

export function drawHandSkeleton(
  ctx: CanvasRenderingContext2D,
  lm: Landmark[] | null,
  width: number,
  height: number,
  matched: boolean
): void {
  ctx.clearRect(0, 0, width, height);
  if (!lm || lm.length < 21) return;

  const strokeColor = matched ? '#10b981' : '#f59e0b';
  const fillTint = matched ? 'rgba(16, 185, 129, 0.18)' : 'rgba(245, 158, 11, 0.14)';
  const glowColor = matched ? 'rgba(16, 185, 129, 0.55)' : 'rgba(245, 158, 11, 0.45)';

  ctx.save();
  ctx.translate(width, 0);
  ctx.scale(-1, 1);

  // Soft translucent palm contour
  ctx.beginPath();
  PALM_POLYGON.forEach((idx, i) => {
    const pt = lm[idx];
    const x = pt.x * width;
    const y = pt.y * height;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = fillTint;
  ctx.fill();

  // Smooth glowing anatomical bone connections (tapered by depth along finger)
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 8;
  ctx.strokeStyle = strokeColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const [aIdx, bIdx] of HAND_CONNECTIONS) {
    const a = lm[aIdx];
    const b = lm[bIdx];
    const isTipSegment = FINGERTIPS.has(bIdx);
    const isPalmBone = aIdx === 0 || (aIdx % 4 === 1 && bIdx % 4 === 1);
    ctx.lineWidth = isPalmBone ? 5.5 : isTipSegment ? 3.2 : 4.2;
    ctx.beginPath();
    ctx.moveTo(a.x * width, a.y * height);
    ctx.lineTo(b.x * width, b.y * height);
    ctx.stroke();
  }

  // Distinct glowing fingertip caps vs subtle anatomical joint dots
  ctx.shadowBlur = 0;
  lm.forEach((p, idx) => {
    const x = p.x * width;
    const y = p.y * height;
    const isTip = FINGERTIPS.has(idx);
    ctx.beginPath();
    ctx.arc(x, y, isTip ? 6 : 3.5, 0, Math.PI * 2);
    ctx.fillStyle = isTip ? strokeColor : '#ffffff';
    ctx.fill();
    ctx.lineWidth = isTip ? 2.2 : 1.8;
    ctx.strokeStyle = isTip ? '#ffffff' : strokeColor;
    ctx.stroke();
  });

  ctx.restore();
}
