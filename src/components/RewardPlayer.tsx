import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, RotateCcw, SkipForward, Square, Tv } from 'lucide-react';
import type { LanguageCode, YouTubeVideo } from '../types.ts';
import { APP_I18N } from '../data/i18n.ts';
import { playTimerEndChime, speak } from '../utils/speech.ts';

interface YTPlayerInstance {
  pauseVideo?: () => void;
  playVideo?: () => void;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById?: (videoId: string) => void;
  destroy?: () => void;
}

interface YTGlobal {
  Player: new (
    el: HTMLElement | string,
    opts: {
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: () => void;
        onStateChange?: (ev: { data: number }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: { ENDED: number };
}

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
  const totalSeconds = Math.max(60, watchMinutes * 60);
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [timeUp, setTimeUp] = useState(false);
  const [playerError, setPlayerError] = useState(false);

  // Build a safe parent-approved playlist starting with the chosen video
  // so playback seamlessly matches the EXACT parent-selected watch time even if one video is shorter!
  const playlist = useMemo(() => {
    const others = safeQueue.filter((v) => v.id !== video.id);
    return [video, ...others];
  }, [video, safeQueue]);

  const [queueIndex, setQueueIndex] = useState(0);
  const currentVideo = playlist[queueIndex] || video;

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
      player.loadVideoById?.(list[nextIdx].id);
    } else {
      // Single video mode: seamlessly replay from start until the parent's timer reaches 00:00
      player.seekTo?.(0, true);
      player.playVideo?.();
    }
  };

  useEffect(() => {
    let active = true;
    queueIndexRef.current = 0;
    setQueueIndex(0);
    speak(t.reward.title, uiLang);

    async function mountPlayer() {
      try {
        const YT = await loadYouTubeIframeAPI();
        if (!active || !containerRef.current) return;

        const host = document.createElement('div');
        host.className = 'w-full h-full';
        containerRef.current.replaceChildren(host);

        playerRef.current = new YT.Player(host, {
          videoId: video.id,
          playerVars: {
            autoplay: 1,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
          },
          events: {
            onStateChange: (ev) => {
              // YT.PlayerState.ENDED === 0: auto-continue next approved video (or replay)
              // so watch time strictly matches the parent's selected timer!
              if (ev.data === 0 && !timeUpRef.current) {
                advanceToNextSafeVideo();
              }
            },
            onError: () => {
              if (!active) return;
              const failedVid = playlistRef.current[queueIndexRef.current] || video;
              onLogIssue?.('YouTube video embed blocked', `${failedVid.title.slice(0, 40)} (${failedVid.id})`);
              // If another safe video is available, skip smoothly instead of stranding the child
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-emerald-700">{t.reward.title}</p>
          <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 truncate">
            {currentVideo.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl">
            <Clock className={`w-5 h-5 ${secondsLeft <= 30 ? 'text-rose-600' : 'text-sky-600'}`} />
            <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          </div>

          {playlist.length > 1 && !timeUp && (
            <button
              type="button"
              onClick={advanceToNextSafeVideo}
              title={t.reward.pickAnotherVideo}
              className="inline-flex items-center gap-1.5 px-3.5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          )}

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
            className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Square className="w-4 h-4 fill-current" />
            <span>{t.reward.finishEarly}</span>
          </button>
        </div>
      </div>

      {/* Smooth time progress bar */}
      <div className="mt-4 h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-1000 ${
            secondsLeft <= 30 ? 'bg-rose-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* YouTube Player Stage */}
      <div className="mt-5 relative aspect-video w-full bg-slate-950 rounded-3xl overflow-hidden shadow-sm border border-slate-200">
        <div ref={containerRef} className="w-full h-full" />

        {playerError && !timeUp && (
          <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-6 text-center text-white">
            <Tv className="w-10 h-10 text-slate-400 mb-3" />
            <p className="font-display text-xl font-bold">{t.reward.embedErrorTitle}</p>
            <p className="mt-1 text-sm text-slate-300 max-w-md">{t.reward.embedErrorBody}</p>
            <button
              type="button"
              onClick={onBackToPicker}
              className="mt-5 px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl cursor-pointer"
            >
              {t.reward.pickAnotherVideo}
            </button>
          </div>
        )}

        {/* Hard Pause Time's Up Gate */}
        {timeUp && (
          <div className="absolute inset-0 bg-slate-950/92 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center text-white animate-pop">
            <Clock className="w-12 h-12 text-amber-400 mb-3" />
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
              {t.reward.timesUpTitle}
            </h2>
            <p className="mt-2 text-base text-slate-300 max-w-md">{t.reward.timesUpSubtitle}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onUnlockSameVideo}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-sky-600 hover:bg-sky-700 text-white font-display font-bold rounded-2xl cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-5 h-5" />
                <span>{t.reward.playAgainSameVideo}</span>
              </button>
              <button
                type="button"
                onClick={onBackToPicker}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-slate-900 hover:bg-slate-100 font-display font-bold rounded-2xl cursor-pointer whitespace-nowrap"
              >
                <span>{t.reward.pickAnotherVideo}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
