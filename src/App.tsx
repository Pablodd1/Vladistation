import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ExternalLink } from 'lucide-react';
import type {
  ActivityCategory,
  ChallengeItem,
  InteractionLogEntry,
  LanguageCode,
  ParentalConfig,
  SessionLogEntry,
  YouTubeVideo,
} from './types.ts';
import { ALL_LANGUAGES, LANGUAGE_META } from './data/defaultBank.ts';
import { APP_I18N } from './data/i18n.ts';
import {
  appendInteractionHistory,
  appendSessionHistory,
  clearInteractionHistory,
  clearSessionHistory,
  getTodayWatchMinutes,
  loadInteractionHistory,
  loadParentalConfig,
  loadSessionHistory,
  pickRoundChallenges,
  saveParentalConfig,
} from './data/storage.ts';
import {
  auth,
  loadCloudInteractions,
  loadCloudSessions,
  loadOrCreateFamilyAccount,
  recordCloudSession,
  saveFamilyAccount,
  signInWithGoogle,
  signOutFamily,
  type CloudFamilyMeta,
} from './firebase.ts';
import {
  loadSavedTesterUsername,
  saveTesterUsername,
  telemetry,
} from './utils/telemetry.ts';
import { stopSpeaking, unlockAudio } from './utils/speech.ts';
import { LOGO_SRC, WelcomeLanding } from './components/WelcomeLanding.tsx';
import { VideoPicker } from './components/VideoPicker.tsx';
import { ChallengeStage, type LogInteractionPayload } from './components/ChallengeStage.tsx';
import { RewardPlayer } from './components/RewardPlayer.tsx';
import { ParentGateModal } from './components/ParentGateModal.tsx';
import { ParentalDashboard } from './components/ParentalDashboard.tsx';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton.tsx';
import { PRIVACY_I18N, PrivacyPolicyModal } from './components/PrivacyPolicyModal.tsx';

type AppView = 'welcome' | 'pick' | 'challenge' | 'reward' | 'parent';

const AUTO_READ_STORAGE_KEY = 'vladistation_auto_read_v1';

