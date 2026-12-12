import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { LanguageCode } from '../types.ts';
import {
  getHeroVideoScenes,
  LANDING_STORY_I18N,
  type HeroVideoScene,
} from '../data/heroPresentation.ts';
import { speak, stopSpeaking, unlockAudio } from '../utils/speech.ts';

interface HeroVideoPresentationProps {
  uiLang: LanguageCode;
}

function getKenBurnsTransform(
  kind: HeroVideoScene['kenBurns'],
  progress01: number
): string {
  const t = Math.max(0, Math.min(1, progress01));
  if (kind === 'zoom-in-left') {
    const scale = 1.02 + t * 0.08;
    const tx = -t * 1.6;
    return `scale(${scale.toFixed(4)}) translate3d(${tx.toFixed(2)}%, 0, 0)`;
  }
  if (kind === 'zoom-in-right') {
    const scale = 1.02 + t * 0.08;
    const tx = t * 1.6;
    return `scale(${scale.toFixed(4)}) translate3d(${tx.toFixed(2)}%, 0, 0)`;
  }
  if (kind === 'pan-right') {
    const scale = 1.08;
    const tx = -2 + t * 4;
    return `scale(${scale}) translate3d(${tx.toFixed(2)}%, 0, 0)`;
  }
  const scale = 1.1 - t * 0.08;
  return `scale(${scale.toFixed(4)}) translate3d(0, 0, 0)`;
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

export function HeroVideoPresentation({ uiLang }: HeroVideoPresentationProps) {
  const copy = LANDING_STORY_I18N[uiLang];
  const scenes = useMemo(() => getHeroVideoScenes(uiLang), [uiLang]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [sceneProgress, setSceneProgress] = useState(0); // 0..1 within active scene
  const [isPlaying, setIsPlaying] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [exportingHd, setExportingHd] = useState(false);

  const lastTickRef = useRef<number>(0);
  const voiceEnabledRef = useRef(voiceEnabled);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  const activeScene = scenes[activeIndex] || scenes[0];

  // Speak active scene narration whenever voiceover is turned on and scene changes
  useEffect(() => {
    if (!voiceEnabled || !isPlaying) return;
    speak(activeScene.narration, uiLang, 'excited');
    return () => {
      stopSpeaking();
    };
  }, [voiceEnabled, isPlaying, activeIndex, activeScene.narration, uiLang]);

  // Smooth requestAnimationFrame presentation timeline (compositor-only transforms)
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    lastTickRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(100, Math.max(0, now - lastTickRef.current));
      lastTickRef.current = now;
      const duration = scenes[activeIndex]?.durationMs || 7000;

      setSceneProgress((prev) => {
        const next = prev + dt / duration;
        if (next >= 1) {
          setActiveIndex((idx) => (idx + 1) % scenes.length);
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, activeIndex, scenes]);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (!next) stopSpeaking();
      return next;
    });
  };

  const handleToggleVoice = () => {
    unlockAudio();
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeaking();
      } else {
        setIsPlaying(true);
      }
      return next;
    });
  };

  const handleSelectScene = (idx: number) => {
    setActiveIndex(idx);
    setSceneProgress(0);
    setIsPlaying(true);
  };

  const handleReplay = () => {
    setActiveIndex(0);
    setSceneProgress(0);
    setIsPlaying(true);
  };

  // Export a real 1280x720 HD WebM promo clip directly in the browser for sharing
  const handleDownloadHdVideo = useCallback(async () => {
    if (exportingHd || typeof MediaRecorder === 'undefined') return;
    setExportingHd(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const loadedImages = await Promise.all(
        scenes.map((s) => loadImg(s.imageSrc).catch(() => null))
      );

      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 4_500_000,
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
      });

      recorder.start();

      // Render 4 scenes × 3.5s = 14s crisp 720p HD promo clip
      const sceneMs = 3500;
      const totalMs = sceneMs * scenes.length;
      const startTs = performance.now();

      await new Promise<void>((resolve) => {
        const drawFrame = (now: number) => {
          const elapsed = now - startTs;
          if (elapsed >= totalMs) {
            resolve();
            return;
          }
          const idx = Math.min(scenes.length - 1, Math.floor(elapsed / sceneMs));
          const p = (elapsed % sceneMs) / sceneMs;
          const scene = scenes[idx];
          const img = loadedImages[idx];

          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, 1280, 720);

          if (img) {
            const zoom = 1.03 + p * 0.07;
            const imgAspect = img.width / img.height;
            const canvasAspect = 1280 / 720;
            let drawW = 1280 * zoom;
            let drawH = 720 * zoom;
            if (imgAspect > canvasAspect) {
              drawH = 720 * zoom;
              drawW = drawH * imgAspect;
            } else {
              drawW = 1280 * zoom;
              drawH = drawW / imgAspect;
            }
            const dx = (1280 - drawW) / 2 + (idx % 2 === 0 ? -p * 24 : p * 24);
            const dy = (720 - drawH) / 2;
            ctx.drawImage(img, dx, dy, drawW, drawH);
          }

          // Bottom editorial gradient scrim
          const grad = ctx.createLinearGradient(0, 320, 0, 720);
          grad.addColorStop(0, 'rgba(15, 23, 42, 0)');
          grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.55)');
          grad.addColorStop(1, 'rgba(15, 23, 42, 0.92)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 320, 1280, 400);

          // Top brand watermark
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.font = '700 22px system-ui, -apple-system, sans-serif';
          ctx.fillText('VLADISTATION KIDS', 48, 54);
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.font = '600 18px system-ui, -apple-system, sans-serif';
          ctx.fillText(scene.chapter, 1080, 54);

          // Scene metric & headline
          ctx.fillStyle = '#38bdf8';
          ctx.font = '700 20px system-ui, -apple-system, sans-serif';
          ctx.fillText(scene.metricText, 48, 560);

          ctx.fillStyle = '#ffffff';
          ctx.font = '800 44px system-ui, -apple-system, sans-serif';
          ctx.fillText(scene.title, 48, 614);

          ctx.fillStyle = 'rgba(226, 232, 240, 0.95)';
          ctx.font = '500 24px system-ui, -apple-system, sans-serif';
          ctx.fillText(scene.caption, 48, 658);

          // Progress bar
          ctx.fillStyle = 'rgba(255,255,255,0.25)';
          ctx.fillRect(48, 686, 1184, 6);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(48, 686, 1184 * (elapsed / totalMs), 6);

          requestAnimationFrame(drawFrame);
        };
        requestAnimationFrame(drawFrame);
      });

      recorder.stop();
      const blob = await donePromise;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vladistation-kids-hd-${uiLang}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExportingHd(false);
    }
  }, [exportingHd, scenes, uiLang]);

  const totalSec = Math.round(scenes.reduce((sum, s) => sum + s.durationMs, 0) / 1000);
  const currentSec = Math.min(
    totalSec,
    Math.floor(
      (activeIndex * (activeScene.durationMs / 1000)) +
        sceneProgress * (activeScene.durationMs / 1000)
    )
  );

  return (
    <div className="bg-slate-950 rounded-3xl overflow-hidden border border-slate-200 shadow-sm flex flex-col">
      {/* 16:9 HD Presentation Viewport */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-900 select-none">
        {scenes.map((scene, idx) => {
          const isActive = idx === activeIndex;
          const broken = Boolean(failedImages[scene.id]);
          const transformStyle = isActive
            ? getKenBurnsTransform(scene.kenBurns, sceneProgress)
            : 'scale(1.04) translate3d(0, 0, 0)';

          return (
            <div
              key={scene.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {!broken ? (
                <img
                  src={scene.imageSrc}
                  alt={scene.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((prev) => ({ ...prev, [scene.id]: true }))}
                  className="w-full h-full object-cover will-change-transform"
                  style={{ transform: transformStyle }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 via-sky-900 to-slate-950 flex items-center justify-center p-8 text-center">
                  <p className="font-display text-2xl font-bold text-white">{scene.title}</p>
                </div>
              )}
            </div>
          );
        })}

        {/* Measured contrast scrim for crisp WCAG AA readability */}
        <div
          className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-t from-slate-950/92 via-slate-950/30 to-slate-950/25"
          aria-hidden="true"
        />

        {/* Top subtle presentation metadata bar */}
        <div className="absolute top-0 inset-x-0 z-30 px-3 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between text-[11px] sm:text-xs font-medium text-white/90">
          <span className="tracking-wide truncate">
            {copy.videoLabel}
            <span className="mx-1.5 sm:mx-2 text-white/50" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums text-white/80">
              0:{String(currentSec).padStart(2, '0')} / 0:{String(totalSec).padStart(2, '0')}
            </span>
          </span>
          <span className="font-semibold text-sky-300 shrink-0 ml-2">{activeScene.chapter}</span>
        </div>

        {/* Bottom cinematic caption & live training callout */}
        <div className="absolute bottom-0 inset-x-0 z-30 px-3 sm:px-6 pb-2.5 sm:pb-5 pt-4 sm:pt-8">
          <p className="text-[11px] sm:text-xs font-semibold text-sky-300 tracking-wide truncate">
            {activeScene.metricText}
          </p>
          <h2 className="mt-0.5 sm:mt-1 font-display text-base sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight text-balance">
            {activeScene.title}
          </h2>
          <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-sm text-slate-200 max-w-xl leading-snug sm:leading-relaxed line-clamp-2">
            {activeScene.caption}
          </p>
        </div>
      </div>

      {/* Interactive 4-Chapter Timeline & Media Controls */}
      <div className="bg-slate-950 px-3 sm:px-5 py-2.5 sm:py-3.5 space-y-2.5 sm:space-y-3 border-t border-slate-800">
        {/* 4-segment clickable progress scrubber */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {scenes.map((scene, idx) => {
            const fillPct =
              idx < activeIndex ? 100 : idx === activeIndex ? Math.round(sceneProgress * 100) : 0;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => handleSelectScene(idx)}
                className="text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
              >
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-400 transition-[width] duration-100"
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
                <span
                  className={`mt-1 block text-[10px] sm:text-[11px] font-medium truncate transition-colors ${
                    idx === activeIndex
                      ? 'text-white font-semibold'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {scene.chapter}
                </span>
              </button>
            );
          })}
        </div>

        {/* Control strip */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 pt-0.5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-950 bg-white hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleVoice}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                voiceEnabled
                  ? 'bg-sky-600 text-white hover:bg-sky-500'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{voiceEnabled ? copy.muteAudioBtn : copy.playAudioBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay presentation"
              className="p-1.5 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={exportingHd}
            onClick={() => void handleDownloadHdVideo()}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exportingHd ? copy.renderingHdBtn : copy.downloadHdBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
