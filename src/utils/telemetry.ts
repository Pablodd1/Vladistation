import type {
  ActivityCategory,
  InteractionEventType,
  InteractionLogEntry,
  LanguageCode,
  TesterSessionDigest,
} from '../types.ts';
import { auth, upsertCloudTesterSession } from '../firebase.ts';

const TESTER_NAME_KEY = 'vladistation_tester_name_v1';
const MAX_COMPACT_EVENTS = 25;
const MAX_COMPACT_ISSUES = 12;

export function loadSavedTesterUsername(): string {
  try {
    return (localStorage.getItem(TESTER_NAME_KEY) || '').trim().slice(0, 60);
  } catch {
    return '';
  }
}

export function saveTesterUsername(name: string): string {
  const clean = name.trim().slice(0, 60);
  try {
    if (clean) {
      localStorage.setItem(TESTER_NAME_KEY, clean);
    } else {
      localStorage.removeItem(TESTER_NAME_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
  return clean;
}

function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet|(android(?!.*mobile))/.test(ua)) return 'tablet';
  if (/mobi|iphone|ipod|android/.test(ua)) return 'mobile';
  if (typeof window !== 'undefined' && window.innerWidth <= 640) return 'mobile';
  return 'desktop';
}

function formatClock(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function cleanField(text: string, maxLen: number): string {
  return text.replace(/\|/g, '/').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

const ISSUE_EVENT_TYPES = new Set<InteractionEventType>([
  'camera_error',
  'mic_error',
  'video_error',
  'channel_error',
  'issue_reported',
]);

class CompactTelemetryTracker {
  private sessionId = `ts_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}`;
  private createdAtMs = Date.now();
  private username = loadSavedTesterUsername() || 'Guest Tester';
  private childName = 'Vladi';
  private primaryLang: LanguageCode = 'en';
  private deviceType: 'mobile' | 'tablet' | 'desktop' = detectDeviceType();
  private languagesUsed = new Set<LanguageCode>(['en']);
  private categoriesUsed = new Set<ActivityCategory>();
  private roundsCompleted = 0;
  private challengesCompleted = 0;
  private retriesCount = 0;
  private hintsUsed = 0;
  private repsCount = 0;
  private watchMinutes = 0;
  private issueCount = 0;
  private events: string[] = [];
  private issues: string[] = [];
  private dirty = false;
  private cloudCreated = false;
  private flushTimer: number | null = null;
  private lifecycleBound = false;

  constructor() {
    this.bindLifecycle();
  }

  private bindLifecycle() {
    if (this.lifecycleBound || typeof window === 'undefined') return;
    this.lifecycleBound = true;
    const flushOnLeave = () => {
      if (!this.dirty) return;
      this.sendBeaconToServer();
    };
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushOnLeave();
      }
    });
    window.addEventListener('pagehide', flushOnLeave);
  }

  public setIdentity(params: {
    username?: string;
    childName?: string;
    primaryLang?: LanguageCode;
  }) {
    let changed = false;
    if (params.username && params.username.trim()) {
      const clean = params.username.trim().slice(0, 60);
      if (clean !== this.username) {
        this.username = clean;
        changed = true;
      }
    }
    if (params.childName && params.childName.trim()) {
      const clean = params.childName.trim().slice(0, 40);
      if (clean !== this.childName) {
        this.childName = clean;
        changed = true;
      }
    }
    if (params.primaryLang) {
      this.primaryLang = params.primaryLang;
      this.languagesUsed.add(params.primaryLang);
    }
    if (changed && this.events.length > 0) {
      this.dirty = true;
      this.scheduleFlush(5000);
    }
  }

  public recordRoundSummary(params: {
    watchMinutes: number;
    reps: number;
    categories: ActivityCategory[];
  }) {
    this.roundsCompleted = Math.min(200, this.roundsCompleted + 1);
    this.watchMinutes = Math.min(300, this.watchMinutes + Math.max(0, Math.round(params.watchMinutes)));
    this.repsCount = Math.min(2000, this.repsCount + Math.max(0, Math.round(params.reps)));
    for (const c of params.categories) {
      this.categoriesUsed.add(c);
    }
    this.dirty = true;
    this.scheduleFlush(1200);
  }

  public recordInteraction(entry: InteractionLogEntry) {
    this.languagesUsed.add(entry.language);
    if (entry.category && entry.category !== 'general') {
      this.categoriesUsed.add(entry.category);
    }

    const isIssue = entry.outcome === 'error' || ISSUE_EVENT_TYPES.has(entry.eventType);

    if (entry.outcome === 'retry') {
      this.retriesCount = Math.min(500, this.retriesCount + 1);
    } else if (entry.eventType === 'hint_used') {
      this.hintsUsed = Math.min(200, this.hintsUsed + 1);
    } else if (
      entry.outcome === 'success' &&
      (entry.eventType === 'voice_answer' ||
        entry.eventType === 'tap_answer' ||
        entry.eventType === 'exercise_completed' ||
        entry.eventType === 'sign_completed')
    ) {
      this.challengesCompleted = Math.min(500, this.challengesCompleted + 1);
    }

    const clock = formatClock(entry.timestamp);
    const shortLabel = cleanField(entry.label || entry.eventType, 55);
    const shortDetail = cleanField(entry.detail || '', 70);
    const combinedText = shortDetail ? `${shortLabel} — ${shortDetail}` : shortLabel;
    const compactLine = `${clock}|${entry.eventType}|${entry.outcome}|${combinedText}`.slice(0, 155);

    this.events.push(compactLine);
    if (this.events.length > MAX_COMPACT_EVENTS) {
      this.events.shift();
    }

    if (isIssue) {
      this.issueCount = Math.min(100, this.issueCount + 1);
      const issueLine = `${clock}|${entry.eventType}|${combinedText}`.slice(0, 155);
      this.issues.push(issueLine);
      if (this.issues.length > MAX_COMPACT_ISSUES) {
        this.issues.shift();
      }
    }

    this.dirty = true;

    // Immediate/fast flush for issues and major milestones; batched 12s flush for normal taps to save writes
    const isMilestone =
      isIssue ||
      entry.eventType === 'video_unlocked' ||
      entry.eventType === 'round_completed' ||
      entry.eventType === 'video_selected';
    this.scheduleFlush(isMilestone ? 1500 : 12000);
  }

  public getSnapshot(): TesterSessionDigest {
    const user = auth.currentUser;
    const authMode = user && user.emailVerified ? 'google' : 'guest';
    const ownerId = user && user.emailVerified ? user.uid : 'guest';
    const resolvedName =
      this.username && this.username !== 'Guest Tester'
        ? this.username
        : (user?.displayName || 'Guest Tester').trim().slice(0, 60);

    return {
      sessionId: this.sessionId,
      authMode,
      ownerId,
      username: resolvedName || 'Guest Tester',
      childName: this.childName || 'Vladi',
      deviceType: this.deviceType,
      primaryLang: this.primaryLang,
      languagesUsed: Array.from(this.languagesUsed).slice(0, 7),
      categoriesUsed: Array.from(this.categoriesUsed).slice(0, 6),
      roundsCompleted: this.roundsCompleted,
      challengesCompleted: this.challengesCompleted,
      retriesCount: this.retriesCount,
      hintsUsed: this.hintsUsed,
      repsCount: this.repsCount,
      watchMinutes: this.watchMinutes,
      issueCount: this.issueCount,
      events: [...this.events],
      issues: [...this.issues],
      createdAtMs: this.createdAtMs,
      updatedAtMs: Date.now(),
    };
  }

  private scheduleFlush(delayMs: number) {
    if (typeof window === 'undefined') return;
    if (this.flushTimer !== null) {
      // If a fast flush is requested while a slow timer is pending, reschedule sooner
      if (delayMs <= 2000) {
        window.clearTimeout(this.flushTimer);
        this.flushTimer = null;
      } else {
        return;
      }
    }
    this.flushTimer = window.setTimeout(() => {
      this.flushTimer = null;
      void this.flushNow();
    }, delayMs);
  }

  private sendBeaconToServer() {
    if (typeof navigator === 'undefined' || !navigator.sendBeacon) return;
    try {
      const payload = JSON.stringify(this.getSnapshot());
      const blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
      navigator.sendBeacon('/api/telemetry', blob);
      this.dirty = false;
    } catch {
      // ignore
    }
  }

  public async flushNow(): Promise<void> {
    if (!this.dirty && this.events.length === 0) return;
    this.dirty = false;
    const snap = this.getSnapshot();

    // 1. Always push tiny compact digest to server ring-buffer (captures both username-only guests and Google users)
    try {
      await fetch('/api/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(snap),
      });
    } catch {
      // non-fatal
    }

    // 2. If signed in with verified Google account, also persist single compact doc in Firestore (1 doc per session!)
    const user = auth.currentUser;
    if (user && user.emailVerified) {
      try {
        await upsertCloudTesterSession(user.uid, snap, !this.cloudCreated);
        this.cloudCreated = true;
      } catch {
        // non-fatal
      }
    }
  }
}

export const telemetry = new CompactTelemetryTracker();

export async function submitGuestBetaFeedback(params: {
  username: string;
  rating: number;
  comment: string;
  interestedInPlan: 'monthly' | 'annual' | 'free_only';
}): Promise<void> {
  const res = await fetch('/api/guest-feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: params.username.trim().slice(0, 60) || 'Guest Tester',
      rating: params.rating,
      comment: params.comment.trim().slice(0, 500),
      interestedInPlan: params.interestedInPlan,
    }),
  });
  if (!res.ok) {
    throw new Error('Could not save feedback right now.');
  }
}
