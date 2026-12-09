export type LanguageCode = 'es' | 'en' | 'ru' | 'fr' | 'it' | 'ht' | 'pt';

export type AgeTier = '3-5' | '6-8' | '9-12';

export type ActivityCategory =
  | 'physical'
  | 'numerical'
  | 'alphanumerical'
  | 'sign'
  | 'language'
  | 'translation';

export type ChallengeMechanic = 'spoken' | 'exercise' | 'sign';

export type ExerciseKind =
  | 'jumping_jack'
  | 'arms_up'
  | 'squat'
  | 'touch_nose'
  | 'punch'
  | 'pushup';

export type SignLetter = 'A' | 'B' | 'D' | 'F' | 'L' | 'O' | 'S' | 'U' | 'V' | 'W' | 'Y';

export type FoodItemId =
  | 'salad'
  | 'carrot'
  | 'broccoli'
  | 'tomato'
  | 'cucumber'
  | 'avocado'
  | 'lettuce'
  | 'apple'
  | 'banana'
  | 'strawberry'
  | 'corn'
  | 'egg'
  | 'cheese'
  | 'bread';

export type VisualClue =
  | {
      kind: 'color';
      hex: string;
      borderHex?: string;
      name: Record<LanguageCode, string>;
    }
  | {
      kind: 'count_dots';
      groups: Array<{ count: number; color: string }>;
      operator?: '+' | '-' | '×' | '÷';
      equationText?: string;
    }
  | {
      kind: 'number_card';
      value: string;
      accent: string;
    }
  | {
      kind: 'letter_card';
      value: string;
      accent: string;
      phonetic?: string;
    }
  | {
      kind: 'shape';
      shape: 'triangle' | 'circle' | 'square' | 'star' | 'heart';
      color: string;
    }
  | {
      kind: 'food';
      item: FoodItemId;
      accent: string;
    }
  | {
      kind: 'symbol';
      symbol:
        | 'sun'
        | 'moon'
        | 'mars'
        | 'earth'
        | 'jupiter'
        | 'ear'
        | 'eye'
        | 'nose'
        | 'hand'
        | 'ocean'
        | 'bone'
        | 'cat'
        | 'dog'
        | 'apple'
        | 'banana'
        | 'book';
      accent: string;
    }
  | {
      kind: 'translation';
      fromLang: LanguageCode;
      toLang: LanguageCode;
      sourceWord: string;
      colorHex?: string;
      numberVal?: string;
      foodItem?: FoodItemId;
    }
  | {
      kind: 'exercise';
      exerciseKind: ExerciseKind;
    }
  | {
      kind: 'sign';
      letter: SignLetter;
    };

export interface TapChoice {
  label: string;
  value: string;
  colorHex?: string;
  isCorrect: boolean;
}

export interface ChallengeItem {
  id: string;
  tier: AgeTier;
  activity: ActivityCategory;
  mechanic: ChallengeMechanic;
  prompt: Record<LanguageCode, string>;
  voiceClue: Record<LanguageCode, string>;
  accept?: string[];
  exerciseKind?: ExerciseKind;
  targetReps?: number;
  signLetter?: SignLetter;
  visual: VisualClue;
  tapChoices?: TapChoice[];
  isCustom?: boolean;
}

export interface YouTubeChannelProfile {
  id: string;
  channelId: string;
  name: string;
  enabled: boolean;
  accentColor: string;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  thumb: string;
  published: string;
  channelTitle: string;
  channelId: string;
}

export interface ParentalConfig {
  childName: string;
  pin: string;
  ageTier: AgeTier;
  languages: LanguageCode[];
  primaryLanguage: LanguageCode;
  rotateLanguages: boolean;
  enabledActivities: ActivityCategory[];
  challengesPerRound: number;
  watchMinutes: number;
  dailyLimitMinutes: number; // 0 = unlimited, or 30 / 60 / 90 minutes per day
  allowTapFallback: boolean;
  allowKidSearch: boolean;
  channels: YouTubeChannelProfile[];
  customChallenges: ChallengeItem[];
  exerciseRepOverrides: Partial<Record<ExerciseKind, number>>;
}

export interface SessionLogEntry {
  id: string;
  timestamp: number;
  videoTitle: string;
  videoId: string;
  challengesCompleted: number;
  totalReps: number;
  watchMinutes: number;
  categories: ActivityCategory[];
}

export type InteractionEventType =
  | 'video_selected'
  | 'challenge_started'
  | 'voice_answer'
  | 'tap_answer'
  | 'exercise_completed'
  | 'sign_completed'
  | 'hint_used'
  | 'round_completed'
  | 'video_unlocked'
  | 'language_changed'
  | 'parent_opened'
  | 'camera_error'
  | 'mic_error'
  | 'video_error'
  | 'channel_error'
  | 'issue_reported';

export interface InteractionLogEntry {
  id: string;
  timestamp: number;
  eventType: InteractionEventType;
  category: ActivityCategory | 'general';
  language: LanguageCode;
  outcome: 'success' | 'retry' | 'info' | 'error';
  label: string;
  detail: string;
}

export interface TesterSessionDigest {
  sessionId: string;
  authMode: 'guest' | 'google';
  ownerId: string;
  username: string;
  childName: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  primaryLang: LanguageCode;
  languagesUsed: LanguageCode[];
  categoriesUsed: ActivityCategory[];
  roundsCompleted: number;
  challengesCompleted: number;
  retriesCount: number;
  hintsUsed: number;
  repsCount: number;
  watchMinutes: number;
  issueCount: number;
  events: string[];
  issues: string[];
  createdAtMs: number;
  updatedAtMs: number;
}

export interface Landmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}
