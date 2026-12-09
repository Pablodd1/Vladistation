import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ADMIN_EMAIL = 'jasmelacosta@gmail.com';
const MAX_TELEMETRY_SESSIONS = 250;
const MAX_GUEST_FEEDBACK = 150;
const TELEMETRY_DIR = path.resolve(__dirname, '.data');
const TELEMETRY_FILE = path.resolve(TELEMETRY_DIR, 'telemetry.json');

interface ServerTelemetrySession {
  sessionId: string;
  authMode: 'guest' | 'google';
  ownerId: string;
  username: string;
  childName: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  primaryLang: string;
  languagesUsed: string[];
  categoriesUsed: string[];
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

interface ServerGuestFeedback {
  id: string;
  username: string;
  rating: number;
  comment: string;
  interestedInPlan: 'monthly' | 'annual' | 'free_only';
  createdAtMs: number;
}

interface TelemetryDiskStore {
  sessions: ServerTelemetrySession[];
  guestFeedback: ServerGuestFeedback[];
}

const VALID_LANG_SET = new Set(['es', 'en', 'pt', 'ru', 'fr', 'it', 'ht']);
const VALID_CAT_SET = new Set([
  'physical',
  'numerical',
  'alphanumerical',
  'sign',
  'language',
  'translation',
]);

let firebaseApiKeyCache: string | null = null;
function getFirebaseApiKey(): string | null {
  if (firebaseApiKeyCache !== null) return firebaseApiKeyCache;
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf8');
    const parsed = JSON.parse(raw) as { apiKey?: string };
    firebaseApiKeyCache = typeof parsed.apiKey === 'string' ? parsed.apiKey : '';
  } catch {
    firebaseApiKeyCache = '';
  }
  return firebaseApiKeyCache || null;
}

async function verifyFounderAdminToken(authHeader: string | undefined): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) return false;
  const apiKey = getFirebaseApiKey();
  if (!apiKey) return false;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!res.ok) return false;
    const data = (await res.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const u = data.users?.[0];
    return Boolean(u && u.email === ADMIN_EMAIL && u.emailVerified === true);
  } catch {
    return false;
  }
}

const telemetryMap = new Map<string, ServerTelemetrySession>();
const guestFeedbackList: ServerGuestFeedback[] = [];
let persistTimer: ReturnType<typeof setTimeout> | null = null;

function loadTelemetryStoreFromDisk() {
  try {
    if (!fs.existsSync(TELEMETRY_FILE)) return;
    const raw = fs.readFileSync(TELEMETRY_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<TelemetryDiskStore>;
    if (Array.isArray(parsed.sessions)) {
      for (const s of parsed.sessions.slice(0, MAX_TELEMETRY_SESSIONS)) {
        if (s && typeof s.sessionId === 'string') {
          telemetryMap.set(s.sessionId, s);
        }
      }
    }
    if (Array.isArray(parsed.guestFeedback)) {
      guestFeedbackList.push(...parsed.guestFeedback.slice(0, MAX_GUEST_FEEDBACK));
    }
  } catch {
    // Start fresh if file is missing or malformed
  }
}

function schedulePersistTelemetry() {
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    try {
      fs.mkdirSync(TELEMETRY_DIR, { recursive: true });
      const payload: TelemetryDiskStore = {
        sessions: Array.from(telemetryMap.values())
          .sort((a, b) => b.updatedAtMs - a.updatedAtMs)
          .slice(0, MAX_TELEMETRY_SESSIONS),
        guestFeedback: guestFeedbackList.slice(0, MAX_GUEST_FEEDBACK),
      };
      fs.writeFileSync(TELEMETRY_FILE, JSON.stringify(payload), 'utf8');
    } catch {
      // Non-fatal in read-only environments
    }
  }, 1500);
}

loadTelemetryStoreFromDisk();

// Simple per-IP write rate limiter to keep telemetry light and abuse-resistant
const telemetryRateMap = new Map<string, { count: number; resetAt: number }>();
function checkTelemetryRate(ip: string, maxPerMin = 90): boolean {
  const now = Date.now();
  const entry = telemetryRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    telemetryRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxPerMin) return false;
  entry.count += 1;
  return true;
}

function clampInt(val: unknown, min: number, max: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : min;
  return Math.min(max, Math.max(min, n));
}

