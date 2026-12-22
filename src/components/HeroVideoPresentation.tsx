import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { LanguageCode } from '../types.ts';
import {
  getHeroVideoScenes,
  LANDING_STORY_I18N,
  type HeroVideoScene,
} from '../data/heroPresentation.ts';
import { speakAndWait, stopSpeaking, unlockAudio } from '../utils/speech.ts';
import { exportNarratedPresentationVideo } from '../utils/presentationVideoExporter.ts';
import vladistationLogo from '../assets/images/vladistation_logo_1796684326983.jpg';

interface HeroVideoPresentationProps {
  uiLang: LanguageCode;
  cinemaOpen?: boolean;
  onOpenCinema?: () => void;
  onCloseCinema?: () => void;
  startNarratedNonce?: number;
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

function getActAccentClasses(act: HeroVideoScene['act']) {
  if (act === 'problem') {
    return {
      text: 'text-rose-300',
      bar: 'bg-rose-400',
      border: 'border-rose-400/35',
    };
  }
  if (act === 'result') {
    return {
      text: 'text-emerald-300',
      bar: 'bg-emerald-400',
      border: 'border-emerald-400/35',
    };
  }
  return {
    text: 'text-sky-300',
    bar: 'bg-sky-400',
    border: 'border-sky-400/35',
  };
}

function LiveSceneHud({
  scene,
  progress,
  compact,
}: {
  scene: HeroVideoScene;
  progress: number;
  compact?: boolean;
}) {
  const accent = getActAccentClasses(scene.act);
  const pct = Math.min(100, Math.max(4, Math.round(progress * 100)));

  let dynamicTitle = scene.hudLine1;
  if (scene.hudType === 'exercise_reps') {
    const rep = Math.min(5, Math.max(1, Math.floor(progress * 5.6) + 1));
    dynamicTitle = `${scene.hudLine1.split('·')[0].trim()} · ${rep} / 5`;
  } else if (scene.hudType === 'asl_match') {
    const matchPct = Math.min(100, Math.round(progress * 115));
    dynamicTitle = `${scene.hudLine1.split('·')[0].trim()} · ${matchPct}%`;
  } else if (scene.hudType === 'safe_timer') {
    const secLeft = Math.max(0, Math.round(300 - progress * 300));
    const mm = String(Math.floor(secLeft / 60)).padStart(2, '0');
    const ss = String(secLeft % 60).padStart(2, '0');
    dynamicTitle = `${mm}:${ss} · ${scene.hudLine1.split('·')[0].trim()}`;
  }

  return (
    <div
      className={`hidden sm:block absolute top-11 sm:top-12 right-3 sm:right-5 z-30 bg-slate-950/80 backdrop-blur-sm border ${accent.border} rounded-xl text-left pointer-events-none ${
        compact ? 'w-56 px-3 py-2.5' : 'w-72 px-4 py-3'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[10px] font-bold tracking-wide ${accent.text} truncate`}>
          {scene.actLabel}
        </span>
        {scene.hudType === 'safe_timer' && (
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
        )}
      </div>
      <p
        className={`mt-1 font-display font-bold text-white leading-snug tabular-nums truncate ${
          compact ? 'text-xs' : 'text-sm'
        }`}
      >
        {dynamicTitle}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-300 leading-snug truncate">{scene.hudLine2}</p>
      <div className="mt-2 h-1 w-full bg-white/15 rounded-full overflow-hidden">
        <div
          className={`h-full ${accent.bar} transition-[width] duration-100`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function HeroVideoPresentation({
  uiLang,
  cinemaOpen: controlledCinemaOpen,
  onOpenCinema,
  onCloseCinema,
  startNarratedNonce = 0,
}: HeroVideoPresentationProps) {
  const copy = LANDING_STORY_I18N[uiLang];
  const scenes = useMemo(() => getHeroVideoScenes(uiLang), [uiLang]);

  const [internalCinemaOpen, setInternalCinemaOpen] = useState(false);
  const isCinema = controlledCinemaOpen ?? internalCinemaOpen;

  const [activeIndex, setActiveIndex] = useState(0);
  const [sceneProgress, setSceneProgress] = useState(0); // 0..1 within active scene
  const [isPlaying, setIsPlaying] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [exportingHd, setExportingHd] = useState(false);
  const [exportPct, setExportPct] = useState(0);
  const [exportStage, setExportStage] = useState('');
  const [exportError, setExportError] = useState<string | null>(null);

  const lastTickRef = useRef<number>(0);
  const voiceEnabledRef = useRef(voiceEnabled);
  const narrationDoneRef = useRef(false);
  const prevNonceRef = useRef(startNarratedNonce);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  // Triggered when parent clicks "Watch Video Presentation (0:45)" button
  useEffect(() => {
    if (startNarratedNonce === prevNonceRef.current) return;
    prevNonceRef.current = startNarratedNonce;
    unlockAudio();
    setActiveIndex(0);
    setSceneProgress(0);
    setIsPlaying(true);
    setVoiceEnabled(true);
  }, [startNarratedNonce]);

  const openCinema = () => {
    if (onOpenCinema) onOpenCinema();
    else setInternalCinemaOpen(true);
  };

  const closeCinema = useCallback(() => {
    if (onCloseCinema) onCloseCinema();
    else setInternalCinemaOpen(false);
  }, [onCloseCinema]);

  // Close Cinema Modal on Escape
  useEffect(() => {
    if (!isCinema) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCinema();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCinema, closeCinema]);

  const activeScene = scenes[activeIndex] || scenes[0];

  // Voiceover synced playback: never cuts off the narrator mid-sentence
  useEffect(() => {
    if (!voiceEnabled || !isPlaying) return;
    let cancelled = false;
    narrationDoneRef.current = false;

    void speakAndWait(activeScene.narration, uiLang, 20000, 'excited').then(() => {
      if (cancelled) return;
      narrationDoneRef.current = true;
      window.setTimeout(() => {
        if (cancelled) return;
        setActiveIndex((idx) => (idx + 1) % scenes.length);
        setSceneProgress(0);
      }, 420);
    });

    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [voiceEnabled, isPlaying, activeIndex, activeScene.narration, uiLang, scenes.length]);

  // Smooth requestAnimationFrame visual timeline
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    lastTickRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(100, Math.max(0, now - lastTickRef.current));
      lastTickRef.current = now;
      const duration = scenes[activeIndex]?.durationMs || 7400;

      setSceneProgress((prev) => {
        const next = prev + dt / duration;
        if (voiceEnabledRef.current) {
          // While voiceover is speaking, hold cleanly at 96% until narration finishes
          return Math.min(0.96, next);
        }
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
    stopSpeaking();
    setActiveIndex(idx);
    setSceneProgress(0);
    setIsPlaying(true);
  };

  const handleStepScene = (delta: number) => {
    stopSpeaking();
    setActiveIndex((idx) => (idx + delta + scenes.length) % scenes.length);
    setSceneProgress(0);
    setIsPlaying(true);
  };

  const handleReplay = () => {
    stopSpeaking();
    setActiveIndex(0);
    setSceneProgress(0);
    setIsPlaying(true);
  };

  const handleDownloadHdVideo = useCallback(async () => {
    if (exportingHd) return;
    setExportError(null);
    setExportingHd(true);
    setExportPct(2);
    setExportStage(copy.renderingHdBtn);
    // Pause live audio so narration doesn't overlap while preparing export
    stopSpeaking();
    try {
      await exportNarratedPresentationVideo({
        scenes,
        uiLang,
        logoSrc: vladistationLogo,
        endCardHeadline: copy.endCardHeadline,
        endCardSubline: copy.endCardSubline,
        onProgress: (pct, label) => {
          setExportPct(pct);
          setExportStage(label);
        },
      });
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Unable to export HD video in this browser.'
      );
    } finally {
      setExportingHd(false);
      setExportPct(0);
      setExportStage('');
    }
  }, [exportingHd, scenes, uiLang, copy.endCardHeadline, copy.endCardSubline, copy.renderingHdBtn]);

  const totalSec = Math.round(scenes.reduce((sum, s) => sum + s.durationMs, 0) / 1000);
  const elapsedBeforeCurrent = scenes
    .slice(0, activeIndex)
    .reduce((sum, s) => sum + s.durationMs, 0);
  const currentSec = Math.min(
    totalSec,
    Math.floor((elapsedBeforeCurrent + sceneProgress * activeScene.durationMs) / 1000)
  );
  const activeAccent = getActAccentClasses(activeScene.act);

  const renderPlayerBody = (cinemaView: boolean) => (
    <div
      className={`bg-slate-950 overflow-hidden flex flex-col ${
        cinemaView
          ? 'rounded-2xl sm:rounded-3xl border border-slate-700/80 shadow-2xl w-full'
          : 'rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm'
      }`}
    >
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
          className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-slate-950/45"
          aria-hidden="true"
        />

        {/* Top subtle presentation metadata bar */}
        <div className="absolute top-0 inset-x-0 z-30 px-3 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between text-[11px] sm:text-xs font-medium text-white/90">
          <span className="tracking-wide truncate">
            {copy.videoLabel}
            <span className="mx-1.5 sm:mx-2 text-white/45" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums text-white/85">
              0:{String(currentSec).padStart(2, '0')} / 0:{String(totalSec).padStart(2, '0')}
            </span>
          </span>

          <div className="flex items-center gap-2 shrink-0 ml-2">
            <span className={`font-semibold ${activeAccent.text}`}>{activeScene.chapter}</span>
            {cinemaView && (
              <button
                type="button"
                onClick={closeCinema}
                aria-label={copy.closeCinemaBtn}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live animated HUD illustrating the exact problem or active step */}
        <LiveSceneHud scene={activeScene} progress={sceneProgress} compact={!cinemaView} />

        {/* Bottom cinematic caption & story copy */}
        <div
          className={`absolute bottom-0 inset-x-0 z-30 px-3 sm:px-6 ${
            cinemaView ? 'pb-4 sm:pb-7 pt-8' : 'pb-2.5 sm:pb-5 pt-4 sm:pt-8'
          }`}
        >
          <p
            className={`font-semibold tracking-wide truncate ${activeAccent.text} ${
              cinemaView ? 'text-xs sm:text-sm' : 'text-[11px] sm:text-xs'
            }`}
          >
            {activeScene.metricText}
          </p>
          <h2
            className={`mt-0.5 sm:mt-1 font-display font-extrabold text-white leading-tight text-balance ${
              cinemaView
                ? 'text-lg sm:text-3xl lg:text-4xl max-w-3xl'
                : 'text-base sm:text-2xl lg:text-[1.7rem] max-w-2xl'
            }`}
          >
            {activeScene.title}
          </h2>
          <p
            className={`mt-0.5 sm:mt-1.5 text-slate-200 leading-snug sm:leading-relaxed ${
              cinemaView
                ? 'text-xs sm:text-base max-w-2xl line-clamp-3'
                : 'text-[11px] sm:text-sm max-w-xl line-clamp-2'
            }`}
          >
            {activeScene.caption}
          </p>
        </div>
      </div>

      {/* Interactive 6-Chapter Story Timeline & Media Controls */}
      <div className="bg-slate-950 px-3 sm:px-5 py-2.5 sm:py-3.5 space-y-2.5 sm:space-y-3 border-t border-slate-800">
        {/* 6-segment clickable chapter scrubber (Problem -> Setup -> Move -> Hands -> Brain -> Reward) */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2">
          {scenes.map((scene, idx) => {
            const fillPct =
              idx < activeIndex ? 100 : idx === activeIndex ? Math.round(sceneProgress * 100) : 0;
            const segBarColor = getActAccentClasses(scene.act).bar;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => handleSelectScene(idx)}
                className="text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 rounded py-0.5"
              >
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${segBarColor} transition-[width] duration-100`}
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
                  {scene.shortChapter}
                </span>
              </button>
            );
          })}
        </div>

        {/* Control strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-950 bg-white hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleVoice}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
              onClick={() => handleStepScene(-1)}
              aria-label="Previous chapter"
              className="p-1.5 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => handleStepScene(1)}
              aria-label="Next chapter"
              className="p-1.5 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay presentation"
              className="p-1.5 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={exportingHd}
              onClick={() => void handleDownloadHdVideo()}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 disabled:opacity-70 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="tabular-nums">
                {exportingHd ? `${exportStage || copy.renderingHdBtn} ${exportPct}%` : copy.downloadHdBtn}
              </span>
            </button>

            {!cinemaView && (
              <button
                type="button"
                onClick={openCinema}
                aria-label={copy.cinemaBtn}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{copy.cinemaBtn}</span>
              </button>
            )}
          </div>
        </div>

        {exportError && (
          <p className="text-xs text-rose-300 font-medium">{exportError}</p>
        )}
      </div>
    </div>
  );

  return (
    <>
      {renderPlayerBody(false)}

      {/* Distraction-Free Full-Screen Cinema Modal */}
      {isCinema && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.videoLabel}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCinema();
          }}
        >
          <div className="w-full max-w-5xl my-auto">
            {renderPlayerBody(true)}
          </div>
        </div>
      )}
    </>
  );
}
