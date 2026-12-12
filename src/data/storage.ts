import type {
  ActivityCategory,
  ChallengeItem,
  InteractionLogEntry,
  ParentalConfig,
  SessionLogEntry,
} from '../types.ts';
import { DEFAULT_CHALLENGES, DEFAULT_CONFIG } from './defaultBank.ts';
import {
  generateDynamicAlphanumerical,
  generateDynamicColor,
  generateDynamicFood,
  generateDynamicNumerical,
  generateDynamicTranslation,
} from './dynamicGenerator.ts';

const CONFIG_KEY = 'vladistation_kids_config_v3';
const HISTORY_KEY = 'vladistation_kids_history_v3';
const INTERACTIONS_KEY = 'vladistation_kids_interactions_v1';
const RECENT_IDS_KEY = 'vladistation_kids_recent_ids_v3';

export function loadParentalConfig(): ParentalConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw) as Partial<ParentalConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      languages:
        Array.isArray(parsed.languages) && parsed.languages.length > 0
          ? parsed.languages
          : DEFAULT_CONFIG.languages,
      enabledActivities:
        Array.isArray(parsed.enabledActivities) && parsed.enabledActivities.length > 0
          ? parsed.enabledActivities
          : DEFAULT_CONFIG.enabledActivities,
      channels: (() => {
        if (!Array.isArray(parsed.channels) || parsed.channels.length === 0) {
          return DEFAULT_CONFIG.channels;
        }
        const ids = parsed.channels.map((c) => c.id).sort().join(',');
        const isUntouchedLegacyDefault =
          ids === 'ch-cocomelon,ch-pbskids,ch-sesame,ch-supersimple';
        if (isUntouchedLegacyDefault) {
          return DEFAULT_CONFIG.channels;
        }
        return parsed.channels.map((ch) =>
          ch.channelId === 'UCrNnk0wDeJCz11w823x0B9w'
            ? { ...ch, channelId: 'UCrNnk0wFBnCS1awGjq_ijGQ' }
            : ch
        );
      })(),
      customChallenges: Array.isArray(parsed.customChallenges) ? parsed.customChallenges : [],
      exerciseRepOverrides: parsed.exerciseRepOverrides || {},
      challengesPerRound: Math.min(10, Math.max(1, Number(parsed.challengesPerRound) || 3)),
      watchMinutes: Math.min(30, Math.max(1, Number(parsed.watchMinutes) || 5)),
      dailyLimitMinutes:
        parsed.dailyLimitMinutes === 0 ||
        parsed.dailyLimitMinutes === 30 ||
        parsed.dailyLimitMinutes === 60 ||
        parsed.dailyLimitMinutes === 90
          ? parsed.dailyLimitMinutes
          : DEFAULT_CONFIG.dailyLimitMinutes,
    };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function saveParentalConfig(config: ParentalConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadSessionHistory(): SessionLogEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SessionLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendSessionHistory(entry: SessionLogEntry): SessionLogEntry[] {
  const next = [entry, ...loadSessionHistory()].slice(0, 50);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function clearSessionHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
}

export function getTodayWatchMinutes(history: SessionLogEntry[]): number {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  return history.reduce((sum, entry) => {
    const dt = new Date(entry.timestamp);
    if (dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d) {
      return sum + (Number(entry.watchMinutes) || 0);
    }
    return sum;
  }, 0);
}

export function loadInteractionHistory(): InteractionLogEntry[] {
  try {
    const raw = localStorage.getItem(INTERACTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as InteractionLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendInteractionHistory(entry: InteractionLogEntry): InteractionLogEntry[] {
  const next = [entry, ...loadInteractionHistory()].slice(0, 120);
  try {
    localStorage.setItem(INTERACTIONS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function clearInteractionHistory(): void {
  try {
    localStorage.removeItem(INTERACTIONS_KEY);
  } catch {
    // Ignore
  }
}

function loadRecentUsedIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function saveRecentUsedIds(ids: string[]): void {
  try {
    localStorage.setItem(RECENT_IDS_KEY, JSON.stringify(ids.slice(-80)));
  } catch {
    // Ignore
  }
}

export function getAllStaticChallenges(config: ParentalConfig): ChallengeItem[] {
  const combined = [...config.customChallenges, ...DEFAULT_CHALLENGES];
  return combined.map((item) => {
    if (item.mechanic === 'exercise' && item.exerciseKind) {
      const override = config.exerciseRepOverrides[item.exerciseKind];
      if (typeof override === 'number' && override >= 1) {
        return { ...item, targetReps: override };
      }
    }
    return item;
  });
}

function createDynamicForCategory(
  category: ActivityCategory,
  config: ParentalConfig
): ChallengeItem | null {
  if (category === 'numerical') return generateDynamicNumerical(config.ageTier);
  if (category === 'alphanumerical') return generateDynamicAlphanumerical(config.ageTier);
  if (category === 'language') {
    return Math.random() < 0.6
      ? generateDynamicFood(config.ageTier, config.primaryLanguage)
      : generateDynamicColor(config.ageTier, config.primaryLanguage);
  }
  if (category === 'translation') return generateDynamicTranslation(config.ageTier, config.languages);
  return null;
}

/**
 * Picks N fresh, non-repeating challenges matching the parental activity mix and age tier.
 * Blends curated static items (physical, ASL, custom) with infinite dynamically generated items
 * and remembers recently-asked IDs in localStorage across page reloads!
 */
export function pickRoundChallenges(config: ParentalConfig): ChallengeItem[] {
  const allStatic = getAllStaticChallenges(config);
  const recentIds = new Set(loadRecentUsedIds());
  const categories = [...config.enabledActivities].sort(() => Math.random() - 0.5);
  const picked: ChallengeItem[] = [];
  const chosenStaticInRound = new Set<string>();

  for (let i = 0; i < config.challengesPerRound; i++) {
    const cat = categories[i % categories.length];

    // Check custom parent challenges first for this category
    const customPool = config.customChallenges.filter(
      (q) => q.activity === cat && !recentIds.has(q.id) && !chosenStaticInRound.has(q.id)
    );
    if (customPool.length > 0 && Math.random() < 0.6) {
      const chosen = customPool[Math.floor(Math.random() * customPool.length)];
      picked.push(chosen);
      chosenStaticInRound.add(chosen.id);
      recentIds.add(chosen.id);
      continue;
    }

    // For numerical, alphanumerical, language, translation: use fresh infinite dynamic generator
    // 75% of the time (or 100% if no static unused items exist) so questions virtually never repeat!
    const staticPool = allStatic.filter(
      (q) =>
        q.activity === cat &&
        q.tier === config.ageTier &&
        !recentIds.has(q.id) &&
        !chosenStaticInRound.has(q.id)
    );

    const dynamicCandidate = createDynamicForCategory(cat, config);
    if (dynamicCandidate && (staticPool.length === 0 || Math.random() < 0.78)) {
      picked.push(dynamicCandidate);
      continue;
    }

    if (staticPool.length > 0) {
      const chosen = staticPool[Math.floor(Math.random() * staticPool.length)];
      picked.push(chosen);
      chosenStaticInRound.add(chosen.id);
      recentIds.add(chosen.id);
      continue;
    }

    // Pool exhausted for this tier (e.g., Physical or ASL): pull from any tier of that category or recycle
    const fallbackPool = allStatic.filter(
      (q) => q.activity === cat && !chosenStaticInRound.has(q.id)
    );
    if (fallbackPool.length > 0) {
      const chosen = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
      picked.push(chosen);
      chosenStaticInRound.add(chosen.id);
      recentIds.add(chosen.id);
    } else if (dynamicCandidate) {
      picked.push(dynamicCandidate);
    } else {
      picked.push(generateDynamicNumerical(config.ageTier));
    }
  }

  // If every static item in enabled categories has been seen, reset recent IDs cleanly
  const remainingStatic = allStatic.filter(
    (q) => config.enabledActivities.includes(q.activity) && !recentIds.has(q.id)
  );
  if (remainingStatic.length === 0) {
    saveRecentUsedIds([]);
  } else {
    saveRecentUsedIds(Array.from(recentIds));
  }

  return picked;
}