function sanitizeTelemetryPayload(raw: Record<string, unknown>): ServerTelemetrySession | null {
  const sessionId =
    typeof raw.sessionId === 'string' && /^[a-zA-Z0-9_-]{6,80}$/.test(raw.sessionId)
      ? raw.sessionId
      : null;
  if (!sessionId) return null;

  const existing = telemetryMap.get(sessionId);
  const now = Date.now();
  const username =
    typeof raw.username === 'string' && raw.username.trim().length > 0
      ? raw.username.trim().slice(0, 60)
      : 'Guest Tester';
  const childName =
    typeof raw.childName === 'string' && raw.childName.trim().length > 0
      ? raw.childName.trim().slice(0, 40)
      : 'Child';
  const deviceType: 'mobile' | 'tablet' | 'desktop' =
    raw.deviceType === 'mobile' || raw.deviceType === 'tablet' ? raw.deviceType : 'desktop';
  const primaryLang =
    typeof raw.primaryLang === 'string' && VALID_LANG_SET.has(raw.primaryLang)
      ? raw.primaryLang
      : 'en';
  const languagesUsed = Array.isArray(raw.languagesUsed)
    ? Array.from(
        new Set(
          raw.languagesUsed.filter((l): l is string => typeof l === 'string' && VALID_LANG_SET.has(l))
        )
      ).slice(0, 7)
    : [primaryLang];
  const categoriesUsed = Array.isArray(raw.categoriesUsed)
    ? Array.from(
        new Set(
          raw.categoriesUsed.filter((c): c is string => typeof c === 'string' && VALID_CAT_SET.has(c))
        )
      ).slice(0, 6)
    : [];
  const events = Array.isArray(raw.events)
    ? raw.events
        .filter((e): e is string => typeof e === 'string' && e.trim().length > 0)
        .map((e) => e.trim().slice(0, 160))
        .slice(-25)
    : [];
  const issues = Array.isArray(raw.issues)
    ? raw.issues
        .filter((e): e is string => typeof e === 'string' && e.trim().length > 0)
        .map((e) => e.trim().slice(0, 160))
        .slice(-12)
    : [];

  return {
    sessionId,
    authMode: raw.authMode === 'google' ? 'google' : 'guest',
    ownerId:
      typeof raw.ownerId === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(raw.ownerId)
        ? raw.ownerId
        : 'guest',
    username,
    childName,
    deviceType,
    primaryLang,
    languagesUsed: languagesUsed.length > 0 ? languagesUsed : [primaryLang],
    categoriesUsed,
    roundsCompleted: clampInt(raw.roundsCompleted, 0, 200),
    challengesCompleted: clampInt(raw.challengesCompleted, 0, 500),
    retriesCount: clampInt(raw.retriesCount, 0, 500),
    hintsUsed: clampInt(raw.hintsUsed, 0, 200),
    repsCount: clampInt(raw.repsCount, 0, 2000),
    watchMinutes: clampInt(raw.watchMinutes, 0, 300),
    issueCount: clampInt(raw.issueCount, 0, 100),
    events,
    issues,
    createdAtMs: existing?.createdAtMs || now,
    updatedAtMs: now,
  };
}

// Dedicated v1beta client for Gemini 3.8 TTS (required for speechMetadata & speechConfig)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const TTS_LANG_NAMES: Record<string, string> = {
  es: 'Spanish',
  en: 'English',
  ru: 'Russian',
  fr: 'French',
  it: 'Italian',
  ht: 'Haitian Creole',
  pt: 'Brazilian Portuguese',
};

const TTS_CACHE_MAX = 150;
const ttsCache = new Map<string, Buffer>();

function getCachedTts(key: string): Buffer | undefined {
  const hit = ttsCache.get(key);
  if (!hit) return undefined;
  // Refresh LRU recency
  ttsCache.delete(key);
  ttsCache.set(key, hit);
  return hit;
}

function setCachedTts(key: string, buf: Buffer): void {
  if (ttsCache.size >= TTS_CACHE_MAX) {
    const oldest = ttsCache.keys().next().value;
    if (oldest) ttsCache.delete(oldest);
  }
  ttsCache.set(key, buf);
}

const ALLOWED_YT_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
]);

const CHANNEL_ID_RE = /^UC[\w-]{22}$/;
const HANDLE_RE = /^@[\w.-]{2,40}$/;

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)));
}

interface FeedVideo {
  id: string;
  title: string;
  published: string;
  thumb: string;
  channelTitle: string;
  channelId: string;
}

