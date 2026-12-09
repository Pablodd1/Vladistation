import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type {
  ActivityCategory,
  InteractionLogEntry,
  LanguageCode,
  ParentalConfig,
  SessionLogEntry,
  TesterSessionDigest,
} from './types.ts';
import { DEFAULT_CONFIG } from './data/defaultBank.ts';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'jasmelacosta@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFamily(): Promise<void> {
  await signOut(auth);
}

export interface CloudFamilyMeta {
  planTier: 'beta_demo' | 'trial' | 'founder' | 'family';
  trialDaysRemaining: number;
  displayName: string;
}

export interface AdminFamilySummary {
  id: string;
  displayName: string;
  childName: string;
  planTier: string;
  trialDaysRemaining: number;
  ageTier: string;
  watchMinutes: number;
  channelCount: number;
  createdAtMs: number;
}

export interface DemoFeedbackEntry {
  id: string;
  ownerId: string;
  familyName: string;
  rating: number;
  comment: string;
  interestedInPlan: 'monthly' | 'annual' | 'free_only';
  createdAtMs: number;
  source?: 'google' | 'guest';
}

export interface AdminTelemetryMemoryStats {
  storedSessions: number;
  maxSessions: number;
  approxKb: number;
}

function sanitizeConfigForFirestore(config: ParentalConfig) {
  const safePin = /^\d{4}$/.test(config.pin) ? config.pin : '1234';
  const safeLanguages: ParentalConfig['languages'] = (config.languages || ['es', 'en', 'ru'])
    .filter(
      (l): l is ParentalConfig['primaryLanguage'] =>
        l === 'es' || l === 'en' || l === 'pt' || l === 'ru' || l === 'fr' || l === 'it' || l === 'ht'
    )
    .slice(0, 7);
  const safeActivities: ParentalConfig['enabledActivities'] = (
    config.enabledActivities || DEFAULT_CONFIG.enabledActivities
  )
    .filter(
      (a): a is ParentalConfig['enabledActivities'][number] =>
        a === 'physical' ||
        a === 'numerical' ||
        a === 'alphanumerical' ||
        a === 'sign' ||
        a === 'language' ||
        a === 'translation'
    )
    .slice(0, 6);

  const finalLanguages: ParentalConfig['languages'] =
    safeLanguages.length > 0 ? safeLanguages : ['en'];
  const finalActivities: ParentalConfig['enabledActivities'] =
    safeActivities.length > 0 ? safeActivities : ['physical'];

  return {
    childName: (config.childName || 'Vladi').trim().slice(0, 40) || 'Vladi',
    pin: safePin,
    ageTier: config.ageTier || '3-5',
    languages: finalLanguages,
    primaryLanguage: finalLanguages.includes(config.primaryLanguage)
      ? config.primaryLanguage
      : finalLanguages[0],
    rotateLanguages: Boolean(config.rotateLanguages),
    enabledActivities: finalActivities,
    challengesPerRound: Math.min(10, Math.max(1, Math.round(config.challengesPerRound || 3))),
    watchMinutes: Math.min(30, Math.max(1, Math.round(config.watchMinutes || 5))),
    dailyLimitMinutes:
      config.dailyLimitMinutes === 0 ||
      config.dailyLimitMinutes === 30 ||
      config.dailyLimitMinutes === 60 ||
      config.dailyLimitMinutes === 90
        ? config.dailyLimitMinutes
        : 60,
    allowTapFallback: Boolean(config.allowTapFallback),
    allowKidSearch: Boolean(config.allowKidSearch),
    channels: (config.channels || []).slice(0, 20),
    customChallenges: (config.customChallenges || []).slice(0, 40),
    exerciseRepOverrides: config.exerciseRepOverrides || {},
  };
}

