import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Square,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LanguageCode, YouTubeVideo } from '../types.ts';
import { APP_I18N } from '../data/i18n.ts';
import { playTimerEndChime, speak } from '../utils/speech.ts';

interface YTPlayerInstance {
  pauseVideo?: () => void;
  playVideo?: () => void;
  mute?: () => void;
  unMute?: () => void;
  isMuted?: () => boolean;
  getCurrentTime?: () => number;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById?: (videoId: string) => void;
  destroy?: () => void;
}

interface YTGlobal {
  Player: new (
    el: HTMLElement | string,
    opts: {
      host?: string;
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: () => void;
        onStateChange?: (ev: { data: number }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
}

const SAFE_LOCK_LABELS: Record<
  LanguageCode,
  {
    safeLockBadge: string;
    play: string;
    pause: string;
    rewind10: string;
    mute: string;
    unmute: string;
    nextVideo: string;
    tapToResume: string;
  }
> = {
  en: {
    safeLockBadge: 'Safe In-App Lock · No YouTube Exit',
    play: 'Play',
    pause: 'Pause',
    rewind10: '-10s',
    mute: 'Mute',
    unmute: 'Sound',
    nextVideo: 'Next',
    tapToResume: 'Tap to resume video',
  },
  es: {
    safeLockBadge: 'Bloqueo Seguro · Sin salir a YouTube',
    play: 'Reproducir',
    pause: 'Pausa',
    rewind10: '-10s',
    mute: 'Silenciar',
    unmute: 'Sonido',
    nextVideo: 'Siguiente',
    tapToResume: 'Toca para continuar',
  },
  pt: {
    safeLockBadge: 'Trava Segura · Sem sair para o YouTube',
    play: 'Tocar',
    pause: 'Pausar',
    rewind10: '-10s',
    mute: 'Mudo',
    unmute: 'Som',
    nextVideo: 'Próximo',
    tapToResume: 'Toque para continuar',
  },
  ru: {
    safeLockBadge: 'Защита · Без перехода на YouTube',
    play: 'Играть',
    pause: 'Пауза',
    rewind10: '-10с',
    mute: 'Без звука',
    unmute: 'Звук',
    nextVideo: 'Далее',
    tapToResume: 'Нажмите, чтобы продолжить',
  },
  fr: {
    safeLockBadge: 'Verrou sûr · Sans sortie vers YouTube',
    play: 'Lire',
    pause: 'Pause',
    rewind10: '-10s',
    mute: 'Muet',
    unmute: 'Son',
    nextVideo: 'Suivant',
    tapToResume: 'Appuyez pour reprendre',
  },
  it: {
    safeLockBadge: 'Blocco Sicuro · Nessuna uscita su YouTube',
    play: 'Play',
    pause: 'Pausa',
    rewind10: '-10s',
    mute: 'Muto',
    unmute: 'Audio',
    nextVideo: 'Avanti',
    tapToResume: 'Tocca per riprendere',
  },
  ht: {
    safeLockBadge: 'Blokaj Sekirize · Pa sòti sou YouTube',
    play: 'Jwe',
    pause: 'Poz',
    rewind10: '-10s',
    mute: 'Silans',
    unmute: 'Son',
    nextVideo: 'Pwochen',
    tapToResume: 'Peze pou kontinye',
  },
};

let ytApiPromise: Promise<YTGlobal> | null = null;

function loadYouTubeIframeAPI(): Promise<YTGlobal> {
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const w = window as unknown as {
      YT?: YTGlobal;
      onYouTubeIframeAPIReady?: () => void;
    };
    if (w.YT && w.YT.Player) {
      resolve(w.YT);
      return;
    }

    const timeout = setTimeout(() => reject(new Error('YouTube API timed out')), 15000);
    w.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      if (w.YT) resolve(w.YT);
    };

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

interface RewardPlayerProps {
  video: YouTubeVideo;
  safeQueue: YouTubeVideo[];
  watchMinutes: number;
  uiLang: LanguageCode;
  onLogIssue?: (label: string, detail: string) => void;
  onUnlockSameVideo: () => void;
  onBackToPicker: () => void;
}

export function RewardPlayer({
  video,
  safeQueue,
  watchMinutes,
  uiLang,
  onLogIssue,
  onUnlockSameVideo,
  onBackToPicker,
}: RewardPlayerProps) {
  const t = APP_I18N[uiLang];
  const lockLabels = SAFE_LOCK_LABELS[uiLang];
  const totalSeconds = Math.max(60, watchMinutes * 60);
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [timeUp, setTimeUp] = useState(false);
  const [playerError, setPlayerError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isStageFullscreen, setIsStageFullscreen] = useState(false);

  // Build a safe parent-approved playlist starting with the chosen video
  // so playback seamlessly matches the EXACT parent-selected watch time even if one video is shorter!
  const playlist = useMemo(() => {
    const others = safeQueue.filter((v) => v.id !== video.id);
    return [video, ...others];
  }, [video, safeQueue]);

  const [queueIndex, setQueueIndex] = useState(0);
  const currentVideo = playlist[queueIndex] || video;

  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const timeUpRef = useRef(false);
  const queueIndexRef = useRef(0);
  const playlistRef = useRef(playlist);

  useEffect(() => {
    playlistRef.current = playlist;
  }, [playlist]);

  useEffect(() => {
    timeUpRef.current = timeUp;
  }, [timeUp]);

  useEffect(() => {
    const onFsChange = () => {
      setIsStageFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const advanceToNextSafeVideo = () => {
    if (timeUpRef.current) return;
    const list = playlistRef.current;
    const player = playerRef.current;
    if (!player) return;

    if (list.length > 1) {
      const nextIdx = (queueIndexRef.current + 1) % list.length;
      queueIndexRef.current = nextIdx;
      setQueueIndex(nextIdx);
      setPlayerError(false);
      setIsPlaying(true);
      player.loadVideoById?.(list[nextIdx].id);
    } else {
      player.seekTo?.(0, true);
      player.playVideo?.();
      setIsPlaying(true);
    }
  };

  const handleTogglePlayPause = () => {
    if (timeUp || playerError) return;
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) {
      player.pauseVideo?.();
      setIsPlaying(false);
    } else {
      player.playVideo?.();
      setIsPlaying(true);
    }
  };

  const handleRewind10 = () => {
    if (timeUp || playerError) return;
    const player = playerRef.current;
    if (!player) return;
    const cur = player.getCurrentTime?.() ?? 0;
    player.seekTo?.(Math.max(0, cur - 10), true);
  };

  const handleToggleMute = () => {
    const player = playerRef.current;
    if (!player) return;
    if (isMuted) {
      player.unMute?.();
      setIsMuted(false);
    } else {
      player.mute?.();
      setIsMuted(true);
    }
  };

  const handleToggleStageFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else if (stageWrapperRef.current?.requestFullscreen) {
      void stageWrapperRef.current.requestFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    let active = true;
    queueIndexRef.current = 0;
    setQueueIndex(0);
    setIsPlaying(true);
    speak(t.reward.title, uiLang);

    async function mountPlayer() {
      try {
        const YT = await loadYouTubeIframeAPI();
        if (!active || !containerRef.current) return;

        const host = document.createElement('div');
        host.className = 'w-full h-full pointer-events-none';
        containerRef.current.replaceChildren(host);

        playerRef.current = new YT.Player(host, {
          host: 'https://www.youtube-nocookie.com',
          videoId: video.id,
          playerVars: {
            autoplay: 1,
            controls: 0, // Hide native YouTube bar & "Watch on YouTube" escape link
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
          },
          events: {
            onReady: () => {
              if (!active) return;
              // Ensure the generated iframe itself cannot intercept taps/clicks to YouTube
              const iframe = containerRef.current?.querySelector('iframe');
              if (iframe) {
                iframe.className = 'w-full h-full pointer-events-none select-none';
                iframe.setAttribute('tabindex', '-1');
              }
              playerRef.current?.playVideo?.();
            },
            onStateChange: (ev) => {
              if (!active) return;
              // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
              if (ev.data === 1) {
                setIsPlaying(true);
              } else if (ev.data === 2) {
                setIsPlaying(false);
              } else if (ev.data === 0 && !timeUpRef.current) {
                advanceToNextSafeVideo();
              }
            },
            onError: () => {
              if (!active) return;
              const failedVid = playlistRef.current[queueIndexRef.current] || video;
              onLogIssue?.(
                'YouTube video embed blocked',
                `${failedVid.title.slice(0, 40)} (${failedVid.id})`
              );
              if (playlistRef.current.length > 1 && !timeUpRef.current) {
                advanceToNextSafeVideo();
              } else {
                setPlayerError(true);
              }
            },
          },
        });
      } catch (err) {
        if (active) {
          onLogIssue?.(
            'YouTube iframe API load failed',
            err instanceof Error ? err.message : 'timeout'
          );
          setPlayerError(true);
        }
      }
    }

    void mountPlayer();

    return () => {
      active = false;
      try {
        playerRef.current?.pauseVideo?.();
        playerRef.current?.destroy?.();
      } catch {
        // ignore
      }
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.id]);

  // Strict countdown timer with hard pause at 00:00
  useEffect(() => {
    if (timeUp) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          timeUpRef.current = true;
          try {
            playerRef.current?.pauseVideo?.();
          } catch {
            // ignore
          }
          setIsPlaying(false);
          if (document.fullscreenElement) {
            void document.exitFullscreen().catch(() => {});
          }
          playTimerEndChime();
          speak(APP_I18N[uiLang].reward.timesUpSpoken, uiLang);
          setTimeUp(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeUp, uiLang]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const pct = Math.max(0, Math.min(100, (secondsLeft / totalSeconds) * 100));

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-3 sm:py-6">
      {/* Compact Header strip — optimized for cellphone height */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 pb-3 sm:pb-4 border-b border-slate-200">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-xs sm:text-sm font-semibold text-emerald-700">{t.reward.title}</p>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-800 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-md">
              <ShieldCheck className="w-3 h-3 text-sky-600" />
              <span>{lockLabels.safeLockBadge}</span>
            </span>
          </div>
          <h1 className="mt-0.5 font-display text-lg sm:text-2xl font-extrabold text-slate-900 truncate">
            {currentVideo.title}
          </h1>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-white border border-slate-200 rounded-xl">
            <Clock className={`w-4 h-4 sm:w-5 sm:h-5 ${secondsLeft <= 30 ? 'text-rose-600' : 'text-sky-600'}`} />
            <span className="font-mono text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              try {
                playerRef.current?.pauseVideo?.();
              } catch {
                // ignore
              }
              onBackToPicker();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>{t.reward.finishEarly}</span>
          </button>
        </div>
      </div>

      {/* Smooth time progress bar */}
      <div className="mt-3 h-1.5 sm:h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-1000 ${
            secondsLeft <= 30 ? 'bg-rose-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Locked In-App Video Player Wrapper (Fullscreen keeps the YouTube escape shield & controls active!) */}
      <div
        ref={stageWrapperRef}
        className={`mt-3 sm:mt-4 bg-slate-950 rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm border border-slate-200 flex flex-col ${
          isStageFullscreen ? 'rounded-none border-0 justify-center h-screen w-screen' : ''
        }`}
      >
        {/* 16:9 YouTube Player Stage with full click-shield preventing YouTube app/site navigation */}
        <div className="relative aspect-video w-full bg-slate-950 overflow-hidden select-none">
          <div ref={containerRef} className="w-full h-full pointer-events-none" />

          {/* Protective Click-Shield Overlay: blocks ALL taps on YouTube logo, title, channel link, or "Watch on YouTube" */}
          {!playerError && !timeUp && (
            <button
              type="button"
              onClick={handleTogglePlayPause}
              aria-label={isPlaying ? lockLabels.pause : lockLabels.play}
              className="absolute inset-0 z-20 w-full h-full bg-transparent cursor-pointer flex items-center justify-center focus-visible:outline-none"
            >
              {!isPlaying && (
                <div className="flex flex-col items-center gap-2 bg-slate-950/75 backdrop-blur-xs px-6 py-4 rounded-2xl border border-white/15 text-white animate-pop">
                  <div className="w-12 h-12 rounded-full bg-sky-600 flex items-center justify-center shadow-lg">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold">{lockLabels.tapToResume}</span>
                </div>
              )}
            </button>
          )}

          {/* Fullscreen live countdown badge so timer stays visible in fullscreen too */}
          {isStageFullscreen && !timeUp && (
            <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/15 text-white font-mono text-sm font-bold tabular-nums pointer-events-none">
              <Clock className="w-4 h-4 text-sky-400" />
              <span>
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
            </div>
          )}

          {playerError && !timeUp && (
            <div className="absolute inset-0 z-30 bg-slate-900 flex flex-col items-center justify-center p-5 text-center text-white">
              <Tv className="w-9 h-9 text-slate-400 mb-2.5" />
              <p className="font-display text-lg sm:text-xl font-bold">{t.reward.embedErrorTitle}</p>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-md">{t.reward.embedErrorBody}</p>
              <button
                type="button"
                onClick={onBackToPicker}
                className="mt-4 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl cursor-pointer"
              >
                {t.reward.pickAnotherVideo}
              </button>
            </div>
          )}

          {/* Hard Pause Time's Up Gate */}
          {timeUp && (
            <div className="absolute inset-0 z-40 bg-slate-950/92 backdrop-blur-sm flex flex-col items-center justify-center p-5 text-center text-white animate-pop">
              <Clock className="w-10 h-10 sm:w-12 sm:h-12 text-amber-400 mb-2.5" />
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold">
                {t.reward.timesUpTitle}
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-300 max-w-md">
                {t.reward.timesUpSubtitle}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onUnlockSameVideo}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white text-sm sm:text-base font-display font-bold rounded-2xl cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>{t.reward.playAgainSameVideo}</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToPicker}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white text-slate-900 hover:bg-slate-100 text-sm sm:text-base font-display font-bold rounded-2xl cursor-pointer whitespace-nowrap"
                >
                  <span>{t.reward.pickAnotherVideo}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Custom Safe In-App Control Bar (zero YouTube outbound links!) */}
        {!timeUp && !playerError && (
          <div className="bg-slate-900 px-3 sm:px-4 py-2.5 border-t border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleTogglePlayPause}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold text-slate-950 bg-white hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{isPlaying ? lockLabels.pause : lockLabels.play}</span>
              </button>

              <button
                type="button"
                onClick={handleRewind10}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs sm:text-sm font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{lockLabels.rewind10}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs sm:text-sm font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                <span className="hidden sm:inline">
                  {isMuted ? lockLabels.unmute : lockLabels.mute}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {playlist.length > 1 && (
                <button
                  type="button"
                  onClick={advanceToNextSafeVideo}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <SkipForward className="w-4 h-4" />
                  <span>{lockLabels.nextVideo}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleToggleStageFullscreen}
                aria-label={isStageFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                className="p-2 text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                {isStageFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
