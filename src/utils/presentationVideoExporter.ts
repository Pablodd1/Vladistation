import type { LanguageCode } from '../types.ts';
import type { HeroVideoScene } from '../data/heroPresentation.ts';

export interface ExportVideoOptions {
  scenes: HeroVideoScene[];
  uiLang: LanguageCode;
  logoSrc: string;
  endCardHeadline: string;
  endCardSubline: string;
  onProgress?: (percent: number, stageLabel: string) => void;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function getActAccent(act: HeroVideoScene['act']): string {
  if (act === 'problem') return '#fb7185'; // soft rose
  if (act === 'solution') return '#38bdf8'; // sky
  if (act === 'result') return '#34d399'; // emerald
  return '#38bdf8';
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  progress01: number,
  kenBurns: HeroVideoScene['kenBurns'],
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const t = Math.max(0, Math.min(1, progress01));
  let zoom = 1.03 + t * 0.06;
  let offsetX = 0;

  if (kenBurns === 'zoom-in-left') {
    offsetX = -t * 28;
  } else if (kenBurns === 'zoom-in-right') {
    offsetX = t * 28;
  } else if (kenBurns === 'pan-right') {
    zoom = 1.08;
    offsetX = -26 + t * 52;
  } else {
    zoom = 1.1 - t * 0.06;
  }

  const imgAspect = img.width / img.height;
  const canvasAspect = canvasW / canvasH;
  let drawW = canvasW * zoom;
  let drawH = canvasH * zoom;
  if (imgAspect > canvasAspect) {
    drawH = canvasH * zoom;
    drawW = drawH * imgAspect;
  } else {
    drawW = canvasW * zoom;
    drawH = drawW / imgAspect;
  }
  const dx = (canvasW - drawW) / 2 + offsetX;
  const dy = (canvasH - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function drawAnimatedHud(
  ctx: CanvasRenderingContext2D,
  scene: HeroVideoScene,
  p: number
) {
  const accent = getActAccent(scene.act);
  const boxW = 390;
  const boxH = 124;
  const x = 1280 - boxW - 44;
  const y = 84;

  ctx.save();
  drawRoundedRect(ctx, x, y, boxW, boxH, 16);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.stroke();

  // Act label inside HUD
  ctx.fillStyle = accent;
  ctx.font = '700 15px system-ui, -apple-system, sans-serif';
  ctx.fillText(scene.actLabel.toUpperCase(), x + 20, y + 30);

  // Dynamic live telemetry line
  let dynamicLine = scene.hudLine1;
  if (scene.hudType === 'exercise_reps') {
    const rep = Math.min(5, Math.max(1, Math.floor(p * 5.6) + 1));
    dynamicLine = `${scene.hudLine1.split('·')[0].trim()} · ${rep} / 5`;
  } else if (scene.hudType === 'asl_match') {
    const pct = Math.min(100, Math.round(p * 115));
    dynamicLine = `${scene.hudLine1.split('·')[0].trim()} · ${pct}%`;
  } else if (scene.hudType === 'safe_timer') {
    const secLeft = Math.max(0, Math.round(300 - p * 300));
    const mm = String(Math.floor(secLeft / 60)).padStart(2, '0');
    const ss = String(secLeft % 60).padStart(2, '0');
    dynamicLine = `${mm}:${ss} · ${scene.hudLine1.split('·')[0].trim()}`;
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px system-ui, -apple-system, sans-serif';
  ctx.fillText(dynamicLine.slice(0, 38), x + 20, y + 60);

  ctx.fillStyle = 'rgba(203, 213, 225, 0.92)';
  ctx.font = '500 14px system-ui, -apple-system, sans-serif';
  ctx.fillText(scene.hudLine2.slice(0, 48), x + 20, y + 86);

  // Clean progress bar inside HUD
  const barX = x + 20;
  const barY = y + 102;
  const barW = boxW - 40;
  drawRoundedRect(ctx, barX, barY, barW, 6, 3);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fill();

  const fillW = Math.max(10, barW * Math.min(1, p));
  drawRoundedRect(ctx, barX, barY, fillW, 6, 3);
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.restore();
}

async function fetchNarrationAudioBuffer(
  audioCtx: AudioContext,
  text: string,
  lang: LanguageCode
): Promise<AudioBuffer | null> {
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang, energy: 'excited' }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    if (arr.byteLength < 256) return null;
    return await audioCtx.decodeAudioData(arr.slice(0));
  } catch {
    return null;
  }
}

/**
 * Schedules a soft, warm marimba-like background progression underneath the narration
 * so the exported video feels lively and polished without competing with the voice.
 */
function scheduleSoftBackgroundBed(
  audioCtx: AudioContext,
  dest: AudioNode,
  totalDurationSec: number,
  startTime: number
) {
  // Warm major pentatonic arpeggio notes (C4, E4, G4, A4, D4, F4)
  const chords = [
    [261.63, 329.63, 392.0],
    [293.66, 349.23, 440.0],
    [220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66],
  ];
  const stepSec = 0.65;
  const totalSteps = Math.floor(totalDurationSec / stepSec);

  for (let i = 0; i < totalSteps; i++) {
    const t = startTime + i * stepSec;
    const chord = chords[Math.floor(i / 4) % chords.length];
    const freq = chord[i % chord.length];

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    // Very soft fade-out near the end of the video
    const endFade = i > totalSteps - 5 ? (totalSteps - i) / 5 : 1;
    const peak = 0.032 * endFade;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + 0.58);
  }
}

export async function exportNarratedPresentationVideo({
  scenes,
  uiLang,
  logoSrc,
  endCardHeadline,
  endCardSubline,
  onProgress,
}: ExportVideoOptions): Promise<void> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording is not supported in this browser.');
  }

  onProgress?.(4, 'Loading visuals & AI voiceover…');

  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  const audioCtx = AudioCtor ? new AudioCtor() : null;
  if (audioCtx && audioCtx.state === 'suspended') {
    await audioCtx.resume().catch(() => {});
  }

  const [loadedImages, logoImg, voiceBuffers] = await Promise.all([
    Promise.all(scenes.map((s) => loadImg(s.imageSrc).catch(() => null))),
    loadImg(logoSrc).catch(() => null),
    audioCtx
      ? Promise.all(
          scenes.map((s) => fetchNarrationAudioBuffer(audioCtx, s.narration, uiLang))
        )
      : Promise.resolve(scenes.map(() => null)),
  ]);

  // Compute exact timeline so no spoken sentence is ever clipped
  const timeline: Array<{
    sceneIndex: number;
    startMs: number;
    durationMs: number;
    voiceBuffer: AudioBuffer | null;
  }> = [];

  let cursorMs = 0;
  for (let i = 0; i < scenes.length; i++) {
    const buf = voiceBuffers[i];
    const durMs = buf
      ? Math.max(4600, Math.ceil(buf.duration * 1000) + 850)
      : 4600;
    timeline.push({
      sceneIndex: i,
      startMs: cursorMs,
      durationMs: durMs,
      voiceBuffer: buf,
    });
    cursorMs += durMs;
  }

  const endCardDurationMs = 3200;
  const totalMs = cursorMs + endCardDurationMs;

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    if (audioCtx) void audioCtx.close();
    throw new Error('Could not initialize video canvas.');
  }

  const videoStream = canvas.captureStream(30);
  const combinedTracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];

  let audioDest: MediaStreamAudioDestinationNode | null = null;
  if (audioCtx) {
    audioDest = audioCtx.createMediaStreamDestination();
    combinedTracks.push(...audioDest.stream.getAudioTracks());
  }

  const combinedStream = new MediaStream(combinedTracks);
  const preferredMimes = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const mimeType =
    preferredMimes.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 4_800_000,
    audioBitsPerSecond: 128_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const donePromise = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
  });

  recorder.start(250);

  // Schedule synchronized AI voiceovers + soft background melody
  if (audioCtx && audioDest) {
    const baseAudioTime = audioCtx.currentTime + 0.08;
    scheduleSoftBackgroundBed(audioCtx, audioDest, totalMs / 1000, baseAudioTime);

    for (const seg of timeline) {
      if (!seg.voiceBuffer) continue;
      const src = audioCtx.createBufferSource();
      src.buffer = seg.voiceBuffer;
      const gain = audioCtx.createGain();
      gain.gain.value = 1.0;
      src.connect(gain);
      gain.connect(audioDest);
      src.start(baseAudioTime + seg.startMs / 1000 + 0.28);
    }
  }

  const startTs = performance.now();
  const fadeMs = 520;

  await new Promise<void>((resolve) => {
    const drawFrame = (now: number) => {
      const elapsed = now - startTs;
      if (elapsed >= totalMs) {
        onProgress?.(99, 'Finalizing video file…');
        resolve();
        return;
      }

      const overallPct = Math.min(98, Math.max(8, Math.round(8 + (elapsed / totalMs) * 90)));

      if (elapsed < cursorMs) {
        // Find active scene segment
        let segIdx = 0;
        for (let i = 0; i < timeline.length; i++) {
          if (elapsed >= timeline[i].startMs) segIdx = i;
        }
        const seg = timeline[segIdx];
        const sceneElapsed = elapsed - seg.startMs;
        const p = Math.max(0, Math.min(1, sceneElapsed / seg.durationMs));
        const scene = scenes[seg.sceneIndex];
        const img = loadedImages[seg.sceneIndex];
        const prevImg = segIdx > 0 ? loadedImages[segIdx - 1] : null;
        const prevScene = segIdx > 0 ? scenes[segIdx - 1] : null;

        onProgress?.(overallPct, `Recording ${segIdx + 1}/${scenes.length} · ${scene.shortChapter}`);

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 1280, 720);

        // Smooth crossfade from previous scene during first 520ms
        if (prevImg && prevScene && sceneElapsed < fadeMs) {
          drawCoverImage(ctx, prevImg, 1280, 720, 1, prevScene.kenBurns, 1);
          if (img) {
            drawCoverImage(ctx, img, 1280, 720, p, scene.kenBurns, sceneElapsed / fadeMs);
          }
        } else if (img) {
          drawCoverImage(ctx, img, 1280, 720, p, scene.kenBurns, 1);
        }

        // Top & bottom measured scrims for crisp contrast
        const topGrad = ctx.createLinearGradient(0, 0, 0, 120);
        topGrad.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
        topGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, 0, 1280, 120);

        const bottomGrad = ctx.createLinearGradient(0, 320, 0, 720);
        bottomGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
        bottomGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.62)');
        bottomGrad.addColorStop(1, 'rgba(15, 23, 42, 0.94)');
        ctx.fillStyle = bottomGrad;
        ctx.fillRect(0, 320, 1280, 400);

        // Top-left brand mark
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.font = '800 22px system-ui, -apple-system, sans-serif';
        ctx.fillText('VLADISTATION KIDS', 48, 48);

        // Top-right chapter label
        const accent = getActAccent(scene.act);
        ctx.fillStyle = accent;
        ctx.font = '700 19px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(scene.chapter, 1236, 48);
        ctx.textAlign = 'left';

        // Animated live HUD overlay (top-right below header)
        drawAnimatedHud(ctx, scene, p);

        // Bottom wrapped title & caption
        ctx.fillStyle = accent;
        ctx.font = '700 20px system-ui, -apple-system, sans-serif';
        ctx.fillText(scene.metricText, 48, 515);

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 42px system-ui, -apple-system, sans-serif';
        const titleLines = wrapLines(ctx, scene.title, 1140, 2);
        let textY = 564;
        for (const line of titleLines) {
          ctx.fillText(line, 48, textY);
          textY += 48;
        }

        ctx.fillStyle = 'rgba(226, 232, 240, 0.96)';
        ctx.font = '500 22px system-ui, -apple-system, sans-serif';
        const capLines = wrapLines(ctx, scene.caption, 1120, 2);
        let capY = textY + 4;
        for (const line of capLines) {
          ctx.fillText(line, 48, capY);
          capY += 30;
        }

        // 6-segment chapter progress bar at bottom
        const segGap = 10;
        const totalBarW = 1184;
        const singleW = (totalBarW - segGap * (scenes.length - 1)) / scenes.length;
        for (let i = 0; i < scenes.length; i++) {
          const bx = 48 + i * (singleW + segGap);
          drawRoundedRect(ctx, bx, 690, singleW, 6, 3);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fill();

          const segFill = i < segIdx ? 1 : i === segIdx ? p : 0;
          if (segFill > 0) {
            drawRoundedRect(ctx, bx, 690, Math.max(6, singleW * segFill), 6, 3);
            ctx.fillStyle = i === 0 ? '#fb7185' : i === scenes.length - 1 ? '#34d399' : '#38bdf8';
            ctx.fill();
          }
        }
      } else {
        // Brand End Card
        const endP = Math.min(1, (elapsed - cursorMs) / endCardDurationMs);
        onProgress?.(overallPct, 'Rendering closing card…');

        const bg = ctx.createLinearGradient(0, 0, 1280, 720);
        bg.addColorStop(0, '#0f172a');
        bg.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 1280, 720);

        ctx.save();
        ctx.globalAlpha = Math.min(1, endP * 3);

        if (logoImg) {
          ctx.save();
          drawRoundedRect(ctx, 592, 165, 96, 96, 22);
          ctx.clip();
          ctx.drawImage(logoImg, 592, 165, 96, 96);
          ctx.restore();
        }

        ctx.textAlign = 'center';
        ctx.fillStyle = '#38bdf8';
        ctx.font = '700 22px system-ui, -apple-system, sans-serif';
        ctx.fillText('VLADISTATION KIDS', 640, 305);

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 48px system-ui, -apple-system, sans-serif';
        const endLines = wrapLines(ctx, endCardHeadline, 1020, 2);
        let ey = 368;
        for (const line of endLines) {
          ctx.fillText(line, 640, ey);
          ey += 56;
        }

        ctx.fillStyle = 'rgba(226, 232, 240, 0.92)';
        ctx.font = '500 26px system-ui, -apple-system, sans-serif';
        ctx.fillText(endCardSubline, 640, ey + 24);

        ctx.fillStyle = '#34d399';
        ctx.font = '700 24px system-ui, -apple-system, sans-serif';
        ctx.fillText('vladistation.com', 640, ey + 78);

        ctx.textAlign = 'left';
        ctx.restore();
      }

      requestAnimationFrame(drawFrame);
    };

    requestAnimationFrame(drawFrame);
  });

  recorder.stop();
  const blob = await donePromise;
  if (audioCtx) {
    void audioCtx.close().catch(() => {});
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vladistation-kids-presentation-${uiLang}.webm`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
