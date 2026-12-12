import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Cloud,
  Download,
  History,
  LogOut,
  MessageSquare,
  Plus,
  RotateCcw,
  Sliders,
  Star,
  Trash2,
  Tv,
  Upload,
  User as UserIcon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ActivityCategory,
  AgeTier,
  ChallengeItem,
  ExerciseKind,
  InteractionLogEntry,
  LanguageCode,
  ParentalConfig,
  SessionLogEntry,
  SignLetter,
  TesterSessionDigest,
} from '../types.ts';
import {
  ACTIVITY_META,
  ALL_LANGUAGES,
  DEFAULT_CONFIG,
  EXERCISE_LABELS,
  LANGUAGE_META,
} from '../data/defaultBank.ts';
import { APP_I18N } from '../data/i18n.ts';
import { BETA_GUIDE_I18N, KID_STARTER_CHANNELS } from '../data/betaGuides.ts';
import { speak, stopSpeaking, unlockAudio } from '../utils/speech.ts';
import { submitGuestBetaFeedback, telemetry } from '../utils/telemetry.ts';
import { RealisticSignHand } from './RealisticSignHand.tsx';
import { AdminAnalyticsPanel } from './AdminAnalyticsPanel.tsx';
import type { LogInteractionPayload } from './ChallengeStage.tsx';
import {
  ADMIN_EMAIL,
  clearAdminGuestTelemetry,
  loadAdminBetaOverview,
  submitDemoFeedback,
  type AdminFamilySummary,
  type AdminTelemetryMemoryStats,
  type CloudFamilyMeta,
  type DemoFeedbackEntry,
} from '../firebase.ts';

interface ParentalDashboardProps {
  config: ParentalConfig;
  uiLang: LanguageCode;
  testerUsername: string;
  onChangeTesterUsername: (name: string) => void;
  onLogInteraction: (payload: LogInteractionPayload) => void;
  history: SessionLogEntry[];
  interactions: InteractionLogEntry[];
  todayWatchMinutes: number;
  user: User | null;
  cloudMeta: CloudFamilyMeta | null;
  syncStatus: 'local' | 'saving' | 'synced' | 'error';
  autoReadInstructions: boolean;
  onToggleAutoRead: () => void;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onUpdateConfig: (next: ParentalConfig) => void;
  onClearHistory: () => void;
  onExit: () => void;
  onGoHome: () => void;
}

type DashTab = 'channels' | 'activities' | 'rules' | 'history' | 'account' | 'admin';

const ALL_ACTIVITIES: ActivityCategory[] = [
  'physical',
  'numerical',
  'alphanumerical',
  'sign',
  'language',
  'translation',
];

const ALL_EXERCISES: ExerciseKind[] = [
  'jumping_jack',
  'squat',
  'arms_up',
  'touch_nose',
  'punch',
  'pushup',
];

const ALL_SIGN_LETTERS: SignLetter[] = ['A', 'B', 'D', 'F', 'L', 'O', 'S', 'U', 'V', 'W', 'Y'];

const CHANNEL_ACCENTS = ['#0284c7', '#059669', '#f59e0b', '#7c3aed', '#e11d48', '#0d9488'];

