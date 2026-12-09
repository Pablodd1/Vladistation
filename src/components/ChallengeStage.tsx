import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  HelpCircle,
  Mic,
  MicOff,
  Play,
  Plus,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import type {
  ActivityCategory,
  ChallengeItem,
  InteractionEventType,
  LanguageCode,
  ParentalConfig,
  SignLetter,
  TapChoice,
  YouTubeVideo,
} from '../types.ts';
import { ACTIVITY_META } from '../data/defaultBank.ts';
import { APP_I18N } from '../data/i18n.ts';
import {
  isSpeechRecognitionSupported,
  matchesAcceptedAnswer,
  playGentleRetry,
  playSuccessFanfare,
  speak,
  speakAndWait,
  speakCount,
  startContinuousListening,
  stopSpeaking,
  type ContinuousListenHandle,
} from '../utils/speech.ts';
import {
  createExerciseTracker,
  drawPoseSkeleton,
  type ExerciseTracker,
} from '../vision/poseExerciseEngine.ts';
import {
  createSignTracker,
  drawHandSkeleton,
  type SignTracker,
} from '../vision/handSignEngine.ts';
import {
  detectHandFrame,
  detectPoseFrame,
  ensureHandLandmarker,
  ensurePoseLandmarker,
} from '../vision/visionManager.ts';
import { VisualClueStage } from './VisualClueStage.tsx';

export interface LogInteractionPayload {
  eventType: InteractionEventType;
  label: string;
  detail?: string;
  category?: ActivityCategory | 'general';
  language: LanguageCode;
  outcome?: 'success' | 'retry' | 'info' | 'error';
}

interface ChallengeStageProps {
  config: ParentalConfig;
  uiLang: LanguageCode;
  video: YouTubeVideo;
  challenges: ChallengeItem[];
  roundNumber: number;
  watchMinutes: number;
  totalCompletedSoFar?: number;
  onLogInteraction: (entry: LogInteractionPayload) => void;
  onRequestMoreQuestions: (stats: { totalReps: number; completedCount: number }) => void;
  onCompleteRound: (stats: { totalReps: number }) => void;
  onCancel: () => void;
}

const WATCH_VOICE_KEYWORDS = [
  'video',
  'vídeo',
  'watch',
  'play',
  'ver',
  'mirar',
  'assistir',
  'regarder',
  'vidéo',
  'guarda',
  'guardare',
  'gade',
  'videyo',
  'видео',
  'смотреть',
];

const MORE_VOICE_KEYWORDS = [
  'more',
  'question',
  'questions',
  'again',
  'extra',
  'más',
  'mas',
  'mais',
  'pregunta',
  'preguntas',
  'pergunta',
  'perguntas',
  'otra',
  'outra',
  'plus',
  'encore',
  'più',
  'piu',
  'domande',
  'ancora',
  'altre',
  'plis',
  'kesyon',
  'ещё',
  'еще',
  'вопрос',
  'вопросы',
];