async function fetchChannelFeed(channelId: string): Promise<{
  channelTitle: string;
  videos: FeedVideo[];
}> {
  if (!CHANNEL_ID_RE.test(channelId)) {
    throw new Error('Invalid YouTube channel ID format.');
  }

  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; VladistationKids/2.0)',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    signal: AbortSignal.timeout(9000),
  });

  if (!res.ok) {
    throw new Error(`YouTube feed unavailable (${res.status})`);
  }

  const xml = await res.text();
  const feedHeader = xml.split('<entry>')[0] || '';
  const channelTitleMatch = feedHeader.match(/<title>([^<]+)<\/title>/);
  const channelTitle = channelTitleMatch
    ? decodeXmlEntities(channelTitleMatch[1].trim())
    : 'YouTube Channel';

  const entries = xml.split('<entry>').slice(1);
  const videos: FeedVideo[] = [];

  for (const entry of entries.slice(0, 24)) {
    const vid = (entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1];
    const titleRaw = (entry.match(/<title>([^<]+)<\/title>/) || [])[1] || '';
    const published = (entry.match(/<published>([^<]+)<\/published>/) || [])[1] || '';
    if (vid) {
      videos.push({
        id: vid,
        title: decodeXmlEntities(titleRaw.trim()),
        published,
        thumb: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
        channelTitle,
        channelId,
      });
    }
  }

  return { channelTitle, videos };
}

function buildSafeYouTubeTarget(rawInput: string): { kind: 'id'; id: string } | { kind: 'url'; url: string } {
  const trimmed = rawInput.trim();
  if (CHANNEL_ID_RE.test(trimmed)) {
    return { kind: 'id', id: trimmed };
  }

  if (HANDLE_RE.test(trimmed)) {
    return { kind: 'url', url: `https://www.youtube.com/${encodeURIComponent(trimmed)}` };
  }

  // Handle plain handle without @ if user enters e.g. "youtube.com/@cocomelon"
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error('Please enter a valid YouTube channel URL, @handle, or UC channel ID.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only https YouTube links are supported.');
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YT_HOSTS.has(host)) {
    throw new Error('Only official YouTube links (youtube.com or youtu.be) are supported.');
  }

  // Check if path already contains /channel/UC...
  const directChannel = parsed.pathname.match(/\/channel\/(UC[\w-]{22})/);
  if (directChannel) {
    return { kind: 'id', id: directChannel[1] };
  }

  // Reconstruct canonical HTTPS URL on www.youtube.com or youtu.be
  const cleanPath = parsed.pathname.replace(/^\/+/, '/');
  const canonicalHost = host === 'youtu.be' ? 'youtu.be' : 'www.youtube.com';
  const safeUrl = `https://${canonicalHost}${cleanPath}${parsed.search}`;
  return { kind: 'url', url: safeUrl };
}