export function ParentalDashboard({
  config,
  uiLang,
  testerUsername,
  onChangeTesterUsername,
  onLogInteraction,
  history,
  interactions,
  todayWatchMinutes,
  user,
  cloudMeta,
  syncStatus,
  autoReadInstructions,
  onToggleAutoRead,
  onSignInGoogle,
  onSignOut,
  onUpdateConfig,
  onClearHistory,
  onExit,
  onGoHome,
}: ParentalDashboardProps) {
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
  const d = t.dashboard;
  const g = BETA_GUIDE_I18N[uiLang];

  const [tab, setTab] = useState<DashTab>('channels');
  const isAdmin = Boolean(user?.email === ADMIN_EMAIL && user?.emailVerified);
  const [showYtGuide, setShowYtGuide] = useState(true);

  // Channel resolver form state
  const [channelInput, setChannelInput] = useState('');
  const [resolving, setResolving] = useState(false);
  const [channelFeedback, setChannelFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Custom activity form state
  const [customCategory, setCustomCategory] = useState<ActivityCategory>('numerical');
  const [customPromptEn, setCustomPromptEn] = useState('');
  const [customPromptEs, setCustomPromptEs] = useState('');
  const [customPromptFr, setCustomPromptFr] = useState('');
  const [customClue, setCustomClue] = useState('');
  const [customVisualVal, setCustomVisualVal] = useState('8');
  const [customColorHex, setCustomColorHex] = useState('#0284c7');
  const [customAnswers, setCustomAnswers] = useState('');
  const [customExerciseKind, setCustomExerciseKind] = useState<ExerciseKind>('jumping_jack');
  const [customReps, setCustomReps] = useState(5);
  const [customSignLetter, setCustomSignLetter] = useState<SignLetter>('L');

  // PIN change form
  const [pinDraft, setPinDraft] = useState(config.pin);
  const [pinSaved, setPinSaved] = useState(false);

  // Beta feedback state
  const [fbRating, setFbRating] = useState(5);
  const [fbComment, setFbComment] = useState('');
  const [fbPlan, setFbPlan] = useState<'monthly' | 'annual' | 'free_only'>('monthly');
  const [fbSending, setFbSending] = useState(false);
  const [fbSent, setFbSent] = useState(false);

  // Quick issue report state
  const [issueText, setIssueText] = useState('');
  const [issueSent, setIssueSent] = useState(false);

  // Founder Admin overview state
  const [adminFamilies, setAdminFamilies] = useState<AdminFamilySummary[]>([]);
  const [adminFeedback, setAdminFeedback] = useState<DemoFeedbackEntry[]>([]);
  const [adminSessions, setAdminSessions] = useState<TesterSessionDigest[]>([]);
  const [adminMemStats, setAdminMemStats] = useState<AdminTelemetryMemoryStats | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);

  const refreshAdminAnalytics = useCallback(() => {
    if (!isAdmin) return;
    setAdminLoading(true);
    void loadAdminBetaOverview()
      .then((res) => {
        setAdminFamilies(res.families);
        setAdminFeedback(res.feedback);
        setAdminSessions(res.sessions);
        setAdminMemStats(res.memoryStats);
      })
      .catch(() => {})
      .finally(() => setAdminLoading(false));
  }, [isAdmin]);

  useEffect(() => {
    if (!autoReadInstructions) return;
    speak(d.spokenGuide, uiLang);
    return () => {
      stopSpeaking();
    };
  }, [autoReadInstructions, uiLang, d.spokenGuide]);

  useEffect(() => {
    if ((tab !== 'account' && tab !== 'admin') || !isAdmin) return;
    refreshAdminAnalytics();
  }, [tab, isAdmin, refreshAdminAnalytics]);

  const resolveAndAddChannel = async (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    setResolving(true);
    setChannelFeedback(null);
    try {
      const res = await fetch('/api/resolve-channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: trimmed }),
      });
      const data = (await res.json()) as {
        channelId?: string;
        channelTitle?: string;
        videos?: unknown[];
        error?: string;
      };

      if (!res.ok || !data.channelId) {
        throw new Error(data.error || d.channels.resolveError);
      }

      if (config.channels.some((c) => c.channelId === data.channelId)) {
        setChannelFeedback({ ok: false, msg: d.channels.alreadyAdded });
        return;
      }

      const accentColor = CHANNEL_ACCENTS[config.channels.length % CHANNEL_ACCENTS.length];
      const nextChannels = [
        {
          id: `ch-${Date.now()}`,
          channelId: data.channelId,
          name: data.channelTitle || 'YouTube Channel',
          enabled: true,
          accentColor,
        },
        ...config.channels,
      ].slice(0, 20);
      onUpdateConfig({ ...config, channels: nextChannels });
      setChannelInput('');
      setChannelFeedback({
        ok: true,
        msg: `${d.channels.addedMsg} (${data.channelTitle || data.channelId})`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : d.channels.resolveError;
      setChannelFeedback({
        ok: false,
        msg,
      });
      onLogInteraction({
        eventType: 'channel_error',
        label: `Channel resolve failed (${trimmed.slice(0, 40)})`,
        detail: msg.slice(0, 120),
        category: 'general',
        language: uiLang,
        outcome: 'error',
      });
    } finally {
      setResolving(false);
    }
  };

  const handleAddChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    await resolveAndAddChannel(channelInput);
  };

  const toggleActivity = (act: ActivityCategory) => {
    const exists = config.enabledActivities.includes(act);
    if (exists && config.enabledActivities.length === 1) return;
    const next = exists
      ? config.enabledActivities.filter((a) => a !== act)
      : [...config.enabledActivities, act];
    onUpdateConfig({ ...config, enabledActivities: next });
  };

  const toggleLanguage = (code: LanguageCode) => {
    const exists = config.languages.includes(code);
    if (exists && config.languages.length === 1) return;
    const next = exists ? config.languages.filter((l) => l !== code) : [...config.languages, code];
    const primary = next.includes(config.primaryLanguage) ? config.primaryLanguage : next[0];
    onUpdateConfig({ ...config, languages: next, primaryLanguage: primary });
  };

  const handleCreateCustomChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    const baseEn = customPromptEn.trim() || customPromptEs.trim() || customPromptFr.trim();
    const baseEs = customPromptEs.trim() || baseEn;
    const baseFr = customPromptFr.trim() || baseEn;
    if (!baseEn) return;

    const clue = customClue.trim() || baseEn;
    const id = `custom-${Date.now()}`;
    const prompt = {
      es: baseEs,
      en: baseEn,
      ru: baseEn,
      fr: baseFr,
      it: baseEn,
      ht: baseFr,
      pt: baseEs,
    };
    const voiceClue = {
      es: clue,
      en: clue,
      ru: clue,
      fr: clue,
      it: clue,
      ht: clue,
      pt: clue,
    };

    let item: ChallengeItem;
    if (customCategory === 'physical') {
      item = {
        id,
        tier: config.ageTier,
        activity: 'physical',
        mechanic: 'exercise',
        exerciseKind: customExerciseKind,
        targetReps: Math.max(1, Math.min(30, customReps)),
        prompt,
        voiceClue,
        visual: { kind: 'exercise', exerciseKind: customExerciseKind },
        isCustom: true,
      };
    } else if (customCategory === 'sign') {
      item = {
        id,
        tier: config.ageTier,
        activity: 'sign',
        mechanic: 'sign',
        signLetter: customSignLetter,
        prompt,
        voiceClue,
        visual: { kind: 'sign', letter: customSignLetter },
        isCustom: true,
      };
    } else {
      const acceptList = customAnswers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (acceptList.length === 0) return;

      const visual =
        customCategory === 'numerical'
          ? {
              kind: 'number_card' as const,
              value: customVisualVal.trim() || acceptList[0],
              accent: '#0284c7',
            }
          : customCategory === 'alphanumerical'
            ? {
                kind: 'letter_card' as const,
                value: customVisualVal.trim() || acceptList[0].toUpperCase(),
                accent: '#7c3aed',
              }
            : customCategory === 'translation'
              ? {
                  kind: 'translation' as const,
                  fromLang: 'es' as const,
                  toLang: 'en' as const,
                  sourceWord: customVisualVal.trim() || baseEn,
                  colorHex: customColorHex,
                }
              : {
                  kind: 'color' as const,
                  hex: customColorHex,
                  name: {
                    es: acceptList[0],
                    en: acceptList[0],
                    ru: acceptList[0],
                    fr: acceptList[0],
                    it: acceptList[0],
                    ht: acceptList[0],
                    pt: acceptList[0],
                  },
                };

      item = {
        id,
        tier: config.ageTier,
        activity: customCategory,
        mechanic: 'spoken',
        prompt,
        voiceClue,
        accept: acceptList,
        visual,
        tapChoices: [{ label: acceptList[0], value: acceptList[0], isCorrect: true }],
        isCustom: true,
      };
    }

    onUpdateConfig({
      ...config,
      customChallenges: [item, ...config.customChallenges].slice(0, 40),
    });
    setCustomPromptEn('');
    setCustomPromptEs('');
    setCustomPromptFr('');
    setCustomClue('');
    setCustomAnswers('');
  };

  const handleSubmitBetaFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbComment.trim()) return;
    setFbSending(true);
    try {
      if (user) {
        await submitDemoFeedback(
          user.uid,
          testerUsername.trim() || user.displayName || `${config.childName}`,
          fbRating,
          fbComment,
          fbPlan
        );
      } else {
        await submitGuestBetaFeedback({
          username: testerUsername.trim() || `${config.childName} Parent`,
          rating: fbRating,
          comment: fbComment,
          interestedInPlan: fbPlan,
        });
      }
      setFbSent(true);
      setFbComment('');
    } finally {
      setFbSending(false);
    }
  };

  const handleReportQuickIssue = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = issueText.trim();
    if (!cleaned) return;
    onLogInteraction({
      eventType: 'issue_reported',
      label: 'User bug report',
      detail: cleaned.slice(0, 140),
      category: 'general',
      language: uiLang,
      outcome: 'error',
    });
    void telemetry.flushNow();
    setIssueText('');
    setIssueSent(true);
  };

  const handleExportConfig = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vladistation-${config.childName.toLowerCase().replace(/\s+/g, '-')}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<ParentalConfig>;
        onUpdateConfig({ ...DEFAULT_CONFIG, ...parsed });
      } catch {
        // Ignore invalid JSON
      }
    };
    reader.readAsText(file);
  };

  const totalWatchMins = history.reduce((acc, item) => acc + item.watchMinutes, 0);
  const totalRepsLogged = history.reduce((acc, item) => acc + item.totalReps, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Go Back to Main Page */}
      <div className="mb-3">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backMainLabels[uiLang]}</span>
        </button>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-sm font-medium text-slate-500">
            <span>{d.eyebrow}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>
              {user
                ? syncStatus === 'saving'
                  ? d.syncSaving
                  : syncStatus === 'error'
                    ? d.syncError
                    : `${d.syncOkPrefix} (${user.displayName || d.account.familyAccountFallback})`
                : d.syncLocal}
            </span>
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900">
            {d.headingPrefix} {config.childName}
            {d.headingSuffix}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              speak(d.spokenGuide, uiLang);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4" />
            <span>{t.readInstructions}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              unlockAudio();
              onToggleAutoRead();
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
              autoReadInstructions
                ? 'text-emerald-800 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                : 'text-slate-600 bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            {autoReadInstructions ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
            <span>{autoReadInstructions ? t.autoReadOn : t.autoReadOff}</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {d.doneBtn}
          </button>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div className="mt-5 flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl overflow-x-auto max-w-full w-fit">
        {[
          { id: 'channels' as const, label: d.tabs.channels, icon: Tv },
          { id: 'activities' as const, label: d.tabs.activities, icon: Sliders },
          { id: 'rules' as const, label: d.tabs.rules, icon: Clock },
          { id: 'history' as const, label: d.tabs.history, icon: History },
          {
            id: 'account' as const,
            label: d.tabs.account,
            icon: Cloud,
          },
          ...(isAdmin
            ? [{ id: 'admin' as const, label: 'Admin Analytics', icon: BarChart3 }]
            : []),
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? item.id === 'admin'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: YOUTUBE PROFILES */}
      {tab === 'channels' && (
        <div className="mt-6 space-y-6">
          {/* Step-by-Step Baby YouTube Profile Setup Guide */}
          <div className="bg-sky-50/70 border border-sky-200 rounded-2xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
                    {g.ytGuideTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">{g.ytGuideSubtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowYtGuide((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-800 bg-white border border-sky-200 hover:bg-sky-100 rounded-xl cursor-pointer whitespace-nowrap self-start sm:self-center"
              >
                <span>{showYtGuide ? g.ytGuideToggleHide : g.ytGuideToggleShow}</span>
                {showYtGuide ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {showYtGuide && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {g.ytSteps.map((step) => (
                    <div
                      key={step.title}
                      className="bg-white border border-sky-100 rounded-xl p-3.5 shadow-2xs"
                    >
                      <p className="text-xs font-bold text-slate-900">{step.title}</p>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">{step.body}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-sky-900 bg-white/80 border border-sky-200 rounded-xl px-3.5 py-2.5">
                  {g.ytTipEmbed}
                </p>

                {/* 1-Click Safe Starter Channels */}
                <div className="pt-1">
                  <p className="text-xs font-bold text-slate-800">{g.starterTitle}</p>
                  <p className="text-[11px] text-slate-600">{g.starterSubtitle}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {KID_STARTER_CHANNELS.map((preset) => (
                      <button
                        key={preset.handle}
                        type="button"
                        disabled={resolving}
                        onClick={() => void resolveAndAddChannel(preset.handle)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white hover:bg-sky-100 border border-slate-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Plus className="w-3.5 h-3.5 text-sky-600" />
                        <span>{preset.name}</span>
                        <span className="text-[10px] font-bold text-slate-500">
                          {preset.langTag}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {d.channels.addTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{d.channels.addDesc}</p>

              <form onSubmit={handleAddChannel} className="mt-4 space-y-3">
                <input
                  type="text"
                  value={channelInput}
                  onChange={(e) => setChannelInput(e.target.value)}
                  placeholder={d.channels.placeholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <button
                  type="submit"
                  disabled={resolving || !channelInput.trim()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 rounded-xl transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{resolving ? d.channels.resolving : d.channels.addBtn}</span>
                </button>
              </form>

              {channelFeedback && (
                <p
                  className={`mt-3 text-sm font-medium ${
                    channelFeedback.ok ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {channelFeedback.msg}
                </p>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {d.channels.kidProfileTitle}
              </h2>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {d.channels.childNameLabel}
                </label>
                <input
                  type="text"
                  value={config.childName}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, childName: e.target.value.slice(0, 40) })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <label className="flex items-start gap-3 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.allowKidSearch}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, allowKidSearch: e.target.checked })
                  }
                  className="mt-1 w-4 h-4 accent-sky-600"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-900">
                    {d.channels.allowSearchLabel}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {d.channels.allowSearchHint}
                  </span>
                </span>
              </label>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {d.channels.approvedTitle} ({config.channels.filter((c) => c.enabled).length}{' '}
                {d.channels.activeCount})
              </h2>
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {config.channels.map((ch) => (
                <div key={ch.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={ch.enabled}
                      onChange={() => {
                        const next = config.channels.map((c) =>
                          c.id === ch.id ? { ...c, enabled: !c.enabled } : c
                        );
                        onUpdateConfig({ ...config, channels: next });
                      }}
                      className="w-5 h-5 accent-sky-600 cursor-pointer shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{ch.name}</p>
                      <p className="font-mono text-xs text-slate-500 truncate">{ch.channelId}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = config.channels.filter((c) => c.id !== ch.id);
                      onUpdateConfig({ ...config, channels: next });
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer shrink-0"
                    aria-label={`${d.channels.removeAria} ${ch.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          </div>
        </div>
      )}

      {/* TAB 2: ACTIVITIES & LANGUAGES */}
      {tab === 'activities' && (
        <div className="mt-6 space-y-6">
          {/* Activity Mode Selection */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {d.activities.title}
                </h2>
                <p className="text-sm text-slate-600">{d.activities.subtitle}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateConfig({ ...config, enabledActivities: [...ALL_ACTIVITIES] })
                  }
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  {d.activities.presetAll}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ ...config, enabledActivities: ['physical'] })}
                  className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
                >
                  {d.activities.presetPhysical}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateConfig({
                      ...config,
                      enabledActivities: ['numerical', 'alphanumerical'],
                    })
                  }
                  className="px-3 py-1.5 text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 rounded-lg cursor-pointer"
                >
                  {d.activities.presetNumbersLetters}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateConfig({
                      ...config,
                      enabledActivities: ['sign', 'language', 'translation'],
                    })
                  }
                  className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 rounded-lg cursor-pointer"
                >
                  {d.activities.presetSignLanguages}
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {ALL_ACTIVITIES.map((act) => {
                const active = config.enabledActivities.includes(act);
                const info = ACTIVITY_META[act];
                return (
                  <button
                    key={act}
                    type="button"
                    onClick={() => toggleActivity(act)}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      active
                        ? 'border-sky-500 bg-sky-50/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-slate-900">
                        {info.label[uiLang]}
                      </span>
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          active ? 'bg-sky-600 text-white' : 'bg-slate-200 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      {d.activities.descriptions[act]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Age Tier, 6 Languages, & Exercise Rep Counts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {d.activities.ageTitle}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">{d.activities.ageSubtitle}</p>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(['3-5', '6-8', '9-12'] as AgeTier[]).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => onUpdateConfig({ ...config, ageTier: tier })}
                      className={`text-left p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                        config.ageTier === tier
                          ? 'border-sky-600 bg-sky-50 text-sky-900'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="block font-display font-bold text-sm">
                        {d.activities.ageTiers[tier].title}
                      </span>
                      <span className="block mt-0.5 text-[11px] text-slate-500 leading-snug">
                        {d.activities.ageTiers[tier].subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {d.activities.languagesTitle}
                </h2>
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_LANGUAGES.map((code) => {
                    const on = config.languages.includes(code);
                    const meta = LANGUAGE_META[code];
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => toggleLanguage(code)}
                        className={`py-2.5 px-3 rounded-xl border-2 text-left cursor-pointer transition-colors ${
                          on
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-slate-200 text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        <span className="block font-semibold text-sm">{meta.nativeName}</span>
                        <span className="block text-[11px] opacity-75">{meta.englishName}</span>
                      </button>
                    );
                  })}
                </div>

                <label className="mt-4 flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.rotateLanguages}
                    onChange={(e) =>
                      onUpdateConfig({ ...config, rotateLanguages: e.target.checked })
                    }
                    className="w-4 h-4 accent-sky-600"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    {d.activities.rotateLanguagesLabel}
                  </span>
                </label>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {d.activities.repsTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500">{d.activities.repsSubtitle}</p>

              <div className="mt-4 space-y-3">
                {ALL_EXERCISES.map((kind) => {
                  const val = config.exerciseRepOverrides[kind] ?? 5;
                  return (
                    <div key={kind} className="flex items-center justify-between gap-4">
                      <span className="text-sm font-medium text-slate-800">
                        {EXERCISE_LABELS[kind][uiLang]}
                      </span>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={2}
                          max={20}
                          value={val}
                          onChange={(e) =>
                            onUpdateConfig({
                              ...config,
                              exerciseRepOverrides: {
                                ...config.exerciseRepOverrides,
                                [kind]: Number(e.target.value),
                              },
                            })
                          }
                          className="w-28 accent-emerald-600"
                        />
                        <span className="font-mono text-sm font-bold text-slate-900 w-16 text-right tabular-nums">
                          {val} {t.repsShort}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Custom Challenge Builder */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {d.activities.customTitle}
            </h2>
            <form
              onSubmit={handleCreateCustomChallenge}
              className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {d.activities.categoryLabel}
                </label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as ActivityCategory)}
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                >
                  {ALL_ACTIVITIES.map((a) => (
                    <option key={a} value={a}>
                      {ACTIVITY_META[a].label[uiLang]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {d.activities.voiceClueLabel}
                </label>
                <input
                  type="text"
                  value={customClue}
                  onChange={(e) => setCustomClue(e.target.value)}
                  placeholder={d.activities.voiceCluePlaceholder}
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {d.activities.promptEnLabel}
                </label>
                <input
                  type="text"
                  value={customPromptEn}
                  onChange={(e) => setCustomPromptEn(e.target.value)}
                  placeholder="What number is this?"
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {d.activities.promptEsLabel}
                </label>
                <input
                  type="text"
                  value={customPromptEs}
                  onChange={(e) => setCustomPromptEs(e.target.value)}
                  placeholder="¿Qué número es este?"
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {d.activities.promptFrLabel}
                </label>
                <input
                  type="text"
                  value={customPromptFr}
                  onChange={(e) => setCustomPromptFr(e.target.value)}
                  placeholder="Quel chiffre est-ce ?"
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              {customCategory === 'physical' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {d.activities.exerciseMovementLabel}
                    </label>
                    <select
                      value={customExerciseKind}
                      onChange={(e) => setCustomExerciseKind(e.target.value as ExerciseKind)}
                      className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {ALL_EXERCISES.map((k) => (
                        <option key={k} value={k}>
                          {EXERCISE_LABELS[k][uiLang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {d.activities.targetRepsLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={customReps}
                      onChange={(e) => setCustomReps(Number(e.target.value))}
                      className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </>
              ) : customCategory === 'sign' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {d.activities.signLetterLabel}
                    </label>
                    <select
                      value={customSignLetter}
                      onChange={(e) => setCustomSignLetter(e.target.value as SignLetter)}
                      className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      {ALL_SIGN_LETTERS.map((l) => (
                        <option key={l} value={l}>
                          {d.activities.letterPrefix} {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <RealisticSignHand letter={customSignLetter} lang={uiLang} compact showControls={false} />
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {d.activities.acceptedAnswersLabel}
                    </label>
                    <input
                      type="text"
                      value={customAnswers}
                      onChange={(e) => setCustomAnswers(e.target.value)}
                      placeholder="8, eight, ocho, huit, otto, uit"
                      className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {d.activities.bigVisualLabel}
                      </label>
                      <input
                        type="text"
                        value={customVisualVal}
                        onChange={(e) => setCustomVisualVal(e.target.value)}
                        placeholder="8 / M / ROJO → ?"
                        className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {d.activities.colorLabel}
                      </label>
                      <input
                        type="color"
                        value={customColorHex}
                        onChange={(e) => setCustomColorHex(e.target.value)}
                        className="h-10 w-14 rounded-xl border border-slate-200 cursor-pointer"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{d.activities.saveCustomBtn}</span>
                </button>
              </div>
            </form>

            {config.customChallenges.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100 divide-y divide-slate-100">
                {config.customChallenges.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {c.prompt[uiLang] || c.prompt.en}
                      </p>
                      <p className="text-xs text-slate-500">
                        {ACTIVITY_META[c.activity].label[uiLang]} · {d.activities.tierLabel}{' '}
                        {c.tier}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateConfig({
                          ...config,
                          customChallenges: config.customChallenges.filter((x) => x.id !== c.id),
                        })
                      }
                      className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label={d.activities.deleteCustomAria}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: TIMER & RULES */}
      {tab === 'rules' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {d.rules.watchLengthTitle}
                </h2>
                <span className="font-mono text-2xl font-bold text-sky-700 tabular-nums">
                  {config.watchMinutes} {t.minShort}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{d.rules.watchLengthDesc}</p>
              <input
                type="range"
                min={1}
                max={30}
                value={config.watchMinutes}
                onChange={(e) =>
                  onUpdateConfig({ ...config, watchMinutes: Number(e.target.value) })
                }
                className="mt-4 w-full accent-sky-600"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {[2, 5, 10, 15, 20, 30].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onUpdateConfig({ ...config, watchMinutes: m })}
                    className={`px-3.5 py-1.5 text-sm font-semibold rounded-lg cursor-pointer tabular-nums ${
                      config.watchMinutes === m
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {m} {t.minShort}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {d.rules.dailyLimitTitle}
                </h2>
                <span className="font-mono text-xl font-bold text-sky-700 tabular-nums">
                  {config.dailyLimitMinutes === 0
                    ? d.rules.unlimited
                    : `${config.dailyLimitMinutes} ${t.minShort}`}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{d.rules.dailyLimitDesc}</p>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[30, 60, 90, 0].map((limitVal) => {
                  const active = config.dailyLimitMinutes === limitVal;
                  return (
                    <button
                      key={limitVal}
                      type="button"
                      onClick={() =>
                        onUpdateConfig({ ...config, dailyLimitMinutes: limitVal })
                      }
                      className={`px-3 py-2.5 text-sm font-semibold rounded-xl cursor-pointer transition-colors tabular-nums ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {limitVal === 0 ? d.rules.unlimited : `${limitVal} ${t.minShort}`}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs font-medium text-slate-500 tabular-nums">
                {d.rules.todayProgressPrefix} {todayWatchMinutes} {t.minShort}
                {config.dailyLimitMinutes > 0
                  ? ` / ${config.dailyLimitMinutes} ${t.minShort}`
                  : ` · ${d.rules.unlimited}`}
              </p>
            </div>

            <div className="pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {d.rules.challengesCountTitle}
                </h2>
                <span className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                  {config.challengesPerRound}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{d.rules.challengesCountDesc}</p>
              <input
                type="range"
                min={1}
                max={10}
                value={config.challengesPerRound}
                onChange={(e) =>
                  onUpdateConfig({ ...config, challengesPerRound: Number(e.target.value) })
                }
                className="mt-4 w-full accent-emerald-600"
              />
            </div>

            <div className="pt-5 border-t border-slate-100">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.allowTapFallback}
                  onChange={(e) =>
                    onUpdateConfig({ ...config, allowTapFallback: e.target.checked })
                  }
                  className="mt-1 w-4 h-4 accent-sky-600"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-900">
                    {d.rules.tapFallbackLabel}
                  </span>
                  <span className="block text-xs text-slate-500">{d.rules.tapFallbackHint}</span>
                </span>
              </label>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">{d.rules.pinTitle}</h2>
              <p className="mt-1 text-sm text-slate-600">{d.rules.pinDesc}</p>
              <div className="mt-3 flex items-center gap-3">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinDraft}
                  onChange={(e) => {
                    setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setPinSaved(false);
                  }}
                  className="w-36 px-4 py-2.5 font-mono text-lg font-bold tracking-widest bg-slate-50 border border-slate-200 rounded-xl"
                />
                <button
                  type="button"
                  disabled={pinDraft.length !== 4}
                  onClick={() => {
                    onUpdateConfig({ ...config, pin: pinDraft });
                    setPinSaved(true);
                  }}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 rounded-xl cursor-pointer"
                >
                  {d.rules.savePinBtn}
                </button>
                {pinSaved && (
                  <span className="text-sm font-semibold text-emerald-700">{d.rules.saved}</span>
                )}
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100 space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {d.rules.backupTitle}
              </h2>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportConfig}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{d.rules.exportBtn}</span>
                </button>

                <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{d.rules.importBtn}</span>
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleImportConfig}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => onUpdateConfig({ ...DEFAULT_CONFIG })}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{d.rules.resetBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ACTIVITY LOG */}
      {tab === 'history' && (
        <div className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">{d.history.completedRounds}</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                {history.length}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">{d.history.repsCounted}</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-emerald-700 tabular-nums">
                {totalRepsLogged}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">{d.history.earnedWatchTime}</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-sky-700 tabular-nums">
                {totalWatchMins} {t.minShort}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">{d.history.interactionsLogged}</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                {interactions.length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {d.history.recentSessions}
              </h2>
              {(history.length > 0 || interactions.length > 0) && !user && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  {d.history.clearLocal}
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">{d.history.emptyState}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3 font-semibold">{d.history.colTime}</th>
                      <th className="px-5 py-3 font-semibold">{d.history.colVideo}</th>
                      <th className="px-5 py-3 font-semibold">{d.history.colChallenges}</th>
                      <th className="px-5 py-3 font-semibold">{d.history.colReps}</th>
                      <th className="px-5 py-3 font-semibold">{d.history.colWatchTime}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.map((entry) => (
                      <tr key={entry.id}>
                        <td className="px-5 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                          {new Date(entry.timestamp).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="px-5 py-3 font-medium text-slate-900 max-w-xs truncate">
                          {entry.videoTitle}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-slate-700">
                          {entry.challengesCompleted}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-emerald-700 font-semibold">
                          {entry.totalReps}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-sky-700 font-semibold">
                          {entry.watchMinutes} {t.minShort}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Granular User Interaction Log */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {d.history.interactionLogTitle}
              </h2>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {interactions.length}
              </span>
            </div>

            {interactions.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">
                {d.history.interactionEmpty}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3 font-semibold">{d.history.colTime}</th>
                      <th className="px-5 py-3 font-semibold">{d.history.colEvent}</th>
                      <th className="px-5 py-3 font-semibold">{d.history.colCategory}</th>
                      <th className="px-5 py-3 font-semibold">{d.history.colDetails}</th>
                      <th className="px-5 py-3 font-semibold">{d.history.colOutcome}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {interactions.slice(0, 60).map((item) => (
                      <tr key={item.id}>
                        <td className="px-5 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                          {new Date(item.timestamp).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </td>
                        <td className="px-5 py-3 font-medium text-slate-900 whitespace-nowrap">
                          {item.eventType.replace(/_/g, ' ')}
                        </td>
                        <td className="px-5 py-3 text-slate-600 whitespace-nowrap">
                          {item.category && item.category !== 'general'
                            ? ACTIVITY_META[item.category].label[uiLang]
                            : 'General'}
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span className="uppercase text-xs text-slate-500">{item.language}</span>
                        </td>
                        <td className="px-5 py-3 text-slate-700 max-w-md truncate">
                          <span className="font-medium text-slate-900">{item.label}</span>
                          {item.detail ? (
                            <span className="text-slate-500"> — {item.detail}</span>
                          ) : null}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap font-semibold">
                          <span
                            className={
                              item.outcome === 'success'
                                ? 'text-emerald-700'
                                : item.outcome === 'retry'
                                  ? 'text-amber-700'
                                  : item.outcome === 'error'
                                    ? 'text-rose-700'
                                    : 'text-slate-500'
                            }
                          >
                            {item.outcome === 'success'
                              ? 'OK'
                              : item.outcome === 'retry'
                                ? 'Retry'
                                : item.outcome === 'error'
                                  ? 'Issue'
                                  : 'Info'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: CLOUD ACCOUNT, SIMPLE USERNAME, ISSUE REPORT & BETA FEEDBACK */}
      {tab === 'account' && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Family Cloud Account & Simple Tester Name Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {d.account.cloudTitle}
                </h2>
                {user ? (
                  <div className="mt-4 space-y-3">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="font-semibold text-slate-900">
                        {cloudMeta?.displayName ||
                          user.displayName ||
                          d.account.familyAccountFallback}
                      </p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                      <p className="mt-2 text-xs font-semibold text-emerald-700">
                        {d.account.planActive}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500">{d.account.cloudSyncDesc}</p>
                  </div>
                ) : (
                  <div className="mt-3 space-y-4">
                    {/* Editable simple tester username for free guest beta */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <UserIcon className="w-3.5 h-3.5 text-sky-600" />
                        <span>{g.usernameLabel}</span>
                      </label>
                      <input
                        type="text"
                        value={testerUsername}
                        onChange={(e) => onChangeTesterUsername(e.target.value.slice(0, 60))}
                        placeholder={g.usernamePlaceholder}
                        className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                      <p className="text-[11px] text-slate-500">{g.usernameHint}</p>
                    </div>

                    <p className="text-sm text-slate-600">{d.account.signInDesc}</p>
                    <button
                      type="button"
                      onClick={onSignInGoogle}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl cursor-pointer"
                    >
                      {d.account.signInBtn}
                    </button>
                  </div>
                )}
              </div>

              {/* Quick Bug / Issue Reporter */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>{g.reportIssueTitle}</span>
                </h3>
                {issueSent ? (
                  <p className="mt-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                    {g.reportIssueSent}
                  </p>
                ) : (
                  <form onSubmit={handleReportQuickIssue} className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={issueText}
                      onChange={(e) => setIssueText(e.target.value.slice(0, 140))}
                      placeholder={g.reportIssuePlaceholder}
                      className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <button
                      type="submit"
                      disabled={!issueText.trim()}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 rounded-xl cursor-pointer whitespace-nowrap"
                    >
                      {g.reportIssueSend}
                    </button>
                  </form>
                )}
              </div>

              {user && (
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{d.account.signOutBtn}</span>
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setTab('admin')}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
                    >
                      <BarChart3 className="w-4 h-4" />
                      <span>Open Admin Analytics</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Beta Tester Feedback Form (works for BOTH Google users and simple-username guests!) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-sky-600" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {d.account.feedbackTitle}
                </h2>
              </div>
              <p className="mt-1 text-sm text-slate-600">{d.account.feedbackSubtitle}</p>
              {!user && <p className="mt-2 text-xs text-sky-700">{g.guestFeedbackHint}</p>}

              {fbSent ? (
                <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium">
                  {d.account.feedbackThanks}
                </div>
              ) : (
                <form onSubmit={handleSubmitBetaFeedback} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      {d.account.ratingLabel}
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setFbRating(n)}
                          className={`p-2 rounded-lg cursor-pointer ${
                            n <= fbRating ? 'text-amber-500 bg-amber-50' : 'text-slate-300'
                          }`}
                          aria-label={`${n}`}
                        >
                          <Star className="w-5 h-5 fill-current" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {d.account.planPrefLabel}
                    </label>
                    <select
                      value={fbPlan}
                      onChange={(e) =>
                        setFbPlan(e.target.value as 'monthly' | 'annual' | 'free_only')
                      }
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    >
                      <option value="monthly">{d.account.planMonthly}</option>
                      <option value="annual">{d.account.planAnnual}</option>
                      <option value="free_only">{d.account.planFree}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {d.account.notesLabel}
                    </label>
                    <textarea
                      rows={3}
                      value={fbComment}
                      onChange={(e) => setFbComment(e.target.value.slice(0, 500))}
                      placeholder={d.account.notesPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={fbSending || !fbComment.trim()}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 rounded-xl cursor-pointer"
                  >
                    {fbSending ? d.account.sending : d.account.submitFeedback}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: FOUNDER ADMIN ANALYTICS & ISSUE LOGS (strictly verified founder admin) */}
      {tab === 'admin' && isAdmin && (
        <div className="mt-6">
          <AdminAnalyticsPanel
            uiLang={uiLang}
            families={adminFamilies}
            feedback={adminFeedback}
            sessions={adminSessions}
            memoryStats={adminMemStats}
            loading={adminLoading}
            onRefresh={refreshAdminAnalytics}
            onClearGuestLogs={() => {
              void clearAdminGuestTelemetry().then((ok) => {
                if (ok) refreshAdminAnalytics();
              });
            }}
          />
        </div>
      )}
    </div>
  );
}
