import type { ExerciseKind, Landmark } from '../types.ts';

const dist2D = (a: Landmark, b: Landmark) => Math.hypot(a.x - b.x, a.y - b.y);

function isVisible(lm: Landmark | undefined, threshold = 0.48): boolean {
  if (!lm) return false;
  return (lm.visibility ?? 1) >= threshold;
}

function isInFrame(lm: Landmark | undefined, threshold = 0.5): boolean {
  if (!isVisible(lm, threshold) || !lm) return false;
  return lm.x >= 0.03 && lm.x <= 0.97 && lm.y >= 0.03 && lm.y <= 0.96;
}

function jointAngle(a: Landmark, b: Landmark, c: Landmark): number {
  const v1x = a.x - b.x;
  const v1y = a.y - b.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  const denom = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y) + 1e-6;
  const cos = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / denom));
  return (Math.acos(cos) * 180) / Math.PI;
}

function getShoulderScale(lm: Landmark[]): number {
  if (isVisible(lm[11], 0.45) && isVisible(lm[12], 0.45)) {
    return Math.max(dist2D(lm[11], lm[12]), 0.14);
  }
  return 0.22;
}

export interface ExerciseTickResult {
  reps: number;
  target: number;
  repJustIncremented: boolean;
  done: boolean;
  inActivePose: boolean;
}

export interface ExerciseTracker {
  kind: ExerciseKind;
  target: number;
  getReps: () => number;
  tick: (lm: Landmark[] | null, nowMs: number) => ExerciseTickResult;
}

/**
 * Real-motion exercise rep tracker with EMA landmark smoothing, startup calibration,
 * strict anatomical range-of-motion thresholds, multi-frame debounce, and cooldowns
 * so jitter or casual fidgeting never causes fake reps.
 */
