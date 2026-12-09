import type { Landmark } from '../types.ts';

interface LandmarkerResult {
  landmarks?: Landmark[][];
}

interface LandmarkerInstance {
  detectForVideo: (video: HTMLVideoElement, timestampMs: number) => LandmarkerResult;
}

interface TasksVisionModule {
  FilesetResolver: {
    forVisionTasks: (wasmPath: string) => Promise<unknown>;
  };
  PoseLandmarker: {
    createFromOptions: (vision: unknown, options: Record<string, unknown>) => Promise<LandmarkerInstance>;
  };
  HandLandmarker: {
    createFromOptions: (vision: unknown, options: Record<string, unknown>) => Promise<LandmarkerInstance>;
  };
}

let visionModulePromise: Promise<TasksVisionModule> | null = null;
let filesetPromise: Promise<unknown> | null = null;
let poseLandmarker: LandmarkerInstance | null = null;
let handLandmarker: LandmarkerInstance | null = null;
let poseLoading: Promise<LandmarkerInstance> | null = null;
let handLoading: Promise<LandmarkerInstance> | null = null;

async function getVisionModule(): Promise<TasksVisionModule> {
  if (!visionModulePromise) {
    const moduleUrl = '/vendor/tasks-vision/vision_bundle.mjs';
    visionModulePromise = import(/* @vite-ignore */ moduleUrl) as Promise<TasksVisionModule>;
  }
  return visionModulePromise;
}

async function getFileset(): Promise<unknown> {
  if (!filesetPromise) {
    const mod = await getVisionModule();
    filesetPromise = mod.FilesetResolver.forVisionTasks('/vendor/tasks-vision/wasm');
  }
  return filesetPromise;
}

export async function ensurePoseLandmarker(): Promise<LandmarkerInstance> {
  if (poseLandmarker) return poseLandmarker;
  if (poseLoading) return poseLoading;

  poseLoading = (async () => {
    const [mod, vision] = await Promise.all([getVisionModule(), getFileset()]);
    const makeOpts = (delegate: 'GPU' | 'CPU') => ({
      baseOptions: {
        modelAssetPath: '/models/pose_landmarker_lite.task',
        delegate,
      },
      runningMode: 'VIDEO',
      numPoses: 1,
    });
    try {
      poseLandmarker = await mod.PoseLandmarker.createFromOptions(vision, makeOpts('GPU'));
    } catch {
      poseLandmarker = await mod.PoseLandmarker.createFromOptions(vision, makeOpts('CPU'));
    }
    return poseLandmarker;
  })();

  return poseLoading;
}

export async function ensureHandLandmarker(): Promise<LandmarkerInstance> {
  if (handLandmarker) return handLandmarker;
  if (handLoading) return handLoading;

  handLoading = (async () => {
    const [mod, vision] = await Promise.all([getVisionModule(), getFileset()]);
    const makeOpts = (delegate: 'GPU' | 'CPU') => ({
      baseOptions: {
        modelAssetPath: '/models/hand_landmarker.task',
        delegate,
      },
      runningMode: 'VIDEO',
      numHands: 1,
    });
    try {
      handLandmarker = await mod.HandLandmarker.createFromOptions(vision, makeOpts('GPU'));
    } catch {
      handLandmarker = await mod.HandLandmarker.createFromOptions(vision, makeOpts('CPU'));
    }
    return handLandmarker;
  })();

  return handLoading;
}

let lastPoseTs = 0;
let lastHandTs = 0;

export function detectPoseFrame(video: HTMLVideoElement, timestampMs: number): Landmark[] | null {
  if (!poseLandmarker || video.readyState < 2) return null;
  try {
    const ts = Math.max(lastPoseTs + 1, Math.round(timestampMs));
    lastPoseTs = ts;
    const result = poseLandmarker.detectForVideo(video, ts);
    return result.landmarks?.[0] ?? null;
  } catch {
    return null;
  }
}

export function detectHandFrame(video: HTMLVideoElement, timestampMs: number): Landmark[] | null {
  if (!handLandmarker || video.readyState < 2) return null;
  try {
    const ts = Math.max(lastHandTs + 1, Math.round(timestampMs));
    lastHandTs = ts;
    const result = handLandmarker.detectForVideo(video, ts);
    return result.landmarks?.[0] ?? null;
  } catch {
    return null;
  }
}