export async function loadOrCreateFamilyAccount(
  user: User,
  localFallback: ParentalConfig
): Promise<{ config: ParentalConfig; meta: CloudFamilyMeta }> {
  const path = `families/${user.uid}`;
  const ref = doc(db, 'families', user.uid);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const cleanDisplay = (user.displayName || 'Family Account').trim().slice(0, 80) || 'Family Account';

  if (snap.exists()) {
    const data = snap.data();
    const merged: ParentalConfig = {
      ...DEFAULT_CONFIG,
      childName: typeof data.childName === 'string' ? data.childName : DEFAULT_CONFIG.childName,
      pin: typeof data.pin === 'string' && /^\d{4}$/.test(data.pin) ? data.pin : DEFAULT_CONFIG.pin,
      ageTier: data.ageTier || DEFAULT_CONFIG.ageTier,
      languages: Array.isArray(data.languages) && data.languages.length > 0 ? data.languages : DEFAULT_CONFIG.languages,
      primaryLanguage: data.primaryLanguage || DEFAULT_CONFIG.primaryLanguage,
      rotateLanguages: typeof data.rotateLanguages === 'boolean' ? data.rotateLanguages : DEFAULT_CONFIG.rotateLanguages,
      enabledActivities:
        Array.isArray(data.enabledActivities) && data.enabledActivities.length > 0
          ? data.enabledActivities
          : DEFAULT_CONFIG.enabledActivities,
      challengesPerRound: typeof data.challengesPerRound === 'number' ? data.challengesPerRound : 3,
      watchMinutes: typeof data.watchMinutes === 'number' ? data.watchMinutes : 5,
      dailyLimitMinutes:
        data.dailyLimitMinutes === 0 ||
        data.dailyLimitMinutes === 30 ||
        data.dailyLimitMinutes === 60 ||
        data.dailyLimitMinutes === 90
          ? data.dailyLimitMinutes
          : DEFAULT_CONFIG.dailyLimitMinutes,
      allowTapFallback: typeof data.allowTapFallback === 'boolean' ? data.allowTapFallback : true,
      allowKidSearch: typeof data.allowKidSearch === 'boolean' ? data.allowKidSearch : false,
      channels: Array.isArray(data.channels) ? data.channels : DEFAULT_CONFIG.channels,
      customChallenges: Array.isArray(data.customChallenges) ? data.customChallenges : [],
      exerciseRepOverrides:
        data.exerciseRepOverrides && typeof data.exerciseRepOverrides === 'object'
          ? data.exerciseRepOverrides
          : {},
    };

    return {
      config: merged,
      meta: {
        planTier: data.planTier || 'beta_demo',
        trialDaysRemaining: typeof data.trialDaysRemaining === 'number' ? data.trialDaysRemaining : 14,
        displayName: typeof data.displayName === 'string' ? data.displayName : cleanDisplay,
      },
    };
  }

  // Create initial Beta Demo family profile in Firestore
  const sanitized = sanitizeConfigForFirestore(localFallback);
  try {
    await setDoc(ref, {
      ownerId: user.uid,
      displayName: cleanDisplay,
      planTier: 'beta_demo',
      trialDaysRemaining: 14,
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    config: { ...DEFAULT_CONFIG, ...sanitized },
    meta: {
      planTier: 'beta_demo',
      trialDaysRemaining: 14,
      displayName: cleanDisplay,
    },
  };
}

export async function saveFamilyAccount(
  uid: string,
  displayName: string,
  config: ParentalConfig
): Promise<void> {
  const path = `families/${uid}`;
  const ref = doc(db, 'families', uid);
  const sanitized = sanitizeConfigForFirestore(config);

  try {
    await updateDoc(ref, {
      displayName: (displayName || 'Family Account').trim().slice(0, 80) || 'Family Account',
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadCloudSessions(uid: string): Promise<SessionLogEntry[]> {
  const path = `families/${uid}/sessions`;
  try {
    const q = query(
      collection(db, 'families', uid, 'sessions'),
      where('ownerId', '==', uid),
      limit(40)
    );
    const snap = await getDocs(q);
    const rows: SessionLogEntry[] = snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: d.id,
        timestamp: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
        videoId: String(data.videoId || ''),
        videoTitle: String(data.videoTitle || 'Video'),
        challengesCompleted: Number(data.challengesCompleted || 0),
        totalReps: Number(data.totalReps || 0),
        watchMinutes: Number(data.watchMinutes || 5),
        categories: Array.isArray(data.categories) ? data.categories : [],
      };
    });
    return rows.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordCloudSession(uid: string, entry: SessionLogEntry): Promise<void> {
  const sessionId = `s_${Date.now()}`;
  const path = `families/${uid}/sessions/${sessionId}`;
  const safeVideoId = /^[a-zA-Z0-9_-]{11}$/.test(entry.videoId) ? entry.videoId : 'dQw4w9WgXcQ';
  const safeCats = entry.categories
    .filter((c) =>
      ['physical', 'numerical', 'alphanumerical', 'sign', 'language', 'translation'].includes(c)
    )
    .slice(0, 6);

  try {
    await setDoc(doc(db, 'families', uid, 'sessions', sessionId), {
      ownerId: uid,
      videoId: safeVideoId,
      videoTitle: (entry.videoTitle || 'YouTube Video').trim().slice(0, 160) || 'YouTube Video',
      challengesCompleted: Math.min(20, Math.max(1, Math.round(entry.challengesCompleted || 1))),
      totalReps: Math.min(500, Math.max(0, Math.round(entry.totalReps || 0))),
      watchMinutes: Math.min(60, Math.max(1, Math.round(entry.watchMinutes || 5))),
      categories: safeCats.length > 0 ? safeCats : ['physical'],
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadCloudInteractions(uid: string): Promise<InteractionLogEntry[]> {
  const path = `families/${uid}/interactions`;
  try {
    const q = query(
      collection(db, 'families', uid, 'interactions'),
      where('ownerId', '==', uid),
      limit(80)
    );
    const snap = await getDocs(q);
    const rows: InteractionLogEntry[] = snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: d.id,
        timestamp: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
        eventType: (data.eventType || 'challenge_started') as InteractionLogEntry['eventType'],
        label: String(data.label || ''),
        detail: String(data.detail || ''),
        category: (data.category || 'general') as InteractionLogEntry['category'],
        language: (data.language || 'en') as InteractionLogEntry['language'],
        outcome: (data.outcome || 'info') as InteractionLogEntry['outcome'],
      };
    });
    return rows.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

const VALID_EVENT_TYPES = new Set([
  'video_selected',
  'challenge_started',
  'voice_answer',
  'tap_answer',
  'exercise_completed',
  'sign_completed',
  'hint_used',
  'round_completed',
  'video_unlocked',
  'language_changed',
  'parent_opened',
  'camera_error',
  'mic_error',
  'video_error',
  'channel_error',
  'issue_reported',
]);

const VALID_INTERACTION_CATS = new Set([
  'physical',
  'numerical',
  'alphanumerical',
  'sign',
  'language',
  'translation',
  'general',
]);

const VALID_LANGS = new Set(['es', 'en', 'pt', 'ru', 'fr', 'it', 'ht']);

export async function recordCloudInteraction(
  uid: string,
  entry: InteractionLogEntry
): Promise<void> {
  const interactionId = `int_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}`;
  const path = `families/${uid}/interactions/${interactionId}`;
  const safeType = VALID_EVENT_TYPES.has(entry.eventType) ? entry.eventType : 'challenge_started';
  const safeCat = VALID_INTERACTION_CATS.has(entry.category || 'general')
    ? entry.category || 'general'
    : 'general';
  const safeLang = VALID_LANGS.has(entry.language) ? entry.language : 'en';
  const safeOutcome =
    entry.outcome === 'success' ||
    entry.outcome === 'retry' ||
    entry.outcome === 'info' ||
    entry.outcome === 'error'
      ? entry.outcome
      : 'info';

  try {
    await setDoc(doc(db, 'families', uid, 'interactions', interactionId), {
      ownerId: uid,
      eventType: safeType,
      label: (entry.label || safeType).trim().slice(0, 160) || safeType,
      detail: (entry.detail || '').trim().slice(0, 200),
      category: safeCat,
      language: safeLang,
      outcome: safeOutcome,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

const VALID_ACTIVITY_CATS = new Set([
  'physical',
  'numerical',
  'alphanumerical',
  'sign',
  'language',
  'translation',
]);

export async function upsertCloudTesterSession(
  uid: string,
  digest: TesterSessionDigest,
  isCreate: boolean
): Promise<void> {
  const safeId = /^[a-zA-Z0-9_-]{6,128}$/.test(digest.sessionId)
    ? digest.sessionId
    : `ts_${Date.now()}`;
  const path = `testerSessions/${safeId}`;
  const ref = doc(db, 'testerSessions', safeId);

  const safeLangs = digest.languagesUsed.filter((l) => VALID_LANGS.has(l)).slice(0, 7);
  const safePrimary = VALID_LANGS.has(digest.primaryLang) ? digest.primaryLang : 'en';
  const finalLangs = safeLangs.length > 0 ? safeLangs : [safePrimary];
  const safeCats = digest.categoriesUsed.filter((c) => VALID_ACTIVITY_CATS.has(c)).slice(0, 6);
  const safeDevice =
    digest.deviceType === 'mobile' || digest.deviceType === 'tablet'
      ? digest.deviceType
      : 'desktop';

  const basePayload = {
    username: (digest.username || 'Tester').trim().slice(0, 60) || 'Tester',
    childName: (digest.childName || 'Vladi').trim().slice(0, 40) || 'Vladi',
    deviceType: safeDevice,
    primaryLang: safePrimary,
    languagesUsed: finalLangs,
    categoriesUsed: safeCats,
    roundsCompleted: Math.min(200, Math.max(0, Math.round(digest.roundsCompleted || 0))),
    challengesCompleted: Math.min(500, Math.max(0, Math.round(digest.challengesCompleted || 0))),
    retriesCount: Math.min(500, Math.max(0, Math.round(digest.retriesCount || 0))),
    hintsUsed: Math.min(200, Math.max(0, Math.round(digest.hintsUsed || 0))),
    repsCount: Math.min(2000, Math.max(0, Math.round(digest.repsCount || 0))),
    watchMinutes: Math.min(300, Math.max(0, Math.round(digest.watchMinutes || 0))),
    issueCount: Math.min(100, Math.max(0, Math.round(digest.issueCount || 0))),
    events: (digest.events || []).map((s) => String(s).slice(0, 160)).slice(-25),
    issues: (digest.issues || []).map((s) => String(s).slice(0, 160)).slice(-12),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isCreate) {
      await setDoc(ref, {
        ownerId: uid,
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, basePayload);
    }
  } catch (error) {
    // Fallback if doc didn't exist yet on update
    if (!isCreate) {
      try {
        await setDoc(ref, {
          ownerId: uid,
          ...basePayload,
          createdAt: serverTimestamp(),
        });
        return;
      } catch (err2) {
        handleFirestoreError(err2, OperationType.CREATE, path);
      }
    }
    handleFirestoreError(error, isCreate ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function submitDemoFeedback(
  uid: string,
  familyName: string,
  rating: number,
  comment: string,
  interestedInPlan: 'monthly' | 'annual' | 'free_only'
): Promise<void> {
  const feedbackId = `fb_${Date.now()}`;
  const path = `demoFeedback/${feedbackId}`;

  try {
    await setDoc(doc(db, 'demoFeedback', feedbackId), {
      ownerId: uid,
      familyName: (familyName || 'Beta Tester').trim().slice(0, 80) || 'Beta Tester',
      rating: Math.min(5, Math.max(1, Math.round(rating))),
      comment: comment.trim().slice(0, 500),
      interestedInPlan,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadAdminBetaOverview(): Promise<{
  families: AdminFamilySummary[];
  feedback: DemoFeedbackEntry[];
  sessions: TesterSessionDigest[];
  memoryStats: AdminTelemetryMemoryStats | null;
}> {
  let famSnap;
  try {
    famSnap = await getDocs(query(collection(db, 'families'), limit(100)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'families');
  }

  let fbSnap;
  try {
    fbSnap = await getDocs(query(collection(db, 'demoFeedback'), limit(100)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'demoFeedback');
  }

  let cloudSessions: TesterSessionDigest[] = [];
  try {
    const sessSnap = await getDocs(query(collection(db, 'testerSessions'), limit(150)));
    cloudSessions = sessSnap.docs.map((d) => {
      const data = d.data();
      const createdTs = data.createdAt as Timestamp | undefined;
      const updatedTs = data.updatedAt as Timestamp | undefined;
      return {
        sessionId: d.id,
        authMode: 'google' as const,
        ownerId: String(data.ownerId || ''),
        username: String(data.username || 'Family Tester'),
        childName: String(data.childName || 'Kid'),
        deviceType: (data.deviceType === 'mobile' || data.deviceType === 'tablet'
          ? data.deviceType
          : 'desktop') as 'mobile' | 'tablet' | 'desktop',
        primaryLang: (data.primaryLang || 'en') as LanguageCode,
        languagesUsed: Array.isArray(data.languagesUsed)
          ? (data.languagesUsed as LanguageCode[])
          : ['en'],
        categoriesUsed: Array.isArray(data.categoriesUsed)
          ? (data.categoriesUsed as ActivityCategory[])
          : [],
        roundsCompleted: Number(data.roundsCompleted || 0),
        challengesCompleted: Number(data.challengesCompleted || 0),
        retriesCount: Number(data.retriesCount || 0),
        hintsUsed: Number(data.hintsUsed || 0),
        repsCount: Number(data.repsCount || 0),
        watchMinutes: Number(data.watchMinutes || 0),
        issueCount: Number(data.issueCount || 0),
        events: Array.isArray(data.events) ? data.events.map(String) : [],
        issues: Array.isArray(data.issues) ? data.issues.map(String) : [],
        createdAtMs: createdTs && typeof createdTs.toMillis === 'function' ? createdTs.toMillis() : 0,
        updatedAtMs: updatedTs && typeof updatedTs.toMillis === 'function' ? updatedTs.toMillis() : 0,
      };
    });
  } catch {
    // Non-fatal if testerSessions collection is empty or rules haven't propagated yet
    cloudSessions = [];
  }

  // Also load compact guest + live server telemetry using the Admin's verified Firebase ID token
  let serverSessions: TesterSessionDigest[] = [];
  let guestFeedback: DemoFeedbackEntry[] = [];
  let memoryStats: AdminTelemetryMemoryStats | null = null;
  try {
    const idToken = await auth.currentUser?.getIdToken();
    if (idToken) {
      const res = await fetch('/api/admin/telemetry', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          sessions?: TesterSessionDigest[];
          guestFeedback?: Array<{
            id: string;
            username: string;
            rating: number;
            comment: string;
            interestedInPlan: 'monthly' | 'annual' | 'free_only';
            createdAtMs: number;
          }>;
          memoryStats?: AdminTelemetryMemoryStats;
        };
        if (Array.isArray(data.sessions)) {
          serverSessions = data.sessions;
        }
        if (Array.isArray(data.guestFeedback)) {
          guestFeedback = data.guestFeedback.map((g) => ({
            id: g.id,
            ownerId: 'guest',
            familyName: g.username,
            rating: g.rating,
            comment: g.comment,
            interestedInPlan: g.interestedInPlan,
            createdAtMs: g.createdAtMs,
            source: 'guest' as const,
          }));
        }
        if (data.memoryStats) {
          memoryStats = data.memoryStats;
        }
      }
    }
  } catch {
    // Non-fatal if offline
  }

  // Merge & deduplicate sessions by sessionId, preferring fresher updatedAtMs
  const mergedSessionMap = new Map<string, TesterSessionDigest>();
  for (const s of [...serverSessions, ...cloudSessions]) {
    const prev = mergedSessionMap.get(s.sessionId);
    if (!prev || s.updatedAtMs >= prev.updatedAtMs) {
      mergedSessionMap.set(s.sessionId, s);
    }
  }
  const sessions = Array.from(mergedSessionMap.values()).sort(
    (a, b) => b.updatedAtMs - a.updatedAtMs
  );

  const families: AdminFamilySummary[] = famSnap.docs
    .map((d) => {
      const data = d.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: d.id,
        displayName: String(data.displayName || 'Family'),
        childName: String(data.childName || 'Kid'),
        planTier: String(data.planTier || 'beta_demo'),
        trialDaysRemaining: Number(data.trialDaysRemaining ?? 14),
        ageTier: String(data.ageTier || '3-5'),
        watchMinutes: Number(data.watchMinutes ?? 5),
        channelCount: Array.isArray(data.channels) ? data.channels.length : 0,
        createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0,
      };
    })
    .sort((a, b) => b.createdAtMs - a.createdAtMs);

  const cloudFeedback: DemoFeedbackEntry[] = fbSnap.docs.map((d) => {
    const data = d.data();
    const ts = data.createdAt as Timestamp | undefined;
    return {
      id: d.id,
      ownerId: String(data.ownerId || ''),
      familyName: String(data.familyName || 'Tester'),
      rating: Number(data.rating || 5),
      comment: String(data.comment || ''),
      interestedInPlan: (data.interestedInPlan || 'monthly') as 'monthly' | 'annual' | 'free_only',
      createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0,
      source: 'google' as const,
    };
  });

  const feedback = [...cloudFeedback, ...guestFeedback].sort(
    (a, b) => b.createdAtMs - a.createdAtMs
  );

  return { families, feedback, sessions, memoryStats };
}

export async function clearAdminGuestTelemetry(): Promise<boolean> {
  try {
    const idToken = await auth.currentUser?.getIdToken();
    if (!idToken) return false;
    const res = await fetch('/api/admin/telemetry', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` },
    });
    return res.ok;
  } catch {
    return false;
  }
}