export function createExerciseTracker(kind: ExerciseKind, target: number): ExerciseTracker {
  let reps = 0;
  // phase 0 = waiting for full active pose (must first confirm rest!), phase 1 = active peak reached
  let phase: 0 | 1 = 0;
  let seenInitialRest = false;
  let warmupFrames = 0;
  let activeFrames = 0;
  let restFrames = 0;
  let lastRepTime = 0;

  // Exponential moving average smoothed landmarks to eliminate single-frame MediaPipe jitter
  let smoothed: Landmark[] | null = null;
  const EMA_ALPHA = 0.42;

  // Calibrated standing baseline for waist-up squat fallback
  let standingShoulderY: number | null = null;
  let standingNoseY: number | null = null;
  let baselineSamples = 0;

  // Per-arm punch state with strict extend -> retract cycle
  const armPhase: Record<'L' | 'R', 0 | 1> = { L: 0, R: 0 };
  const armExtendFrames: Record<'L' | 'R', number> = { L: 0, R: 0 };
  const armRetractFrames: Record<'L' | 'R', number> = { L: 0, R: 0 };
  const armReady: Record<'L' | 'R', boolean> = { L: false, R: false };

  function smoothLandmarks(raw: Landmark[]): Landmark[] {
    if (!smoothed || smoothed.length !== raw.length) {
      smoothed = raw.map((p) => ({ ...p }));
      return smoothed;
    }
    smoothed = raw.map((p, idx) => {
      const prev = smoothed![idx];
      return {
        x: prev.x + (p.x - prev.x) * EMA_ALPHA,
        y: prev.y + (p.y - prev.y) * EMA_ALPHA,
        z: (prev.z ?? 0) + ((p.z ?? 0) - (prev.z ?? 0)) * EMA_ALPHA,
        visibility: p.visibility,
      };
    });
    return smoothed;
  }

  function evaluatePose(lm: Landmark[]): { enter: boolean; exit: boolean } {
    const scale = getShoulderScale(lm);
    const shL = lm[11];
    const shR = lm[12];
    const elL = lm[13];
    const elR = lm[14];
    const wrL = lm[15];
    const wrR = lm[16];
    const nose = lm[0];

    if (kind === 'arms_up' || kind === 'jumping_jack') {
      if (!isVisible(shL, 0.5) || !isVisible(shR, 0.5)) {
        return { enter: false, exit: false };
      }

      const wristsVisible = isVisible(wrL, 0.45) && isVisible(wrR, 0.45);
      const elbowsVisible = isVisible(elL, 0.5) && isVisible(elR, 0.5);

      // True overhead reach: both wrists well above shoulders (and above nose when visible)
      const wristRaiseMargin = Math.max(0.08, scale * 0.55);
      const leftUp =
        (isVisible(wrL, 0.45) && wrL.y < shL.y - wristRaiseMargin) ||
        (!isVisible(wrL, 0.35) && isVisible(elL, 0.55) && elL.y < shL.y - scale * 0.25);
      const rightUp =
        (isVisible(wrR, 0.45) && wrR.y < shR.y - wristRaiseMargin) ||
        (!isVisible(wrR, 0.35) && isVisible(elR, 0.55) && elR.y < shR.y - scale * 0.25);

      const aboveHead =
        isVisible(nose, 0.5) &&
        wristsVisible &&
        wrL.y < nose.y - 0.02 &&
        wrR.y < nose.y - 0.02;

      // True rest: both wrists clearly lowered well below shoulders (near hips/waist)
      const restDropMargin = Math.max(0.09, scale * 0.48);
      const leftDown =
        (isVisible(wrL, 0.42) && wrL.y > shL.y + restDropMargin) ||
        (!isVisible(wrL, 0.35) && elbowsVisible && elL.y > shL.y + scale * 0.45);
      const rightDown =
        (isVisible(wrR, 0.42) && wrR.y > shR.y + restDropMargin) ||
        (!isVisible(wrR, 0.35) && elbowsVisible && elR.y > shR.y + scale * 0.45);

      if (kind === 'arms_up') {
        return {
          enter: (leftUp && rightUp) || aboveHead,
          exit: leftDown && rightDown,
        };
      }

      // jumping_jack: require full overhead arms AND (when legs are visible) real leg spread + close
      const anklesVisible =
        isInFrame(lm[27], 0.55) &&
        isInFrame(lm[28], 0.55) &&
        isVisible(lm[23], 0.5) &&
        isVisible(lm[24], 0.5);

      if (anklesVisible) {
        const hipWidth = Math.max(dist2D(lm[23], lm[24]), 0.06);
        const ankleSpread = dist2D(lm[27], lm[28]);
        const legsWide = ankleSpread > hipWidth * 1.45;
        const legsClosed = ankleSpread < hipWidth * 1.18;
        return {
          enter: leftUp && rightUp && legsWide,
          exit: leftDown && rightDown && legsClosed,
        };
      }

      // Upper-body framing: require hands truly overhead above nose level & returning down to sides
      return {
        enter: aboveHead || (leftUp && rightUp && elbowsVisible && elL.y < shL.y && elR.y < shR.y),
        exit: leftDown && rightDown,
      };
    }

    if (kind === 'squat') {
      // Full-body real knee-bend check when hips, knees, and ankles are clearly visible in frame
      const leftLegIn = isInFrame(lm[23], 0.55) && isInFrame(lm[25], 0.55) && isInFrame(lm[27], 0.55);
      const rightLegIn = isInFrame(lm[24], 0.55) && isInFrame(lm[26], 0.55) && isInFrame(lm[28], 0.55);

      if (leftLegIn || rightLegIn) {
        const leftKnee = leftLegIn ? jointAngle(lm[23], lm[25], lm[27]) : 180;
        const rightKnee = rightLegIn ? jointAngle(lm[24], lm[26], lm[28]) : 180;
        const minKnee = Math.min(leftKnee, rightKnee);
        return {
          enter: minKnee < 115,
          exit: minKnee > 158,
        };
      }

      // Waist-up fallback: require BOTH shoulders AND head/nose to drop substantially together
      if (!isVisible(shL, 0.55) || !isVisible(shR, 0.55) || !isVisible(nose, 0.55)) {
        return { enter: false, exit: false };
      }

      const shY = (shL.y + shR.y) / 2;
      if (standingShoulderY === null || standingNoseY === null || baselineSamples < 14) {
        standingShoulderY =
          standingShoulderY === null ? shY : standingShoulderY * 0.75 + shY * 0.25;
        standingNoseY = standingNoseY === null ? nose.y : standingNoseY * 0.75 + nose.y * 0.25;
        baselineSamples++;
        return { enter: false, exit: true };
      }

      // If user stands even taller, gently raise standing baseline (smaller Y = higher)
      if (shY < standingShoulderY && nose.y < standingNoseY + 0.03) {
        standingShoulderY = standingShoulderY * 0.8 + shY * 0.2;
        standingNoseY = standingNoseY * 0.8 + nose.y * 0.2;
      }

      const shDip = shY - standingShoulderY;
      const noseDip = nose.y - standingNoseY;
      const enterThreshold = Math.max(0.15, scale * 0.65);
      const exitThreshold = enterThreshold * 0.32;

      return {
        enter: shDip >= enterThreshold && noseDip >= enterThreshold * 0.85,
        exit: shDip <= exitThreshold && noseDip <= exitThreshold * 1.1,
      };
    }

    if (kind === 'touch_nose') {
      if (!isVisible(nose, 0.55)) return { enter: false, exit: false };

      // Strict real proximity to nose using index fingertips (19, 20); fallback to wrist only if fingertip occluded
      const fingerThreshold = Math.max(0.075, scale * 0.32);
      const wristThreshold = Math.max(0.095, scale * 0.4);
      const exitThreshold = Math.max(0.2, scale * 0.88);

      const leftPt = isVisible(lm[19], 0.45) ? lm[19] : isVisible(wrL, 0.5) ? wrL : undefined;
      const leftThresh = isVisible(lm[19], 0.45) ? fingerThreshold : wristThreshold;
      const rightPt = isVisible(lm[20], 0.45) ? lm[20] : isVisible(wrR, 0.5) ? wrR : undefined;
      const rightThresh = isVisible(lm[20], 0.45) ? fingerThreshold : wristThreshold;

      const dL = leftPt ? dist2D(leftPt, nose) : Infinity;
      const dR = rightPt ? dist2D(rightPt, nose) : Infinity;
      const hit = dL < leftThresh || dR < rightThresh;
      const minDist = Math.min(dL, dR);

      return {
        enter: hit,
        exit: Number.isFinite(minDist) && minDist > exitThreshold,
      };
    }

    if (kind === 'pushup') {
      const leftOk = isVisible(shL, 0.55) && isVisible(elL, 0.55) && isVisible(wrL, 0.55);
      const rightOk = isVisible(shR, 0.55) && isVisible(elR, 0.55) && isVisible(wrR, 0.55);
      if (!leftOk && !rightOk) return { enter: false, exit: false };
      const leftElbow = leftOk ? jointAngle(shL, elL, wrL) : 180;
      const rightElbow = rightOk ? jointAngle(shR, elR, wrR) : 180;
      const minElbow = Math.min(leftElbow, rightElbow);
      return {
        enter: minElbow < 100,
        exit: minElbow > 152,
      };
    }

    return { enter: false, exit: false };
  }

  function tickPunch(lm: Landmark[], nowMs: number): ExerciseTickResult {
    let incremented = false;
    let punching = false;
    const scale = getShoulderScale(lm);

    const sides: Array<[number, number, number, 'L' | 'R']> = [
      [11, 13, 15, 'L'],
      [12, 14, 16, 'R'],
    ];

    for (const [shIdx, elIdx, wrIdx, side] of sides) {
      const s = lm[shIdx];
      const e = lm[elIdx];
      const w = lm[wrIdx];
      if (!isVisible(s, 0.5) || !isVisible(e, 0.5) || !isVisible(w, 0.48)) continue;

      const elbowAngle = jointAngle(s, e, w);
      const ext2D = dist2D(w, s);
      const atPunchHeight = Math.abs(w.y - s.y) < scale * 0.75;

      // Guard / retracted arm: bent elbow close to torso
      const isRetracted = elbowAngle < 112 && ext2D < scale * 0.72;
      // Deliberate full punch extension: straight elbow & wrist clearly extended away from shoulder
      const isExtended = elbowAngle > 150 && ext2D > scale * 0.92 && atPunchHeight;

      if (isRetracted) {
        armRetractFrames[side]++;
        armExtendFrames[side] = 0;
        if (armRetractFrames[side] >= 3) {
          armPhase[side] = 0;
          armReady[side] = true;
        }
      } else if (isExtended) {
        punching = true;
        armExtendFrames[side]++;
        armRetractFrames[side] = 0;
        if (
          armReady[side] &&
          armPhase[side] === 0 &&
          armExtendFrames[side] >= 2 &&
          nowMs - lastRepTime > 450
        ) {
          armPhase[side] = 1;
          lastRepTime = nowMs;
          reps++;
          incremented = true;
          break;
        }
      } else {
        armExtendFrames[side] = 0;
        armRetractFrames[side] = 0;
      }
    }

    return {
      reps,
      target,
      repJustIncremented: incremented,
      done: reps >= target,
      inActivePose: punching || armPhase.L === 1 || armPhase.R === 1,
    };
  }

  return {
    kind,
    target,
    getReps: () => reps,
    tick(rawLm, nowMs) {
      if (!rawLm || rawLm.length < 21) {
        return {
          reps,
          target,
          repJustIncremented: false,
          done: reps >= target,
          inActivePose: false,
        };
      }

      const lm = smoothLandmarks(rawLm);

      // Let camera + pose settle for ~0.4s before counting any reps
      if (warmupFrames < 12) {
        warmupFrames++;
        if (kind === 'squat') {
          evaluatePose(lm); // build standing baseline during warmup
        }
        return {
          reps,
          target,
          repJustIncremented: false,
          done: false,
          inActivePose: false,
        };
      }

      if (kind === 'punch') {
        return tickPunch(lm, nowMs);
      }

      const { enter, exit } = evaluatePose(lm);
      let incremented = false;

      // Require starting from a clean rest position before counting the first rep
      if (!seenInitialRest) {
        if (exit) {
          restFrames++;
          if (restFrames >= 4) {
            seenInitialRest = true;
            restFrames = 0;
          }
        } else {
          restFrames = 0;
        }
        return {
          reps,
          target,
          repJustIncremented: false,
          done: false,
          inActivePose: false,
        };
      }

      if (phase === 0) {
        if (enter) {
          activeFrames++;
          restFrames = 0;
          if (activeFrames >= 4) {
            phase = 1;
          }
        } else {
          activeFrames = 0;
        }
      } else {
        if (exit) {
          restFrames++;
          activeFrames = 0;
          if (restFrames >= 4 && nowMs - lastRepTime > 650) {
            phase = 0;
            restFrames = 0;
            lastRepTime = nowMs;
            reps++;
            incremented = true;
          }
        } else {
          restFrames = 0;
        }
      }

      return {
        reps,
        target,
        repJustIncremented: incremented,
        done: reps >= target,
        inActivePose: phase === 1 || activeFrames >= 2,
      };
    },
  };
}

const POSE_CONNECTIONS: Array<[number, number]> = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
];

export function drawPoseSkeleton(
  ctx: CanvasRenderingContext2D,
  lm: Landmark[] | null,
  width: number,
  height: number,
  inActivePose: boolean
): void {
  ctx.clearRect(0, 0, width, height);
  if (!lm) return;

  const color = inActivePose ? '#10b981' : '#38bdf8';

  ctx.save();
  // Mirror horizontally to match mirrored webcam preview
  ctx.translate(width, 0);
  ctx.scale(-1, 1);

  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';

  for (const [aIdx, bIdx] of POSE_CONNECTIONS) {
    const a = lm[aIdx];
    const b = lm[bIdx];
    if (!isVisible(a, 0.35) || !isVisible(b, 0.35)) continue;
    ctx.beginPath();
    ctx.moveTo(a.x * width, a.y * height);
    ctx.lineTo(b.x * width, b.y * height);
    ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  for (const idx of [0, 11, 12, 13, 14, 15, 16, 19, 20, 23, 24, 25, 26, 27, 28]) {
    const p = lm[idx];
    if (!isVisible(p, 0.35)) continue;
    ctx.beginPath();
    ctx.arc(p.x * width, p.y * height, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}