function loadAutoReadPref(): boolean {
  try {
    return localStorage.getItem(AUTO_READ_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [config, setConfig] = useState<ParentalConfig>(() => loadParentalConfig());
  const [history, setHistory] = useState<SessionLogEntry[]>(() => loadSessionHistory());
  const [interactions, setInteractions] = useState<InteractionLogEntry[]>(() =>
    loadInteractionHistory()
  );
  const [view, setView] = useState<AppView>('welcome');
  const [uiLang, setUiLang] = useState<LanguageCode>(() => loadParentalConfig().primaryLanguage);
  const [autoReadInstructions, setAutoReadInstructions] = useState<boolean>(() =>
    loadAutoReadPref()
  );
  const [roundNumber, setRoundNumber] = useState(1);
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
  const [loadedVideos, setLoadedVideos] = useState<YouTubeVideo[]>([]);
  const [activeChallenges, setActiveChallenges] = useState<ChallengeItem[]>([]);
  const [challengeSetId, setChallengeSetId] = useState(1);
  const [bonusChallengesCount, setBonusChallengesCount] = useState(0);
  const [bonusRepsCount, setBonusRepsCount] = useState(0);
  const [bonusCategories, setBonusCategories] = useState<ActivityCategory[]>([]);
  const [showParentGate, setShowParentGate] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Simple tester username (works without Google sign-in for lightweight beta logging)
  const [testerUsername, setTesterUsername] = useState<string>(() => loadSavedTesterUsername());

  // Firebase Auth + Cloud sync state
  const [user, setUser] = useState<User | null>(null);
  const [cloudMeta, setCloudMeta] = useState<CloudFamilyMeta | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'local' | 'saving' | 'synced' | 'error'>('local');

  const saveTimeoutRef = useRef<number | null>(null);
  const cloudLoadedUidRef = useRef<string | null>(null);
  const lastRuntimeErrRef = useRef<number>(0);

  const handleChangeTesterUsername = useCallback((nextName: string) => {
    const clean = saveTesterUsername(nextName);
    setTesterUsername(clean);
    telemetry.setIdentity({ username: clean || 'Guest Tester' });
  }, []);

  const logInteraction = useCallback(
    (payload: LogInteractionPayload) => {
      const entry: InteractionLogEntry = {
        id: `int-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`,
        timestamp: Date.now(),
        eventType: payload.eventType,
        label: payload.label.slice(0, 160),
        detail: (payload.detail || '').slice(0, 200),
        category: payload.category || 'general',
        language: payload.language,
        outcome: payload.outcome || 'info',
      };
      setInteractions((prev) => [entry, ...prev].slice(0, 80));
      appendInteractionHistory(entry);

      // Batched compact session digest (saves ~90% Firestore writes & memory; captures guests + Google users)
      telemetry.recordInteraction(entry);
    },
    []
  );

  // Keep compact telemetry identity synced with current user / child / language
  useEffect(() => {
    const resolvedUsername =
      testerUsername.trim() ||
      cloudMeta?.displayName ||
      user?.displayName ||
      'Guest Tester';
    telemetry.setIdentity({
      username: resolvedUsername,
      childName: config.childName,
      primaryLang: uiLang,
    });
  }, [testerUsername, cloudMeta?.displayName, user?.displayName, config.childName, uiLang]);

  // Capture unexpected runtime errors into compact issue telemetry (throttled to max 1 per 10s)
  useEffect(() => {
    const onError = (ev: ErrorEvent) => {
      const now = Date.now();
      if (now - lastRuntimeErrRef.current < 10_000) return;
      lastRuntimeErrRef.current = now;
      logInteraction({
        eventType: 'issue_reported',
        label: 'Runtime error',
        detail: (ev.message || 'Unknown error').slice(0, 120),
        category: 'general',
        language: uiLang,
        outcome: 'error',
      });
    };
    window.addEventListener('error', onError);
    return () => window.removeEventListener('error', onError);
  }, [logInteraction, uiLang]);

  useEffect(() => {
    document.documentElement.lang = uiLang;
  }, [uiLang]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        cloudLoadedUidRef.current = null;
        setCloudMeta(null);
        setSyncStatus('local');
        setHistory(loadSessionHistory());
        setInteractions(loadInteractionHistory());
        return;
      }

      if (cloudLoadedUidRef.current === nextUser.uid) return;
      cloudLoadedUidRef.current = nextUser.uid;

      try {
        const [{ config: cloudCfg, meta }, cloudLogs, cloudInteractions] = await Promise.all([
          loadOrCreateFamilyAccount(nextUser, loadParentalConfig()),
          loadCloudSessions(nextUser.uid),
          loadCloudInteractions(nextUser.uid).catch(() => [] as InteractionLogEntry[]),
        ]);
        setConfig(cloudCfg);
        saveParentalConfig(cloudCfg);
        setUiLang(cloudCfg.primaryLanguage);
        setCloudMeta(meta);
        setHistory(cloudLogs);
        setInteractions(cloudInteractions);
        setSyncStatus('synced');
        setView((prev) => (prev === 'welcome' ? 'pick' : prev));
      } catch {
        setSyncStatus('error');
      }
    });

    return unsubscribe;
  }, []);

  const handleToggleAutoRead = () => {
    setAutoReadInstructions((prev) => {
      const next = !prev;
      if (!next) stopSpeaking();
      try {
        localStorage.setItem(AUTO_READ_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSignInGoogle = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled or blocked.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOutFamily();
    setView('welcome');
  };

  const handleUpdateConfig = (next: ParentalConfig) => {
    setConfig(next);
    saveParentalConfig(next);
    if (!next.languages.includes(uiLang)) {
      setUiLang(next.primaryLanguage);
    }

    // Debounced Firestore sync (1000ms) so slider drags/typing never waste quota
    if (user) {
      setSyncStatus('saving');
      if (saveTimeoutRef.current !== null) {
        window.clearTimeout(saveTimeoutRef.current);
      }
      const uid = user.uid;
      const displayName = cloudMeta?.displayName || user.displayName || 'Family Account';
      saveTimeoutRef.current = window.setTimeout(() => {
        void saveFamilyAccount(uid, displayName, next)
          .then(() => setSyncStatus('synced'))
          .catch(() => setSyncStatus('error'));
      }, 1000);
    }
  };

  const handleSelectGlobalLanguage = (code: LanguageCode) => {
    unlockAudio();
    setUiLang(code);
    logInteraction({
      eventType: 'language_changed',
      label: `Switched language to ${LANGUAGE_META[code].nativeName}`,
      detail: code.toUpperCase(),
      category: 'general',
      language: code,
      outcome: 'info',
    });
    const nextLangs = config.languages.includes(code)
      ? config.languages
      : [...config.languages, code];
    handleUpdateConfig({
      ...config,
      languages: nextLangs,
      primaryLanguage: code,
    });
  };

  const todayWatchMinutes = getTodayWatchMinutes(history);
  const remainingDailyMinutes =
    config.dailyLimitMinutes > 0
      ? Math.max(0, config.dailyLimitMinutes - todayWatchMinutes)
      : config.watchMinutes;
  const dailyLimitReached =
    config.dailyLimitMinutes > 0 && todayWatchMinutes >= config.dailyLimitMinutes;
  const effectiveRoundWatchMinutes =
    config.dailyLimitMinutes > 0
      ? Math.max(1, Math.min(config.watchMinutes, remainingDailyMinutes))
      : config.watchMinutes;

  const handleStartChallenges = (video: YouTubeVideo) => {
    if (dailyLimitReached) {
      setView('pick');
      return;
    }
    unlockAudio();
    setSelectedVideo(video);
    setBonusChallengesCount(0);
    setBonusRepsCount(0);
    setBonusCategories([]);
    logInteraction({
      eventType: 'video_selected',
      label: video.title,
      detail: `Round ${roundNumber} · ${config.challengesPerRound} challenges`,
      category: 'general',
      language: uiLang,
      outcome: 'info',
    });
    const picked = pickRoundChallenges(config);
    setActiveChallenges(picked);
    setChallengeSetId((id) => id + 1);
    setView('challenge');
  };

  const handleRequestMoreQuestions = ({
    totalReps,
    completedCount,
  }: {
    totalReps: number;
    completedCount: number;
  }) => {
    setBonusChallengesCount((prev) => prev + completedCount);
    setBonusRepsCount((prev) => prev + totalReps);
    setBonusCategories((prev) =>
      Array.from(new Set([...prev, ...activeChallenges.map((c) => c.activity)]))
    );
    logInteraction({
      eventType: 'challenge_started',
      label: selectedVideo ? `Bonus questions · ${selectedVideo.title}` : 'Bonus questions',
      detail: `Kid requested +${config.challengesPerRound} more questions`,
      category: 'general',
      language: uiLang,
      outcome: 'success',
    });
    const picked = pickRoundChallenges(config);
    setActiveChallenges(picked);
    setChallengeSetId((id) => id + 1);
  };

  const handleCompleteRound = ({ totalReps }: { totalReps: number }) => {
    const earnedMinutes = effectiveRoundWatchMinutes;
    const totalChallengesDone = bonusChallengesCount + activeChallenges.length;
    const combinedReps = bonusRepsCount + totalReps;
    const combinedCategories = Array.from(
      new Set([...bonusCategories, ...activeChallenges.map((c) => c.activity)])
    );

    if (selectedVideo) {
      const entry: SessionLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: Date.now(),
        videoTitle: selectedVideo.title,
        videoId: selectedVideo.id,
        challengesCompleted: totalChallengesDone,
        totalReps: combinedReps,
        watchMinutes: earnedMinutes,
        categories: combinedCategories,
      };
      setHistory((prev) => [entry, ...prev].slice(0, 50));
      appendSessionHistory(entry);

      telemetry.recordRoundSummary({
        watchMinutes: earnedMinutes,
        reps: combinedReps,
        categories: combinedCategories,
      });

      logInteraction({
        eventType: 'video_unlocked',
        label: selectedVideo.title,
        detail: `${totalChallengesDone} challenges · ${combinedReps} reps · ${earnedMinutes}m unlocked`,
        category: 'general',
        language: uiLang,
        outcome: 'success',
      });

      if (user) {
        void recordCloudSession(user.uid, entry).catch(() => {});
      }
    }
    setBonusChallengesCount(0);
    setBonusRepsCount(0);
    setBonusCategories([]);
    setView('reward');
  };

  const handleNextRoundSameVideo = () => {
    if (!selectedVideo || dailyLimitReached) {
      setView('pick');
      return;
    }
    setRoundNumber((r) => r + 1);
    handleStartChallenges(selectedVideo);
  };

  const handleBackToPicker = () => {
    stopSpeaking();
    setRoundNumber((r) => (view === 'reward' ? r + 1 : r));
    setView('pick');
  };

  const handleToggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  const t = APP_I18N[uiLang];

  const handleGoHome = () => {
    stopSpeaking();
    setSelectedVideo(null);
    setView('welcome');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Clean 3-zone Top Bar Contract (Parents button placed first on mobile for easy visual access) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 min-h-16 py-2 flex flex-wrap md:flex-nowrap items-center justify-between gap-x-2 gap-y-2 sm:gap-x-6 md:gap-8">
          {/* Zone 1: Single-line brand mark link to Main Page (second on mobile, first on desktop) */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleGoHome();
            }}
            title="Vladistation Kids"
            className="order-2 md:order-1 flex items-center gap-2 sm:gap-2.5 font-display text-base sm:text-xl font-extrabold tracking-tight text-slate-900 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src={LOGO_SRC}
              alt="Vladistation Kids"
              referrerPolicy="no-referrer"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
            />
            <span className="sm:hidden">Vladistation</span>
            <span className="hidden sm:inline">Vladistation Kids</span>
          </a>

          {/* Zone 2: Global 7-language switcher (third on mobile, centered on desktop) */}
          <nav className="order-3 md:order-2 flex items-center gap-3 sm:gap-5 text-sm font-medium text-slate-500">
            <div className="hidden md:flex items-center gap-5">
              {ALL_LANGUAGES.map((code) => {
                const active = uiLang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSelectGlobalLanguage(code)}
                    className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'text-slate-900 font-semibold border-b-2 border-sky-600'
                        : 'hover:text-slate-900'
                    }`}
                  >
                    {LANGUAGE_META[code].nativeName}
                  </button>
                );
              })}
            </div>

            <label className="md:hidden">
              <span className="sr-only">{t.languageLabel}</span>
              <select
                value={uiLang}
                onChange={(e) => handleSelectGlobalLanguage(e.target.value as LanguageCode)}
                className="px-2 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 border border-slate-200 rounded-lg"
              >
                {ALL_LANGUAGES.map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_META[code].nativeName}
                  </option>
                ))}
              </select>
            </label>
          </nav>

          {/* Zone 3: Parents / Kid Mode primary action (FIRST on cellphone, right-aligned on desktop) */}
          <div className="order-1 md:order-3 flex items-center gap-2 shrink-0">
            {view === 'parent' ? (
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setView('pick');
                }}
                className="order-1 md:order-2 px-4 py-2 sm:px-[18px] sm:py-[9px] text-[15px] font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl shadow-sm shadow-red-600/25 ring-1 ring-red-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.kidMode}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowParentGate(true)}
                className="order-1 md:order-2 px-4 py-2 sm:px-[18px] sm:py-[9px] text-[15px] font-bold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-xl shadow-sm shadow-red-600/25 ring-1 ring-red-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.parentMode}
              </button>
            )}
            <div className="order-2 md:order-1">
              <PWAInstallButton uiLang={uiLang} />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1">
        {view === 'welcome' && (
          <WelcomeLanding
            uiLang={uiLang}
            testerUsername={testerUsername}
            onChangeTesterUsername={handleChangeTesterUsername}
            authLoading={authLoading}
            authError={authError}
            autoReadInstructions={autoReadInstructions}
            onToggleAutoRead={handleToggleAutoRead}
            onSignInGoogle={() => void handleSignInGoogle()}
            onContinueGuestDemo={(enteredName) => {
              const saved = saveTesterUsername(enteredName);
              setTesterUsername(saved);
              telemetry.setIdentity({
                username: saved || 'Guest Tester',
                childName: config.childName,
                primaryLang: uiLang,
              });
              logInteraction({
                eventType: 'challenge_started',
                label: 'Started free beta session',
                detail: saved ? `Tester: ${saved}` : 'Anonymous guest',
                category: 'general',
                language: uiLang,
                outcome: 'info',
              });
              stopSpeaking();
              setView('pick');
            }}
          />
        )}

        {view === 'pick' && (
          <VideoPicker
            config={config}
            uiLang={uiLang}
            roundNumber={roundNumber}
            todayWatchMinutes={todayWatchMinutes}
            selectedVideo={selectedVideo}
            onSelectVideo={setSelectedVideo}
            onStartChallenges={handleStartChallenges}
            onOpenParentGate={() => setShowParentGate(true)}
            onGoHome={handleGoHome}
            onVideosLoaded={setLoadedVideos}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            autoReadInstructions={autoReadInstructions}
            onToggleAutoRead={handleToggleAutoRead}
            onLogIssue={(label, detail) =>
              logInteraction({
                eventType: 'channel_error',
                label,
                detail,
                category: 'general',
                language: uiLang,
                outcome: 'error',
              })
            }
          />
        )}

        {view === 'challenge' && selectedVideo && (
          <ChallengeStage
            key={challengeSetId}
            config={config}
            uiLang={uiLang}
            video={selectedVideo}
            challenges={activeChallenges}
            roundNumber={roundNumber}
            watchMinutes={effectiveRoundWatchMinutes}
            totalCompletedSoFar={bonusChallengesCount}
            onLogInteraction={logInteraction}
            onRequestMoreQuestions={handleRequestMoreQuestions}
            onCompleteRound={handleCompleteRound}
            onCancel={handleBackToPicker}
          />
        )}

        {view === 'reward' && selectedVideo && (
          <RewardPlayer
            video={selectedVideo}
            safeQueue={loadedVideos}
            watchMinutes={history[0]?.watchMinutes || effectiveRoundWatchMinutes}
            uiLang={uiLang}
            onLogIssue={(label, detail) =>
              logInteraction({
                eventType: 'video_error',
                label,
                detail,
                category: 'general',
                language: uiLang,
                outcome: 'error',
              })
            }
            onUnlockSameVideo={handleNextRoundSameVideo}
            onBackToPicker={handleBackToPicker}
          />
        )}

        {view === 'parent' && (
          <ParentalDashboard
            config={config}
            uiLang={uiLang}
            testerUsername={testerUsername}
            onChangeTesterUsername={handleChangeTesterUsername}
            onLogInteraction={logInteraction}
            history={history}
            interactions={interactions}
            todayWatchMinutes={todayWatchMinutes}
            user={user}
            cloudMeta={cloudMeta}
            syncStatus={syncStatus}
            autoReadInstructions={autoReadInstructions}
            onToggleAutoRead={handleToggleAutoRead}
            onSignInGoogle={() => void handleSignInGoogle()}
            onSignOut={() => void handleSignOut()}
            onUpdateConfig={handleUpdateConfig}
            onClearHistory={() => {
              clearSessionHistory();
              clearInteractionHistory();
              setHistory([]);
              setInteractions([]);
            }}
            onExit={() => {
              stopSpeaking();
              setView('pick');
            }}
            onGoHome={handleGoHome}
          />
        )}
      </main>

      {/* Footer — AI Dynamic Pro attribution & privacy notice */}
      <footer className="border-t border-slate-200 bg-white mt-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-display text-sm font-bold text-slate-900">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleGoHome();
                }}
                className="hover:text-sky-700 hover:underline transition-colors"
              >
                Vladistation Kids
              </a>{' '}
              · {t.brandSlogan}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>{t.footer.privacyLine}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(true)}
                className="font-semibold text-sky-700 hover:text-sky-800 hover:underline cursor-pointer"
              >
                {PRIVACY_I18N[uiLang].linkLabel}
              </button>
            </div>
          </div>

          <div className="sm:text-right">
            <a
              href="https://aidynamic.pro"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-sky-700 hover:text-sky-800 hover:underline"
            >
              <span>{t.footer.madeBy}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <p className="mt-0.5 text-xs text-slate-500">{t.footer.agencyTagline}</p>
          </div>
        </div>
      </footer>

      {showPrivacyModal && (
        <PrivacyPolicyModal uiLang={uiLang} onClose={() => setShowPrivacyModal(false)} />
      )}

      <OfflineIndicator uiLang={uiLang} />

      {showParentGate && (
        <ParentGateModal
          expectedPin={config.pin}
          uiLang={uiLang}
          onSuccess={() => {
            setShowParentGate(false);
            stopSpeaking();
            logInteraction({
              eventType: 'parent_opened',
              label: 'Opened Parental Dashboard',
              detail: '',
              category: 'general',
              language: uiLang,
              outcome: 'info',
            });
            setView('parent');
          }}
          onClose={() => setShowParentGate(false)}
        />
      )}
    </div>
  );
}
