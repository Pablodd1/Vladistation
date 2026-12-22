import { useEffect, useState } from 'react';
import {
  Check,
  Film,
  Play,
  ShieldCheck,
  User as UserIcon,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { LanguageCode } from '../types.ts';
import { APP_I18N } from '../data/i18n.ts';
import { BETA_GUIDE_I18N } from '../data/betaGuides.ts';
import { LANDING_STORY_I18N } from '../data/heroPresentation.ts';
import { speak, stopSpeaking, unlockAudio } from '../utils/speech.ts';
import { HeroVideoPresentation } from './HeroVideoPresentation.tsx';
import vladistationLogo from '../assets/images/vladistation_logo_1796684326983.jpg';

export const LOGO_SRC = vladistationLogo;
export const APP_SLOGAN = 'Kids play to watch, parents stay in control.';

interface WelcomeLandingProps {
  uiLang: LanguageCode;
  testerUsername: string;
  onChangeTesterUsername: (name: string) => void;
  authLoading: boolean;
  authError: string | null;
  autoReadInstructions: boolean;
  onToggleAutoRead: () => void;
  onSignInGoogle: () => void;
  onContinueGuestDemo: (username: string) => void;
}

export function WelcomeLanding({
  uiLang,
  testerUsername,
  onChangeTesterUsername,
  authLoading,
  authError,
  autoReadInstructions,
  onToggleAutoRead,
  onSignInGoogle,
  onContinueGuestDemo,
}: WelcomeLandingProps) {
  const t = APP_I18N[uiLang];
  const g = BETA_GUIDE_I18N[uiLang];
  const story = LANDING_STORY_I18N[uiLang];

  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [startNarratedNonce, setStartNarratedNonce] = useState(0);

  useEffect(() => {
    if (!autoReadInstructions) return;
    speak(t.welcome.spokenIntro, uiLang);
    return () => {
      stopSpeaking();
    };
  }, [autoReadInstructions, uiLang, t.welcome.spokenIntro]);

  const handleLaunchFullPresentation = () => {
    unlockAudio();
    setCinemaOpen(true);
    setStartNarratedNonce((n) => n + 1);
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-10 space-y-8 sm:space-y-14">
      {/* SECTION 1: HERO — Clear Problem-Solution Promise + 16:9 Narrated Video Presentation */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-center">
        {/* Left Column (5 cols): Proposition + Quick Start */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <img
              src={LOGO_SRC}
              alt="Vladistation Kids logo"
              referrerPolicy="no-referrer"
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl object-cover border border-slate-200 bg-white shrink-0"
            />
            <p className="text-[11px] sm:text-xs font-semibold text-sky-700 leading-snug">
              {story.kicker}
            </p>
          </div>

          <h1 className="mt-3 sm:mt-5 font-display text-2xl sm:text-4xl lg:text-[2.55rem] font-extrabold tracking-tight text-slate-900 leading-[1.1] text-balance">
            {story.heroHeadline}
          </h1>

          <p className="mt-2.5 sm:mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            {story.heroSubheadline}
          </p>

          {/* Simple Username Quick Start (no password needed — compact beta logging) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onContinueGuestDemo(testerUsername);
            }}
            className="mt-4 sm:mt-6 p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200 space-y-2"
          >
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <UserIcon className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>{g.usernameLabel}</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={testerUsername}
                onChange={(e) => onChangeTesterUsername(e.target.value.slice(0, 60))}
                placeholder={g.usernamePlaceholder}
                className="flex-1 px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-display font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{g.startWithNameBtn}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">{g.usernameHint}</p>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLaunchFullPresentation}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Film className="w-4 h-4 text-sky-400 shrink-0" />
              <span>{story.watchFullBtn}</span>
            </button>

            <button
              type="button"
              disabled={authLoading}
              onClick={onSignInGoogle}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 disabled:opacity-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{authLoading ? t.welcome.signingIn : t.welcome.signInGoogle}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                unlockAudio();
                speak(t.welcome.spokenIntro, uiLang);
              }}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{t.readInstructions}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                unlockAudio();
                onToggleAutoRead();
              }}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                autoReadInstructions
                  ? 'text-emerald-800 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                  : 'text-slate-600 bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              {autoReadInstructions ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>{autoReadInstructions ? t.autoReadOn : t.autoReadOff}</span>
            </button>
          </div>

          {authError && <p className="mt-3 text-sm font-medium text-rose-600">{authError}</p>}

          <p className="mt-4 text-xs text-slate-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{t.welcome.cameraPrivacy}</span>
          </p>
        </div>

        {/* Right Column (7 cols): 6-Chapter Narrated HD Video Presentation */}
        <div className="lg:col-span-7">
          <HeroVideoPresentation
            uiLang={uiLang}
            cinemaOpen={cinemaOpen}
            onOpenCinema={() => setCinemaOpen(true)}
            onCloseCinema={() => setCinemaOpen(false)}
            startNarratedNonce={startNarratedNonce}
          />
        </div>
      </section>

      {/* SECTION 2: THE PROBLEM VS. THE SOLUTION — Editorial Contrast */}
      <section className="pt-2 border-t border-slate-200">
        <div className="pt-6 sm:pt-8 max-w-2xl">
          <p className="text-xs font-semibold text-rose-700">{story.problemSectionEyebrow}</p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
            {story.problemSectionTitle}
          </h2>
        </div>

        <div className="mt-5 sm:mt-7 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-stretch">
          {/* Before: The Problem */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 flex flex-col">
            <p className="text-xs font-semibold text-rose-700">{story.beforeLabel}</p>
            <h3 className="mt-2 font-display text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight text-balance">
              {story.beforeHeadline}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 leading-relaxed">
              {story.beforePoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* After: The Vladistation Loop */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7 flex flex-col text-white">
            <p className="text-xs font-semibold text-emerald-300">{story.afterLabel}</p>
            <h3 className="mt-2 font-display text-lg sm:text-xl font-extrabold text-white tracking-tight text-balance">
              {story.afterHeadline}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-200 leading-relaxed">
              {story.afterPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 3: 4 DEVELOPMENTAL PILLARS — Asymmetric Editorial Bento Grid */}
      <section className="pt-2 border-t border-slate-200">
        <div className="pt-6 sm:pt-8 max-w-2xl">
          <p className="text-xs font-semibold text-sky-700">{story.pillarsEyebrow}</p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
            {story.pillarsTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            {story.pillarsSubtitle}
          </p>
        </div>

        <div className="mt-6 sm:mt-7 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
          {story.pillars.map((pillar, idx) => {
            const spanClass =
              idx === 0 || idx === 3 ? 'lg:col-span-7 bg-white' : 'lg:col-span-5 bg-slate-50/80';
            return (
              <div
                key={pillar.num}
                className={`${spanClass} border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-mono text-sm font-bold text-sky-700 tabular-nums">
                      {pillar.num}.
                    </span>
                    <span className="text-xs font-medium text-slate-500 text-right">
                      {pillar.outcome}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{pillar.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: HOW EVERY SESSION WORKS — Clean 3-Step Editorial Strip */}
      <section className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 sm:pb-6 border-b border-slate-100">
          <div>
            <p className="text-xs font-semibold text-slate-500">{t.welcome.howItWorksEyebrow}</p>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              {t.welcome.howItWorksTitle}
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            <span>{t.welcome.worksOnDevices}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-slate-800">{t.welcome.languagesBadge}</span>
          </p>
        </div>

        <ol className="mt-4 sm:mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          <li className="space-y-1.5 sm:space-y-2">
            <span className="font-mono text-sm font-bold text-sky-700">01.</span>
            <p className="font-display text-base sm:text-lg font-bold text-slate-900">
              {t.welcome.step1Title}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">{t.welcome.step1Body}</p>
          </li>
          <li className="space-y-1.5 sm:space-y-2 pt-3 border-t border-slate-100 md:pt-0 md:border-t-0 md:border-l md:border-slate-100 md:pl-8">
            <span className="font-mono text-sm font-bold text-emerald-700">02.</span>
            <p className="font-display text-base sm:text-lg font-bold text-slate-900">
              {t.welcome.step2Title}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">{t.welcome.step2Body}</p>
          </li>
          <li className="space-y-1.5 sm:space-y-2 pt-3 border-t border-slate-100 md:pt-0 md:border-t-0 md:border-l md:border-slate-100 md:pl-8">
            <span className="font-mono text-sm font-bold text-amber-700">03.</span>
            <p className="font-display text-base sm:text-lg font-bold text-slate-900">
              {t.welcome.step3Title}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">{t.welcome.step3Body}</p>
          </li>
        </ol>
      </section>

      {/* SECTION 5: FREE BETA & UPCOMING $9.99/MONTH PLAN (NOT CHARGING YET) */}
      <section className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
        <div>
          <p className="text-xs font-semibold text-emerald-700">{t.welcome.betaOpen}</p>
          <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-slate-900">
            {t.welcome.betaTitle}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-xl leading-relaxed">
            {t.welcome.betaBody}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-row gap-3 sm:gap-4 shrink-0">
          <div className="px-3.5 py-3.5 sm:px-5 sm:py-4 rounded-2xl bg-slate-50 border border-slate-200 min-w-0 sm:min-w-[200px]">
            <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
              {t.welcome.betaPlanLabel}
            </p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
              $0
              <span className="text-xs sm:text-sm font-medium text-slate-500">
                {' '}
                {t.welcome.betaPlanSub}
              </span>
            </p>
            <p className="mt-1.5 text-[11px] sm:text-xs text-emerald-700 font-medium flex items-center gap-1">
              <Check className="w-3.5 h-3.5 shrink-0" /> <span>{t.welcome.betaPlanActive}</span>
            </p>
          </div>

          <div className="px-3.5 py-3.5 sm:px-5 sm:py-4 rounded-2xl bg-sky-50/60 border border-sky-200 min-w-0 sm:min-w-[200px]">
            <p className="text-[11px] sm:text-xs font-semibold text-sky-800">
              {t.welcome.foundingLabel}
            </p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
              $9.99
              <span className="text-xs sm:text-sm font-medium text-slate-500">
                {' '}
                {t.welcome.foundingSub}
              </span>
            </p>
            <p className="mt-1.5 text-[11px] sm:text-xs text-slate-600">
              {t.welcome.foundingNote}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