async function resolveYouTubeChannel(rawInput: string): Promise<{
  channelId: string;
  channelTitle: string;
  videos: FeedVideo[];
}> {
  const target = buildSafeYouTubeTarget(rawInput);

  if (target.kind === 'id') {
    const feed = await fetchChannelFeed(target.id);
    return { channelId: target.id, channelTitle: feed.channelTitle, videos: feed.videos };
  }

  const res = await fetch(target.url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    signal: AbortSignal.timeout(9000),
  });

  if (res.url) {
    const finalHost = new URL(res.url).hostname.toLowerCase();
    if (!ALLOWED_YT_HOSTS.has(finalHost)) {
      throw new Error('Unexpected redirect outside YouTube.');
    }
  }

  if (!res.ok) {
    throw new Error('Could not reach that YouTube page. Double-check the handle or link.');
  }

  const html = await res.text();
  const idMatch =
    html.match(/"externalId":"(UC[\w-]{22})"/) ||
    html.match(/"channelId":"(UC[\w-]{22})"/) ||
    html.match(/<meta\s+itemprop="channelId"\s+content="(UC[\w-]{22})"/) ||
    html.match(/https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})/);

  if (!idMatch) {
    throw new Error('Could not find a YouTube channel ID on that page.');
  }

  const channelId = idMatch[1];
  const feed = await fetchChannelFeed(channelId);
  return { channelId, channelTitle: feed.channelTitle, videos: feed.videos };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '64kb' }));
  app.use(express.text({ type: 'text/plain', limit: '32kb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Compact memory-saving session telemetry (works for both simple username guests and signed-in users)
  app.post('/api/telemetry', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkTelemetryRate(ip, 90)) {
      res.status(429).json({ error: 'Rate limit exceeded' });
      return;
    }

    let bodyObj: Record<string, unknown> | null = null;
    if (req.body && typeof req.body === 'object') {
      bodyObj = req.body as Record<string, unknown>;
    } else if (typeof req.body === 'string' && req.body.trim().startsWith('{')) {
      try {
        bodyObj = JSON.parse(req.body) as Record<string, unknown>;
      } catch {
        bodyObj = null;
      }
    }

    if (!bodyObj) {
      res.status(400).json({ error: 'Invalid telemetry payload' });
      return;
    }

    const sanitized = sanitizeTelemetryPayload(bodyObj);
    if (!sanitized) {
      res.status(400).json({ error: 'Invalid sessionId' });
      return;
    }

    telemetryMap.set(sanitized.sessionId, sanitized);

    // Enforce bounded memory ring buffer (evict oldest sessions beyond MAX_TELEMETRY_SESSIONS)
    if (telemetryMap.size > MAX_TELEMETRY_SESSIONS) {
      const sorted = Array.from(telemetryMap.values()).sort((a, b) => a.updatedAtMs - b.updatedAtMs);
      const toRemove = sorted.slice(0, telemetryMap.size - MAX_TELEMETRY_SESSIONS);
      for (const old of toRemove) {
        telemetryMap.delete(old.sessionId);
      }
    }

    schedulePersistTelemetry();
    res.json({ ok: true });
  });

  // Allow simple-username beta testers (without Google Sign-In) to send quick feedback / issue reports
  app.post('/api/guest-feedback', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkTelemetryRate(ip, 20)) {
      res.status(429).json({ error: 'Too many submissions' });
      return;
    }

    const raw = (req.body || {}) as Record<string, unknown>;
    const comment = typeof raw.comment === 'string' ? raw.comment.trim().slice(0, 500) : '';
    if (!comment) {
      res.status(400).json({ error: 'Comment is required' });
      return;
    }

    const username =
      typeof raw.username === 'string' && raw.username.trim().length > 0
        ? raw.username.trim().slice(0, 60)
        : 'Guest Tester';
    const rating = clampInt(raw.rating, 1, 5);
    const interestedInPlan: 'monthly' | 'annual' | 'free_only' =
      raw.interestedInPlan === 'annual' || raw.interestedInPlan === 'free_only'
        ? raw.interestedInPlan
        : 'monthly';

    guestFeedbackList.unshift({
      id: `gfb_${Date.now()}_${Math.floor(Math.random() * 900 + 100)}`,
      username,
      rating,
      comment,
      interestedInPlan,
      createdAtMs: Date.now(),
    });
    if (guestFeedbackList.length > MAX_GUEST_FEEDBACK) {
      guestFeedbackList.length = MAX_GUEST_FEEDBACK;
    }
    schedulePersistTelemetry();
    res.json({ ok: true });
  });

  // Founder Admin Analytics Endpoint (verified Firebase ID token strictly matching ADMIN_EMAIL)
  app.get('/api/admin/telemetry', async (req, res) => {
    const allowed = await verifyFounderAdminToken(req.headers.authorization);
    if (!allowed) {
      res.status(403).json({ error: 'Admin verification required' });
      return;
    }

    const sessions = Array.from(telemetryMap.values()).sort(
      (a, b) => b.updatedAtMs - a.updatedAtMs
    );
    const approxBytes = Buffer.byteLength(
      JSON.stringify({ sessions, guestFeedback: guestFeedbackList }),
      'utf8'
    );
    res.json({
      sessions,
      guestFeedback: guestFeedbackList,
      memoryStats: {
        storedSessions: sessions.length,
        maxSessions: MAX_TELEMETRY_SESSIONS,
        approxKb: Math.max(1, Math.round(approxBytes / 1024)),
      },
    });
  });

  app.delete('/api/admin/telemetry', async (req, res) => {
    const allowed = await verifyFounderAdminToken(req.headers.authorization);
    if (!allowed) {
      res.status(403).json({ error: 'Admin verification required' });
      return;
    }
    telemetryMap.clear();
    schedulePersistTelemetry();
    res.json({ ok: true });
  });

  // Expressive, excited human-like kids voice powered by Gemini 3.8 Flash Lite TTS
  app.post('/api/tts', async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 420) : '';
    const lang = typeof req.body?.lang === 'string' && TTS_LANG_NAMES[req.body.lang] ? req.body.lang : 'en';
    const energy = req.body?.energy === 'cheer' ? 'cheer' : 'excited';

    if (!text) {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'TTS service not configured.' });
      return;
    }

    const cacheKey = `${lang}|${energy}|${text}`;
    const cached = getCachedTts(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(cached);
      return;
    }

    try {
      const langName = TTS_LANG_NAMES[lang];
      const style =
        energy === 'cheer'
          ? `Super excited, ecstatic, joyful human kids-show host cheering enthusiastically in ${langName}! Bright smiling energy, playful warmth, very expressive and encouraging.`
          : `Very excited, warm, bubbly, super-friendly human children's TV host speaking in ${langName}! Big smile in the voice, cheerful upbeat energy, crystal-clear pronunciation for kids.`;

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: { style },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Puck' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'No audio returned from TTS model.' });
        return;
      }

      const wavBuffer = Buffer.from(base64Audio, 'base64');
      setCachedTts(cacheKey, wavBuffer);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wavBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'TTS generation failed.';
      res.status(502).json({ error: msg });
    }
  });

  // Fetch recent videos from a validated YouTube channel ID
  app.get('/api/channel', async (req, res) => {
    const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
    if (!CHANNEL_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid channel ID' });
      return;
    }

    try {
      const data = await fetchChannelFeed(id);
      res.setHeader('Cache-Control', 'public, max-age=600');
      res.json(data);
    } catch {
      res.status(502).json({ error: 'Failed to load YouTube channel feed.' });
    }
  });

  // Resolve a parent-entered YouTube URL, @handle, video link, or UC ID
  app.post('/api/resolve-channel', async (req, res) => {
    const input = typeof req.body?.input === 'string' ? req.body.input.trim().slice(0, 200) : '';
    if (!input) {
      res.status(400).json({ error: 'Enter a YouTube channel URL, @handle, or ID.' });
      return;
    }

    try {
      const resolved = await resolveYouTubeChannel(input);
      res.json(resolved);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to resolve channel.';
      res.status(400).json({ error: message });
    }
  });

  // Optional kid-safe YouTube search (only exposed if parent enables it)
  app.get('/api/search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
    if (q.length < 2) {
      res.status(400).json({ error: 'Query too short' });
      return;
    }

    try {
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
      const r = await fetch(searchUrl, {
        headers: {
          'Accept-Language': 'en-US,en;q=0.9',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        signal: AbortSignal.timeout(9000),
      });

      if (!r.ok) {
        res.status(502).json({ error: 'YouTube search unavailable' });
        return;
      }

      const html = await r.text();
      const m =
        html.match(/var ytInitialData = (\{.+?\});<\/script>/s) ||
        html.match(/ytInitialData"\s*:\s*(\{.+?\})\s*,\s*"ytInitialPlayerResponse/s);
      if (!m) {
        res.status(502).json({ error: 'Could not parse search results' });
        return;
      }

      const data = JSON.parse(m[1]);
      const videos: FeedVideo[] = [];
      const seen = new Set<string>();

      const walk = (node: unknown) => {
        if (!node || typeof node !== 'object' || videos.length >= 20) return;
        const obj = node as Record<string, unknown>;
        const vr = obj.videoRenderer as Record<string, unknown> | undefined;
        if (vr && typeof vr.videoId === 'string' && vr.title) {
          const id = vr.videoId;
          const titleObj = vr.title as {
            runs?: Array<{ text?: string }>;
            simpleText?: string;
          };
          const ownerObj = vr.ownerText as { runs?: Array<{ text?: string }> } | undefined;
          const title = (titleObj.runs?.[0]?.text || titleObj.simpleText || '').trim();
          const channelTitle = (ownerObj?.runs?.[0]?.text || 'YouTube').trim();
          if (title && /^[\w-]{11}$/.test(id) && !seen.has(id)) {
            seen.add(id);
            videos.push({
              id,
              title,
              published: '',
              thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
              channelTitle,
              channelId: 'search',
            });
          }
        }
        for (const val of Object.values(obj)) {
          if (val && typeof val === 'object') walk(val);
        }
      };

      walk(data);
      res.setHeader('Cache-Control', 'public, max-age=600');
      res.json({ videos });
    } catch {
      res.status(502).json({ error: 'YouTube search failed' });
    }
  });

  // Ensure WASM & MJS files in public/vendor serve with exact MIME types
  const setStaticHeaders = (res: express.Response, filePath: string) => {
    if (filePath.endsWith('.wasm')) {
      res.setHeader('Content-Type', 'application/wasm');
    } else if (filePath.endsWith('.mjs')) {
      res.setHeader('Content-Type', 'application/javascript');
    }
  };

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use('/models', express.static(path.resolve(__dirname, 'public/models'), { setHeaders: setStaticHeaders }));
    app.use('/vendor', express.static(path.resolve(__dirname, 'public/vendor'), { setHeaders: setStaticHeaders }));
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { setHeaders: setStaticHeaders }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vladistation Kids server running on http://localhost:${PORT}`);
  });
}

startServer();