export function ChallengeStage({
  config,
  uiLang,
  video,
  challenges,
  roundNumber,
  watchMinutes,
  totalCompletedSoFar = 0,
  onLogInteraction,
  onRequestMoreQuestions,
  onCompleteRound,
  onCancel,
}: ChallengeStageProps) {
  const [qIndex, setQIndex] = useState(0);
  const [roundComplete, setRoundComplete] = useState(false);
  const [activeLang, setActiveLang] = useState<LanguageCode>(uiLang);
  const [feedback, setFeedback] = useState<'idle' | 'good' | 'retry'>('idle');
  const [clueVisible, setClueVisible] = useState(false);

  // Voice state
  const [listening, setListening] = useState(false);
  const [heardText, setHeardText] = useState('');
  const [micNote, setMicNote] = useState('');
  const listenHandleRef = useRef<ContinuousListenHandle | null>(null);
  const lastLoggedChallengeRef = useRef<string>('');

  // Vision state (only active during exercise or sign challenges)
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [repCount, setRepCount] = useState(0);
  const [inActivePose, setInActivePose] = useState(false);
  const [signProgress, setSignProgress] = useState(0);
  const [detectedLetter, setDetectedLetter] = useState<SignLetter | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const exerciseTrackerRef = useRef<ExerciseTracker | null>(null);
  const signTrackerRef = useRef<SignTracker | null>(null);
  const totalRepsRef = useRef(0);
  const gradingRef = useRef(false);
  const activeLangRef = useRef<LanguageCode>(uiLang);
  const onCompleteRoundRef = useRef(onCompleteRound);
  const onRequestMoreQuestionsRef = useRef(onRequestMoreQuestions);
  const onLogInteractionRef = useRef(onLogInteraction);
  const lastRetryLogRef = useRef(0);

  const challenge = challenges[qIndex];
  const needsCamera =
    !roundComplete && (challenge?.mechanic === 'exercise' || challenge?.mechanic === 'sign');
  const t = APP_I18N[activeLang];
  const targetReps = challenge?.targetReps ?? 5;

  useEffect(() => {
    activeLangRef.current = activeLang;
  }, [activeLang]);

  useEffect(() => {
    onCompleteRoundRef.current = onCompleteRound;
  }, [onCompleteRound]);

  useEffect(() => {
    onRequestMoreQuestionsRef.current = onRequestMoreQuestions;
  }, [onRequestMoreQuestions]);

  useEffect(() => {
    onLogInteractionRef.current = onLogInteraction;
  }, [onLogInteraction]);

  const stopCameraAndLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
  }, []);

  const cancelListening = useCallback(() => {
    if (listenHandleRef.current) {
      listenHandleRef.current.cancel();
      listenHandleRef.current = null;
    }
    setListening(false);
  }, []);

  // Immediately honor top-bar global language toggle at any moment
  useEffect(() => {
    setActiveLang(uiLang);
  }, [uiLang]);

  // Rotate language per question only when enabled AND multiple languages are active
  useEffect(() => {
    if (!challenge) return;
    if (config.rotateLanguages && config.languages.length > 1) {
      const startIdx = Math.max(0, config.languages.indexOf(uiLang));
      const nextLang = config.languages[(startIdx + qIndex) % config.languages.length];
      setActiveLang(nextLang);
    } else {
      setActiveLang(uiLang);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIndex]);

  const advanceSuccess = useCallback(
    (extraReps = 0) => {
      if (gradingRef.current) return;
      gradingRef.current = true;
      cancelListening();
      if (extraReps > 0) {
        totalRepsRef.current += extraReps;
      }
      playSuccessFanfare();
      setFeedback('good');
      const langNow = activeLangRef.current;
      speak(APP_I18N[langNow].challenge.goodJob, langNow, 'cheer');

      setTimeout(() => {
        setFeedback('idle');
        setClueVisible(false);
        setHeardText('');
        setMicNote('');
        gradingRef.current = false;

        if (qIndex + 1 >= challenges.length) {
          stopCameraAndLoop();
          cancelListening();
          stopSpeaking();
          setRoundComplete(true);
        } else {
          setQIndex((prev) => prev + 1);
        }
      }, 1450);
    },
    [cancelListening, challenges.length, qIndex, stopCameraAndLoop]
  );

  // Open stay-alive continuous mic (stays open until mouse click, matching speech, or cancel)
  const openContinuousMic = useCallback(
    (spokenLang: LanguageCode, item: ChallengeItem) => {
      cancelListening();
      if (gradingRef.current) return;
      if (!isSpeechRecognitionSupported()) {
        setMicNote(APP_I18N[spokenLang].challenge.micUnsupported);
        onLogInteractionRef.current({
          eventType: 'mic_error',
          label: 'Speech recognition unsupported',
          detail: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 60) : 'browser',
          category: item.activity,
          language: spokenLang,
          outcome: 'error',
        });
        return;
      }

      setMicNote('');
      setListening(true);

      const handle = startContinuousListening(
        spokenLang,
        {
          onTranscript: (combinedText, displayText, isFinal) => {
            if (gradingRef.current) return;
            setHeardText(displayText);

            if (item.accept && matchesAcceptedAnswer(combinedText, item.accept)) {
              cancelListening();
              onLogInteractionRef.current({
                eventType: 'voice_answer',
                label: item.prompt[spokenLang],
                detail: `Heard: "${displayText}"`,
                category: item.activity,
                language: spokenLang,
                outcome: 'success',
              });
              advanceSuccess(0);
              return;
            }

            // On a finalized non-matching phrase, show the visual clue & log retry WITHOUT turning off the mic!
            if (isFinal && displayText.trim().length > 1) {
              const now = Date.now();
              if (now - lastRetryLogRef.current > 2200) {
                lastRetryLogRef.current = now;
                setClueVisible(true);
                playGentleRetry();
                onLogInteractionRef.current({
                  eventType: 'voice_answer',
                  label: item.prompt[spokenLang],
                  detail: `Heard: "${displayText}"`,
                  category: item.activity,
                  language: spokenLang,
                  outcome: 'retry',
                });
              }
            }
          },
          onError: (code) => {
            if (code === 'not-allowed' || code === 'service-not-allowed') {
              setListening(false);
              setMicNote(APP_I18N[spokenLang].challenge.micBlocked);
              onLogInteractionRef.current({
                eventType: 'mic_error',
                label: 'Microphone blocked',
                detail: code,
                category: item.activity,
                language: spokenLang,
                outcome: 'error',
              });
            } else if (code === 'audio-capture') {
              setListening(false);
              setMicNote(APP_I18N[spokenLang].challenge.micRetry);
              onLogInteractionRef.current({
                eventType: 'mic_error',
                label: 'Microphone hardware capture error',
                detail: code,
                category: item.activity,
                language: spokenLang,
                outcome: 'error',
              });
            }
          },
          onEnd: () => {
            setListening(false);
            listenHandleRef.current = null;
          },
        },
        600000
      );

      listenHandleRef.current = handle;
    },
    [advanceSuccess, cancelListening]
  );

  const triggerTapRetry = useCallback(
    (item: ChallengeItem) => {
      if (gradingRef.current) return;
      gradingRef.current = true;
      cancelListening();
      playGentleRetry();
      setFeedback('retry');
      setClueVisible(true);
      const langNow = activeLangRef.current;
      const clueMsg = `${APP_I18N[langNow].challenge.tryAgain}. ${item.voiceClue[langNow]}`;
      void speakAndWait(clueMsg, langNow, 15000, 'excited').then(() => {
        setFeedback('idle');
        gradingRef.current = false;
        if (item.mechanic === 'spoken') {
          openContinuousMic(langNow, item);
        }
      });
    },
    [cancelListening, openContinuousMic]
  );

  // Run excited voice prompt + keep microphone continuously open until click or correct answer
  const runSpokenTurn = useCallback(
    async (spokenLang: LanguageCode, item: ChallengeItem) => {
      cancelListening();
      setHeardText('');
      setMicNote('');

      await speakAndWait(item.prompt[spokenLang], spokenLang, 15000, 'excited');
      if (gradingRef.current) return;
      openContinuousMic(spokenLang, item);
    },
    [cancelListening, openContinuousMic]
  );

  // Reset tracker & visual counters ONLY when moving to a new challenge (never reset reps on language toggle!)
  useEffect(() => {
    if (!challenge) return;
    gradingRef.current = false;
    setFeedback('idle');
    setClueVisible(false);
    setRepCount(0);
    setInActivePose(false);
    setSignProgress(0);
    setDetectedLetter(null);
    setHeardText('');
    setMicNote('');

    const logKey = `${roundNumber}-${qIndex}-${challenge.id}`;
    if (lastLoggedChallengeRef.current !== logKey) {
      lastLoggedChallengeRef.current = logKey;
      onLogInteractionRef.current({
        eventType: 'challenge_started',
        label: challenge.prompt[activeLangRef.current],
        detail: `${ACTIVITY_META[challenge.activity].label.en} (${challenge.tier})`,
        category: challenge.activity,
        language: activeLangRef.current,
        outcome: 'info',
      });
    }

    if (challenge.mechanic === 'spoken') {
      stopCameraAndLoop();
      exerciseTrackerRef.current = null;
      signTrackerRef.current = null;
    } else if (challenge.mechanic === 'exercise' && challenge.exerciseKind) {
      cancelListening();
      signTrackerRef.current = null;
      exerciseTrackerRef.current = createExerciseTracker(challenge.exerciseKind, targetReps);
    } else if (challenge.mechanic === 'sign' && challenge.signLetter) {
      cancelListening();
      exerciseTrackerRef.current = null;
      signTrackerRef.current = createSignTracker(challenge.signLetter, 7);
    }
  }, [challenge, targetReps, cancelListening, stopCameraAndLoop, roundNumber, qIndex]);

  // Speak instructions whenever challenge OR activeLang changes
  useEffect(() => {
    if (!challenge || roundComplete) return;
    if (challenge.mechanic === 'spoken') {
      void runSpokenTurn(activeLang, challenge);
    } else {
      speak(`${challenge.prompt[activeLang]} ${challenge.voiceClue[activeLang]}`, activeLang, 'excited');
    }

    return () => {
      cancelListening();
      stopSpeaking();
    };
  }, [challenge, activeLang, roundComplete, cancelListening, runSpokenTurn]);

  const handleChooseWatchVideo = useCallback(() => {
    cancelListening();
    stopSpeaking();
    onCompleteRoundRef.current({ totalReps: totalRepsRef.current });
  }, [cancelListening]);

  const handleChooseMoreQuestions = useCallback(() => {
    cancelListening();
    stopSpeaking();
    onRequestMoreQuestionsRef.current({
      totalReps: totalRepsRef.current,
      completedCount: challenges.length,
    });
  }, [cancelListening, challenges.length]);

  // Celebratory end-of-round voice prompt: ask if the kid wants more questions or to watch the video
  useEffect(() => {
    if (!roundComplete) return;
    let cancelled = false;

    const askKidNextStep = async () => {
      cancelListening();
      setHeardText('');
      setMicNote('');
      const copy = APP_I18N[activeLang].challenge;
      await speakAndWait(`${copy.roundCompleteTitle} ${copy.roundCompleteAsk}`, activeLang, 15000, 'excited');
      if (cancelled) return;
      if (!isSpeechRecognitionSupported()) return;

      setListening(true);
      const handle = startContinuousListening(
        activeLang,
        {
          onTranscript: (combinedText, displayText) => {
            if (cancelled) return;
            setHeardText(displayText);
            if (matchesAcceptedAnswer(combinedText, MORE_VOICE_KEYWORDS)) {
              cancelled = true;
              handleChooseMoreQuestions();
              return;
            }
            if (matchesAcceptedAnswer(combinedText, WATCH_VOICE_KEYWORDS)) {
              cancelled = true;
              handleChooseWatchVideo();
            }
          },
          onError: () => {
            setListening(false);
          },
          onEnd: () => {
            setListening(false);
            listenHandleRef.current = null;
          },
        },
        600000
      );
      listenHandleRef.current = handle;
    };

    void askKidNextStep();

    return () => {
      cancelled = true;
      cancelListening();
      stopSpeaking();
    };
  }, [roundComplete, activeLang, cancelListening, handleChooseMoreQuestions, handleChooseWatchVideo]);

  // Camera + Vision loop strictly scoped to exercise/sign challenges (does NOT restart on language switch!)
  useEffect(() => {
    if (!needsCamera || !challenge) {
      stopCameraAndLoop();
      return;
    }

    let cancelled = false;

    async function bootVision() {
      setCameraLoading(true);
      setCameraError(null);

      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error(APP_I18N[activeLangRef.current].challenge.cameraApiUnavailable);
        }

        if (!streamRef.current || !streamRef.current.active) {
          streamRef.current = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false,
          });
        }

        if (cancelled) return;
        const vid = videoRef.current;
        if (vid) {
          vid.srcObject = streamRef.current;
          await vid.play();
        }

        if (challenge.mechanic === 'exercise') {
          await ensurePoseLandmarker();
        } else {
          await ensureHandLandmarker();
        }

        if (cancelled) return;
        setCameraReady(true);
        setCameraLoading(false);

        let lastVideoTime = -1;

        const loop = () => {
          if (cancelled) return;
          const v = videoRef.current;
          const c = canvasRef.current;

          if (v && c && v.readyState >= 2 && v.currentTime !== lastVideoTime) {
            lastVideoTime = v.currentTime;
            const now = performance.now();
            const ctx = c.getContext('2d');
            if (ctx) {
              if (c.width !== c.clientWidth || c.height !== c.clientHeight) {
                c.width = c.clientWidth || 640;
                c.height = c.clientHeight || 480;
              }

              if (challenge.mechanic === 'exercise' && exerciseTrackerRef.current) {
                const poseLm = detectPoseFrame(v, now);
                const result = exerciseTrackerRef.current.tick(poseLm, now);
                drawPoseSkeleton(ctx, poseLm, c.width, c.height, result.inActivePose);
                setInActivePose(result.inActivePose);

                if (result.repJustIncremented) {
                  setRepCount(result.reps);
                  speakCount(result.reps, activeLangRef.current);
                }
                if (result.done && !gradingRef.current) {
                  onLogInteractionRef.current({
                    eventType: 'exercise_completed',
                    label: challenge.prompt[activeLangRef.current],
                    detail: `${result.reps} reps (camera)`,
                    category: challenge.activity,
                    language: activeLangRef.current,
                    outcome: 'success',
                  });
                  advanceSuccess(result.reps);
                  return;
                }
              } else if (challenge.mechanic === 'sign' && signTrackerRef.current) {
                const handLm = detectHandFrame(v, now);
                const result = signTrackerRef.current.tick(handLm);
                const matched = result.detected === signTrackerRef.current.expected;
                drawHandSkeleton(ctx, handLm, c.width, c.height, matched);
                setDetectedLetter(result.detected);
                setSignProgress(result.holdProgress);

                if (result.done && !gradingRef.current) {
                  onLogInteractionRef.current({
                    eventType: 'sign_completed',
                    label: challenge.prompt[activeLangRef.current],
                    detail: `ASL ${signTrackerRef.current.expected} (camera)`,
                    category: challenge.activity,
                    language: activeLangRef.current,
                    outcome: 'success',
                  });
                  advanceSuccess(0);
                  return;
                }
              }
            }
          }

          rafRef.current = requestAnimationFrame(loop);
        };

        rafRef.current = requestAnimationFrame(loop);
      } catch (err) {
        if (cancelled) return;
        setCameraLoading(false);
        setCameraReady(false);
        const msg =
          err instanceof Error
            ? err.message
            : APP_I18N[activeLangRef.current].challenge.cameraPermissionHint;
        setCameraError(msg);
        onLogInteractionRef.current({
          eventType: 'camera_error',
          label: `Camera error (${challenge.mechanic})`,
          detail: msg.slice(0, 100),
          category: challenge.activity,
          language: activeLangRef.current,
          outcome: 'error',
        });
      }
    }

    void bootVision();

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [needsCamera, challenge, advanceSuccess, stopCameraAndLoop]);

  // Clean up camera when leaving ChallengeStage completely
  useEffect(() => {
    return () => {
      stopCameraAndLoop();
      cancelListening();
      stopSpeaking();
    };
  }, [stopCameraAndLoop, cancelListening]);

  const handleTapChoice = (choice: TapChoice) => {
    if (gradingRef.current || !challenge) return;
    // Clicking/tapping an answer immediately closes the open microphone!
    cancelListening();
    onLogInteraction({
      eventType: 'tap_answer',
      label: challenge.prompt[activeLang],
      detail: `Clicked: "${choice.label}"`,
      category: challenge.activity,
      language: activeLang,
      outcome: choice.isCorrect ? 'success' : 'retry',
    });
    if (choice.isCorrect) {
      advanceSuccess(0);
    } else {
      triggerTapRetry(challenge);
    }
  };

  const handleManualRep = () => {
    if (gradingRef.current || challenge.mechanic !== 'exercise') return;
    const next = repCount + 1;
    setRepCount(next);
    speakCount(next, activeLang);
    if (next >= targetReps) {
      onLogInteraction({
        eventType: 'exercise_completed',
        label: challenge.prompt[activeLang],
        detail: `${next} reps (parent helper)`,
        category: challenge.activity,
        language: activeLang,
        outcome: 'success',
      });
      advanceSuccess(next);
    }
  };

  if (roundComplete) {
    const completedTotal = totalCompletedSoFar + challenges.length;
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
            <Trophy className="w-9 h-9" />
          </div>

          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 tabular-nums">
            {completedTotal} {t.challenge.completedCountLabel} · {watchMinutes} {t.minShort}
          </p>

          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
            {t.challenge.roundCompleteTitle}
          </h2>
          <p className="mt-3 text-lg sm:text-xl font-semibold text-slate-600 max-w-xl mx-auto text-balance">
            {t.challenge.roundCompleteAsk}
          </p>

          {/* Video preview card */}
          <div className="mt-6 max-w-md mx-auto flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-left">
            <img
              src={video.thumb}
              alt={video.title}
              referrerPolicy="no-referrer"
              className="w-24 aspect-video rounded-xl object-cover bg-slate-200 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-bold text-slate-900 line-clamp-2 leading-snug">
                {video.title}
              </p>
              <p className="mt-1 text-xs font-semibold text-emerald-700 tabular-nums">
                {watchMinutes} {t.minShort}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                speak(`${t.challenge.roundCompleteTitle} ${t.challenge.roundCompleteAsk}`, activeLang, 'excited')
              }
              aria-label={t.challenge.replayVoice}
              className="p-2.5 rounded-xl bg-white border border-slate-200 text-sky-700 hover:bg-sky-50 cursor-pointer shrink-0"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {/* Two giant touch-friendly choice buttons for kids */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <button
              type="button"
              onClick={handleChooseWatchVideo}
              className="py-5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-display text-xl sm:text-2xl font-extrabold flex items-center justify-center gap-3 shadow-md transition-all cursor-pointer"
            >
              <Play className="w-7 h-7 fill-current shrink-0" />
              <span>{t.challenge.watchVideoBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleChooseMoreQuestions}
              className="py-5 px-6 rounded-2xl bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white font-display text-xl sm:text-2xl font-extrabold flex items-center justify-center gap-3 shadow-md transition-all cursor-pointer"
            >
              <Sparkles className="w-7 h-7 shrink-0" />
              <span>{t.challenge.moreQuestionsBtn}</span>
            </button>
          </div>

          {/* Live voice choice indicator */}
          <div className="mt-6 flex flex-col items-center gap-1.5">
            <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
              {listening ? (
                <Mic className="w-4 h-4 text-sky-600 animate-pulse" />
              ) : (
                <MicOff className="w-4 h-4 text-slate-400" />
              )}
              <span>{t.challenge.orSayChoice}</span>
            </p>
            {heardText && (
              <p className="text-xs font-medium text-sky-700">
                {t.challenge.heardPrefix} “{heardText}”
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!challenge) return null;

  const activityInfo = ACTIVITY_META[challenge.activity];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
      {/* Top challenge progress bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              stopCameraAndLoop();
              cancelListening();
              stopSpeaking();
              onCancel();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.back}</span>
          </button>

          <div className="hidden sm:flex items-center gap-2.5 text-sm text-slate-600">
            <img
              src={video.thumb}
              alt={video.title}
              referrerPolicy="no-referrer"
              className="w-12 aspect-video rounded-md object-cover bg-slate-200"
            />
            <span className="font-medium text-slate-800 max-w-[220px] truncate">{video.title}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-slate-500">
              {config.watchMinutes} {t.minShort}
            </span>
          </div>
        </div>

        {/* Visual numbered progress steps for pre-readers */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-slate-500 tabular-nums mr-1">
            {t.challenge.roundLabel} {roundNumber}
          </span>
          {challenges.map((item, idx) => {
            const done = idx < qIndex;
            const current = idx === qIndex;
            return (
              <div
                key={`${item.id}-${idx}`}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-base tabular-nums transition-colors ${
                  done
                    ? 'bg-emerald-600 text-white'
                    : current
                      ? 'bg-sky-600 text-white ring-4 ring-sky-100'
                      : 'bg-slate-200 text-slate-500'
                }`}
              >
                {done ? <Check className="w-5 h-5 stroke-[3]" /> : idx + 1}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main two-zone educational stage */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left/Primary Visual Stage */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <p className="text-sm font-semibold text-slate-500">
              <span>{activityInfo.label[activeLang]}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="uppercase">{activeLang}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speak(challenge.prompt[activeLang], activeLang)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                <span>{t.challenge.replayVoice}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setClueVisible(true);
                  onLogInteraction({
                    eventType: 'hint_used',
                    label: challenge.prompt[activeLang],
                    detail: challenge.voiceClue[activeLang],
                    category: challenge.activity,
                    language: activeLang,
                    outcome: 'info',
                  });
                  speak(challenge.voiceClue[activeLang], activeLang, 'excited');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{t.challenge.giveClue}</span>
              </button>
            </div>
          </div>

          {needsCamera ? (
            <div className="relative w-full aspect-[4/3] bg-slate-900 rounded-2xl overflow-hidden">
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none"
              />

              {/* Live Exercise Rep Counter HUD overlay */}
              {challenge.mechanic === 'exercise' && (
                <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-sm text-white px-5 py-3 rounded-2xl flex items-baseline gap-2">
                  <span className="font-display text-5xl font-extrabold tabular-nums text-emerald-400 leading-none">
                    {repCount}
                  </span>
                  <span className="font-display text-2xl font-bold text-slate-300 tabular-nums">
                    / {targetReps}
                  </span>
                </div>
              )}

              {/* Live Pose Posture Indicator */}
              {challenge.mechanic === 'exercise' && cameraReady && (
                <div
                  className={`absolute top-4 right-4 backdrop-blur-sm px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    inActivePose
                      ? 'bg-emerald-600/90 text-white'
                      : 'bg-slate-950/80 text-white'
                  }`}
                >
                  {inActivePose ? t.challenge.greatPose : t.challenge.moveInView}
                </div>
              )}

              {/* Live ASL Hold Progress Overlay */}
              {challenge.mechanic === 'sign' && cameraReady && (
                <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-sm text-white px-4 py-3 rounded-2xl flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full border-4 border-slate-700 flex items-center justify-center relative">
                    <span className="font-display text-xl font-extrabold text-amber-400">
                      {detectedLetter || '–'}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-slate-300">{t.challenge.holdMatch}</p>
                    <div className="mt-1 w-28 h-2.5 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-100"
                        style={{ width: `${Math.round(signProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Camera loading or error overlay */}
              {(cameraLoading || cameraError) && (
                <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-6 text-center text-white">
                  <Camera className="w-10 h-10 text-sky-400 mb-3" />
                  <p className="font-display text-lg font-bold">
                    {cameraLoading ? t.challenge.cameraLoading : t.challenge.cameraNotConnected}
                  </p>
                  {cameraError && (
                    <p className="mt-2 text-sm text-slate-300 max-w-sm">{cameraError}</p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center min-h-[280px] sm:min-h-[340px] bg-slate-50/70 rounded-2xl border border-slate-100 p-6">
              <VisualClueStage visual={challenge.visual} lang={activeLang} />
            </div>
          )}

          {/* Feedback banner inside stage */}
          {feedback !== 'idle' && (
            <div
              className={`absolute inset-0 flex items-center justify-center backdrop-blur-xs animate-pop ${
                feedback === 'good' ? 'bg-emerald-600/90' : 'bg-amber-600/90'
              }`}
            >
              <div className="text-center text-white px-6">
                <p className="font-display text-4xl sm:text-5xl font-extrabold">
                  {feedback === 'good' ? t.challenge.goodJob : t.challenge.tryAgain}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right/Control & Voice Clue Deck */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight text-balance">
              {challenge.prompt[activeLang]}
            </h2>

            {clueVisible && (
              <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-base font-medium animate-pop">
                {challenge.voiceClue[activeLang]}
              </div>
            )}

            {/* Exercise visual rep dots & silhouette guide */}
            {challenge.mechanic === 'exercise' && (
              <div className="mt-5 space-y-5">
                <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <VisualClueStage visual={challenge.visual} lang={activeLang} compact />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-500">
                      {t.challenge.detectedReps}
                    </p>
                    <p className="font-display text-4xl font-extrabold text-emerald-700 tabular-nums">
                      {repCount} / {targetReps}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {Array.from({ length: targetReps }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold tabular-nums transition-colors ${
                            idx < repCount
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {idx + 1}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Parent/no-camera rep helper */}
                <button
                  type="button"
                  onClick={handleManualRep}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.challenge.manualRepHelper}</span>
                </button>
              </div>
            )}

            {/* ASL Sign visual hand diagram */}
            {challenge.mechanic === 'sign' && (
              <div className="mt-5 space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center">
                  <VisualClueStage visual={challenge.visual} lang={activeLang} compact />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onLogInteraction({
                      eventType: 'sign_completed',
                      label: challenge.prompt[activeLang],
                      detail: `ASL ${challenge.signLetter || ''} (parent helper)`,
                      category: challenge.activity,
                      language: activeLang,
                      outcome: 'success',
                    });
                    advanceSuccess(0);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{t.challenge.manualSignHelper}</span>
                </button>
              </div>
            )}

            {/* Spoken / Visual Tap Answer Zone */}
            {challenge.mechanic === 'spoken' && (
              <div className="mt-5 space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    if (listening) {
                      cancelListening();
                    } else {
                      openContinuousMic(activeLang, challenge);
                    }
                  }}
                  className={`w-full py-4 px-5 rounded-2xl font-display text-lg font-bold flex items-center justify-center gap-3 transition-colors cursor-pointer ${
                    listening
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  {listening ? <Mic className="w-6 h-6 animate-pulse" /> : <MicOff className="w-5 h-5" />}
                  <span>{listening ? t.challenge.listenHint : t.challenge.speakNow}</span>
                </button>

                {heardText && (
                  <p className="text-center text-base font-semibold text-sky-700">
                    {t.challenge.heardPrefix} “{heardText}”
                  </p>
                )}

                {micNote && <p className="text-center text-sm text-slate-500">{micNote}</p>}

                {config.allowTapFallback &&
                  challenge.tapChoices &&
                  challenge.tapChoices.length > 0 && (
                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-xs font-medium text-slate-500 mb-3 text-center">
                        {t.challenge.tapOrSpeak}
                      </p>
                      <div className="grid grid-cols-3 gap-3">
                        {challenge.tapChoices.map((choice, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleTapChoice(choice)}
                            className="min-h-[90px] p-3.5 rounded-2xl border-2 border-slate-200 hover:border-sky-500 active:border-sky-600 bg-white hover:bg-sky-50/40 flex flex-col items-center justify-center gap-2 transition-all active:scale-[0.96] cursor-pointer"
                          >
                            {choice.colorHex && (
                              <span
                                className="w-11 h-11 rounded-full border-2 border-slate-200 shrink-0"
                                style={{ backgroundColor: choice.colorHex }}
                              />
                            )}
                            <span className="font-display text-lg sm:text-xl font-extrabold text-slate-900 leading-tight text-center">
                              {choice.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            )}
          </div>

          <p className="text-xs text-slate-400 text-center">
            {challenge.mechanic === 'exercise'
              ? `${t.challenge.exerciseHint} · ${t.challenge.supervisionNote}`
              : challenge.mechanic === 'sign'
                ? `${t.challenge.signHint} · ${t.challenge.supervisionNote}`
                : `${t.challenge.touchVoiceHint} · ${t.challenge.supervisionNote}`}
          </p>
        </div>
      </div>
    </div>
  );
}
