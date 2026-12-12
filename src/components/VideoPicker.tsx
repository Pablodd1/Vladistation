import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  Search,
  Tv,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { LanguageCode, ParentalConfig, YouTubeVideo } from '../types.ts';
import { APP_I18N } from '../data/i18n.ts';
import { speak, stopSpeaking, unlockAudio } from '../utils/speech.ts';

interface VideoPickerProps {
  config: ParentalConfig;
  uiLang: LanguageCode;
  roundNumber: number;
  todayWatchMinutes: number;
  selectedVideo: YouTubeVideo | null;
  onSelectVideo: (video: YouTubeVideo | null) => void;
  onStartChallenges: (video: YouTubeVideo) => void;
  onOpenParentGate: () => void;
  onGoHome: () => void;
  onVideosLoaded: (videos: YouTubeVideo[]) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  autoReadInstructions: boolean;
  onToggleAutoRead: () => void;
  onLogIssue?: (label: string, detail: string) => void;
}

function extractVideoIdFromUrl(raw: string): string | null {
  const m = raw.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/
  );
  return m ? m[1] : null;
}

export function VideoPicker({
  config,
  uiLang,
  roundNumber,
  todayWatchMinutes,
  selectedVideo,
  onSelectVideo,
  onStartChallenges,
  onOpenParentGate,
  onGoHome,
  onVideosLoaded,
  isFullscreen,
  onToggleFullscreen,
  autoReadInstructions,
  onToggleAutoRead,
  onLogIssue,
}: VideoPickerProps) {
  const backMainLabels: Record<LanguageCode, string> = {
    en: 'Back to Main Page',
    es: 'Volver al Inicio',
    pt: 'Voltar à Página Inicial',
    ru: 'На главную',
    fr: 'Retour à l’accueil',
    it: 'Torna alla Home',
    ht: 'Retounen nan Paj Prensipal',
  };
  const t = APP_I18N[uiLang];
  const dailyLimitReached =
    config.dailyLimitMinutes > 0 && todayWatchMinutes >= config.dailyLimitMinutes;
  const activeChannels = useMemo(
    () => config.channels.filter((c) => c.enabled),
    [config.channels]
  );

  const [activeChannelId, setActiveChannelId] = useState<string>('all');
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorKey, setErrorKey] = useState<'none' | 'empty' | 'load' | 'noMatches' | 'search'>('none');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searching, setSearching] = useState<boolean>(false);
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});

  const channelKey = activeChannels.map((c) => c.channelId).join(',');

  // Auto-read picker instructions when Voice Guide is enabled or language changes
  useEffect(() => {
    if (!autoReadInstructions) return;
    speak(t.picker.spokenGuide, uiLang);
    return () => {
      stopSpeaking();
    };
  }, [autoReadInstructions, uiLang, t.picker.spokenGuide]);

  const loadChannelVideos = async () => {
    if (activeChannels.length === 0) {
      setVideos([]);
      onVideosLoaded([]);
      return;
    }
    setLoading(true);
    setErrorKey('none');
    try {
      const results = await Promise.all(
        activeChannels.map(async (ch) => {
          const res = await fetch(`/api/channel?id=${encodeURIComponent(ch.channelId)}`);
          if (!res.ok) return [] as YouTubeVideo[];
          const data = (await res.json()) as { videos?: YouTubeVideo[] };
          return (data.videos || []).map((v) => ({
            ...v,
            channelTitle: ch.name || v.channelTitle,
            channelId: ch.channelId,
          }));
        })
      );

      // Interleave videos across enabled channels so kids immediately see variety
      const merged: YouTubeVideo[] = [];
      const maxLen = Math.max(0, ...results.map((r) => r.length));
      for (let i = 0; i < maxLen; i++) {
        for (const list of results) {
          if (list[i]) merged.push(list[i]);
        }
      }
      setVideos(merged);
      onVideosLoaded(merged);
      if (merged.length === 0) {
        setErrorKey('empty');
        onLogIssue?.('Channel feed returned 0 videos', `${activeChannels.length} active channels`);
      }
    } catch (err) {
      setErrorKey('load');
      onLogIssue?.(
        'Failed loading YouTube channels',
        err instanceof Error ? err.message : 'network error'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadChannelVideos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelKey]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      void loadChannelVideos();
      return;
    }

    // Direct YouTube video link paste support when kid search is enabled
    const directId = extractVideoIdFromUrl(trimmed);
    if (directId) {
      const directVideo: YouTubeVideo = {
        id: directId,
        title: t.picker.selectedVideoFallback,
        thumb: `https://i.ytimg.com/vi/${directId}/hqdefault.jpg`,
        published: '',
        channelTitle: 'YouTube',
        channelId: 'direct',
      };
      onSelectVideo(directVideo);
      return;
    }

    if (trimmed.length < 2) return;
    setSearching(true);
    setErrorKey('none');
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
      if (!res.ok) throw new Error('Search failed');
      const data = (await res.json()) as { videos?: YouTubeVideo[] };
      const found = data.videos || [];
      setVideos(found);
      onVideosLoaded(found);
      setActiveChannelId('all');
      if (found.length === 0) {
        setErrorKey('noMatches');
      }
    } catch (err) {
      setErrorKey('search');
      onLogIssue?.('YouTube search error', err instanceof Error ? err.message : trimmed);
    } finally {
      setSearching(false);
    }
  };

  const visibleVideos = useMemo(() => {
    if (activeChannelId === 'all') return videos;
    return videos.filter((v) => v.channelId === activeChannelId);
  }, [videos, activeChannelId]);

  const errorText =
    errorKey === 'empty'
      ? t.picker.noVideosError
      : errorKey === 'load'
        ? t.picker.loadError
        : errorKey === 'noMatches'
          ? t.picker.noMatchesError
          : errorKey === 'search'
            ? t.picker.searchError
            : null;

  return (
    <div className={`max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-8 ${selectedVideo ? 'pb-36 sm:pb-32' : ''}`}>
      {/* Go Back to Main Page */}
      <div className="mb-2.5 sm:mb-3">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backMainLabels[uiLang]}</span>
        </button>
      </div>

      {/* Hero header row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            <span>{config.childName}</span>
            <span className="mx-1.5 sm:mx-2" aria-hidden="true">·</span>
            <span className="tabular-nums">
              {t.picker.roundLabel} {roundNumber}
            </span>
            <span className="mx-1.5 sm:mx-2" aria-hidden="true">·</span>
            <span className="tabular-nums">
              {config.challengesPerRound} {t.picker.challengeUnit} → {config.watchMinutes} {t.minShort}
            </span>
          </p>
          <h1 className="mt-0.5 sm:mt-1 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {t.picker.heading}
          </h1>
          <p className="mt-0.5 sm:mt-1 text-sm sm:text-base text-slate-600">{t.picker.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              speak(t.picker.spokenGuide, uiLang);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{t.readInstructions}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              unlockAudio();
              onToggleAutoRead();
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              autoReadInstructions
                ? 'text-emerald-800 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                : 'text-slate-600 bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            {autoReadInstructions ? (
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
            <span>{autoReadInstructions ? t.autoReadOn : t.autoReadOff}</span>
          </button>

          <button
            type="button"
            onClick={() => void loadChannelVideos()}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title={t.picker.refresh}
          >
            <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{t.picker.refresh}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title={isFullscreen ? t.picker.exitFullscreen : t.picker.fullscreen}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
            <span className="hidden sm:inline">
              {isFullscreen ? t.picker.exitFullscreen : t.picker.fullscreen}
            </span>
          </button>
        </div>
      </div>

      {/* Daily limit progress / reached notice */}
      {dailyLimitReached ? (
        <div className="mt-5 p-6 bg-amber-50 border-2 border-amber-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-amber-950">
              {t.picker.dailyLimitReachedTitle}
            </h2>
            <p className="mt-1 text-sm text-amber-900">
              {t.picker.dailyLimitReachedBody}{' '}
              <span className="font-semibold tabular-nums">
                ({todayWatchMinutes} / {config.dailyLimitMinutes} {t.minShort})
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenParentGate}
            className="px-5 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.picker.parentOverrideBtn}
          </button>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between text-xs font-medium text-slate-500 tabular-nums">
          <span>
            {t.picker.todayUsedLabel}:{' '}
            <strong className="text-slate-800">
              {todayWatchMinutes} {t.minShort}
            </strong>
            {config.dailyLimitMinutes > 0
              ? ` / ${config.dailyLimitMinutes} ${t.minShort}`
              : ` · ${t.picker.unlimitedLabel}`}
          </span>
        </div>
      )}

      {/* Channel profile filter bar & optional search */}
      <div className="mt-3.5 sm:mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-1 sm:gap-1.5 p-1 bg-slate-200/70 rounded-xl overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setActiveChannelId('all')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeChannelId === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.picker.allChannels}
          </button>
          {activeChannels.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveChannelId(ch.channelId)}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeChannelId === ch.channelId
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {ch.name}
            </button>
          ))}
        </div>

        {config.allowKidSearch && (
          <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.picker.searchPlaceholder}
                className="w-full pl-10 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {searching ? '…' : t.picker.go}
            </button>
          </form>
        )}
      </div>

      {/* Video Gallery Grid — compact 2-column on cellphone so kids see 4 educational videos at once */}
      {loading && videos.length === 0 ? (
        <div className="mt-4 sm:mt-6 grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden animate-pulse"
            >
              <div className="aspect-video bg-slate-200" />
              <div className="p-2.5 sm:p-4 space-y-2">
                <div className="h-3.5 sm:h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : errorText && visibleVideos.length === 0 ? (
        <div className="mt-6 sm:mt-8 p-6 sm:p-8 bg-white border border-slate-200 rounded-2xl text-center">
          <Tv className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="mt-3 text-base font-semibold text-slate-800">{errorText}</p>
          <p className="mt-1 text-sm text-slate-500">{t.picker.openDashboardHint}</p>
        </div>
      ) : (
        <div className="mt-4 sm:mt-6 grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
          {visibleVideos.map((video) => {
            const isSelected = selectedVideo?.id === video.id;
            const thumbFailed = Boolean(brokenThumbs[video.id]);
            return (
              <div
                key={`${video.channelId}-${video.id}`}
                className={`group flex flex-col bg-white rounded-xl sm:rounded-2xl overflow-hidden border-2 transition-all ${
                  isSelected
                    ? 'border-sky-600 shadow-lg ring-2 sm:ring-4 ring-sky-100 -translate-y-0.5'
                    : 'border-slate-200 hover:border-sky-300 hover:-translate-y-0.5'
                }`}
              >
                <button
                  type="button"
                  disabled={dailyLimitReached}
                  onClick={() => {
                    if (dailyLimitReached) return;
                    if (isSelected) {
                      onStartChallenges(video);
                    } else {
                      onSelectVideo(video);
                    }
                  }}
                  className="text-left flex-1 flex flex-col cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none"
                >
                  <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
                    {thumbFailed ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-3">
                        <Tv className="w-7 h-7 mb-1.5" />
                        <span className="text-[11px] font-medium text-center line-clamp-2">
                          {video.title}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={video.thumb}
                        alt={video.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenThumbs((prev) => ({ ...prev, [video.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-12 sm:h-16 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none" />
                    <div
                      className={`absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-sm transition-colors ${
                        isSelected
                          ? 'bg-sky-600 text-white'
                          : 'bg-white/95 text-slate-900 group-hover:bg-sky-600 group-hover:text-white'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                    </div>
                  </div>
                  <div className="p-2.5 sm:p-4 flex-1">
                    <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
                      {video.channelTitle}
                    </p>
                    <h3 className="mt-0.5 sm:mt-1 font-display text-xs sm:text-base font-bold text-slate-900 line-clamp-2 leading-snug">
                      {video.title}
                    </h3>
                  </div>
                </button>

                {/* Inline Start Game button right on the selected video card — zero scrolling up! */}
                {isSelected && !dailyLimitReached && (
                  <div className="px-2.5 pb-2.5 sm:px-4 sm:pb-4 pt-0.5 animate-pop">
                    <button
                      type="button"
                      onClick={() => onStartChallenges(video)}
                      className="w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3.5 text-xs sm:text-base font-display font-extrabold text-white bg-sky-600 hover:bg-sky-700 active:scale-[0.98] rounded-lg sm:rounded-xl shadow-sm transition-all cursor-pointer"
                    >
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                      <span className="truncate">{t.picker.playCta}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Sticky Bottom Play/Start Dock — stays right in reach regardless of scroll position */}
      {selectedVideo && !dailyLimitReached && (
        <div className="fixed bottom-2.5 inset-x-2.5 sm:bottom-4 sm:inset-x-4 z-40 pointer-events-none">
          <div className="pointer-events-auto max-w-3xl mx-auto bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 p-2.5 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 animate-pop">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <img
                src={selectedVideo.thumb}
                alt={selectedVideo.title}
                referrerPolicy="no-referrer"
                className="w-16 sm:w-24 aspect-video object-cover rounded-lg sm:rounded-xl bg-slate-800 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-sky-300 tabular-nums">
                  {t.picker.selectedReadyLabel} · {config.challengesPerRound} {t.picker.challengeUnit} → {config.watchMinutes} {t.minShort}
                </p>
                <p className="font-display text-sm sm:text-base font-bold text-white truncate">
                  {selectedVideo.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectVideo(null)}
                aria-label={t.close}
                className="sm:hidden p-2 text-slate-400 hover:text-white rounded-lg cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onStartChallenges(selectedVideo)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-display font-extrabold text-white bg-sky-500 hover:bg-sky-400 active:scale-[0.98] rounded-xl shadow-sm transition-all cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>{t.picker.playCta}</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectVideo(null)}
                aria-label={t.close}
                className="hidden sm:inline-flex p-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
