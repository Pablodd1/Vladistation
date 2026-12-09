import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  Download,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  Star,
  Tablet,
  Trash2,
  Users,
} from 'lucide-react';
import type { ActivityCategory, LanguageCode, TesterSessionDigest } from '../types.ts';
import type {
  AdminFamilySummary,
  AdminTelemetryMemoryStats,
  DemoFeedbackEntry,
} from '../firebase.ts';
import { ACTIVITY_META, LANGUAGE_META } from '../data/defaultBank.ts';

interface AdminAnalyticsPanelProps {
  uiLang: LanguageCode;
  families: AdminFamilySummary[];
  feedback: DemoFeedbackEntry[];
  sessions: TesterSessionDigest[];
  memoryStats: AdminTelemetryMemoryStats | null;
  loading: boolean;
  onRefresh: () => void;
  onClearGuestLogs: () => void;
}

type SessionFilter = 'all' | 'issues' | 'guest' | 'google';

function classifyIssueBucket(issueLine: string): string {
  const lower = issueLine.toLowerCase();
  if (lower.includes('camera_error') || lower.includes('camera')) return 'Camera / Vision';
  if (lower.includes('mic_error') || lower.includes('mic') || lower.includes('speech')) {
    return 'Microphone / Voice';
  }
  if (lower.includes('video_error') || lower.includes('embed') || lower.includes('youtube')) {
    return 'YouTube Playback';
  }
  if (lower.includes('channel_error') || lower.includes('channel')) return 'YouTube Channels';
  if (lower.includes('issue_reported')) return 'User-Reported Bug';
  return 'Other / Runtime';
}

function parseCompactLine(line: string): {
  time: string;
  type: string;
  outcome: string;
  text: string;
} {
  const parts = line.split('|');
  if (parts.length >= 4) {
    return {
      time: parts[0],
      type: parts[1],
      outcome: parts[2],
      text: parts.slice(3).join(' | '),
    };
  }
  if (parts.length === 3) {
    return {
      time: parts[0],
      type: parts[1],
      outcome: 'error',
      text: parts[2],
    };
  }
  return { time: '', type: 'event', outcome: 'info', text: line };
}

export function AdminAnalyticsPanel({
  uiLang,
  families,
  feedback,
  sessions,
  memoryStats,
  loading,
  onRefresh,
  onClearGuestLogs,
}: AdminAnalyticsPanelProps) {
  const [filter, setFilter] = useState<SessionFilter>('all');
  const [searchText, setSearchText] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const uniqueUsers = new Set<string>();
    let totalRounds = 0;
    let totalChallenges = 0;
    let totalRetries = 0;
    let totalHints = 0;
    let totalReps = 0;
    let totalWatchMin = 0;
    let totalIssues = 0;
    let guestSessionCount = 0;
    let googleSessionCount = 0;

    const langCounts: Record<string, number> = {};
    const catCounts: Record<string, number> = {};
    const deviceCounts: Record<'mobile' | 'tablet' | 'desktop', number> = {
      mobile: 0,
      tablet: 0,
      desktop: 0,
    };
    const issueBuckets: Record<string, number> = {};

    for (const f of families) {
      uniqueUsers.add(`fam:${f.id}`);
    }

    for (const s of sessions) {
      const key =
        s.authMode === 'google' && s.ownerId !== 'guest'
          ? `fam:${s.ownerId}`
          : `guest:${s.username.toLowerCase()}`;
      uniqueUsers.add(key);

      if (s.authMode === 'google') googleSessionCount += 1;
      else guestSessionCount += 1;

      totalRounds += s.roundsCompleted;
      totalChallenges += s.challengesCompleted;
      totalRetries += s.retriesCount;
      totalHints += s.hintsUsed;
      totalReps += s.repsCount;
      totalWatchMin += s.watchMinutes;
      totalIssues += s.issueCount;
      deviceCounts[s.deviceType] = (deviceCounts[s.deviceType] || 0) + 1;

      for (const l of s.languagesUsed) {
        langCounts[l] = (langCounts[l] || 0) + 1;
      }
      for (const c of s.categoriesUsed) {
        catCounts[c] = (catCounts[c] || 0) + 1;
      }
      for (const iss of s.issues) {
        const bucket = classifyIssueBucket(iss);
        issueBuckets[bucket] = (issueBuckets[bucket] || 0) + 1;
      }
    }

    const totalAttempts = totalChallenges + totalRetries;
    const accuracyPct =
      totalAttempts > 0 ? Math.round((totalChallenges / totalAttempts) * 100) : 100;

    const avgRating =
      feedback.length > 0
        ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
        : '—';

    const sortedLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);
    const sortedCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);
    const sortedIssues = Object.entries(issueBuckets).sort((a, b) => b[1] - a[1]);

    return {
      uniqueTesters: uniqueUsers.size,
      totalSessions: sessions.length,
      guestSessionCount,
      googleSessionCount,
      totalRounds,
      totalChallenges,
      totalRetries,
      totalHints,
      totalReps,
      totalWatchMin,
      totalIssues,
      accuracyPct,
      avgRating,
      sortedLangs,
      sortedCats,
      sortedIssues,
      deviceCounts,
    };
  }, [families, feedback, sessions]);

  const filteredSessions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return sessions.filter((s) => {
      if (filter === 'issues' && s.issueCount === 0 && s.issues.length === 0) return false;
      if (filter === 'guest' && s.authMode !== 'guest') return false;
      if (filter === 'google' && s.authMode !== 'google') return false;
      if (!q) return true;
      return (
        s.username.toLowerCase().includes(q) ||
        s.childName.toLowerCase().includes(q) ||
        s.issues.some((i) => i.toLowerCase().includes(q)) ||
        s.events.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [sessions, filter, searchText]);

  const handleExportAnalyticsJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      summary: {
        uniqueTesters: stats.uniqueTesters,
        totalSessions: stats.totalSessions,
        totalRounds: stats.totalRounds,
        totalChallenges: stats.totalChallenges,
        totalRetries: stats.totalRetries,
        accuracyPct: stats.accuracyPct,
        totalWatchMin: stats.totalWatchMin,
        totalIssues: stats.totalIssues,
      },
      families,
      sessions,
      feedback,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vladistation-beta-analytics-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSessionsCsv = () => {
    const headers = [
      'SessionID',
      'LastActive',
      'AuthMode',
      'Username',
      'ChildName',
      'Device',
      'Languages',
      'Categories',
      'Rounds',
      'Completed',
      'Retries',
      'Hints',
      'Reps',
      'WatchMin',
      'IssueCount',
      'IssuesSummary',
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = sessions.map((s) =>
      [
        s.sessionId,
        new Date(s.updatedAtMs || s.createdAtMs).toISOString(),
        s.authMode,
        s.username,
        s.childName,
        s.deviceType,
        s.languagesUsed.join(' '),
        s.categoriesUsed.join(' '),
        s.roundsCompleted,
        s.challengesCompleted,
        s.retriesCount,
        s.hintsUsed,
        s.repsCount,
        s.watchMinutes,
        s.issueCount,
        s.issues.join(' ; '),
      ]
        .map(esc)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vladistation-beta-sessions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const maxLangCount = Math.max(1, ...stats.sortedLangs.map(([, n]) => n));
  const maxCatCount = Math.max(1, ...stats.sortedCats.map(([, n]) => n));

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-sky-600" />
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                Founder Admin · Free Beta Analytics & Issue Logs
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 flex flex-wrap items-center gap-2">
              <span>
                Tracks both <strong>simple username testers</strong> and{' '}
                <strong>Google families</strong> using compact 1-doc-per-session digests to save
                memory & Firestore quota.
              </span>
              {memoryStats && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold tabular-nums">
                  <Cpu className="w-3.5 h-3.5 text-emerald-600" />
                  Buffer: {memoryStats.storedSessions}/{memoryStats.maxSessions} (~
                  {memoryStats.approxKb} KB)
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Refreshing…' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportSessionsCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handleExportAnalyticsJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
            {sessions.some((s) => s.authMode === 'guest') && (
              <button
                type="button"
                onClick={onClearGuestLogs}
                title="Clear temporary guest ring buffer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Prune Guest Logs</span>
              </button>
            )}
          </div>
        </div>

        {/* 6-Card KPI Grid */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500">Unique Testers</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {stats.uniqueTesters}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {families.length} Google · {stats.guestSessionCount} Guest
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500">Logged Sessions</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-sky-700 tabular-nums">
              {stats.totalSessions}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">{stats.totalRounds} rounds finished</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500">Challenges Done</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700 tabular-nums">
              {stats.totalChallenges}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {stats.accuracyPct}% accuracy ({stats.totalRetries} retries)
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500">Watch & Exercise</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {stats.totalWatchMin}m
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {stats.totalReps} reps · {stats.totalHints} hints
            </p>
          </div>

          <div
            className={`p-4 rounded-xl border ${
              stats.totalIssues > 0
                ? 'bg-rose-50/70 border-rose-200'
                : 'bg-emerald-50/60 border-emerald-200'
            }`}
          >
            <p className="text-xs font-medium text-slate-600">Issues Logged</p>
            <p
              className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${
                stats.totalIssues > 0 ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {stats.totalIssues}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {stats.totalIssues > 0 ? 'Tap Issues filter below' : 'Zero errors so far'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500">Beta Rating</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-amber-600 tabular-nums flex items-center gap-1">
              <span>{stats.avgRating}</span>
              <Star className="w-4 h-4 fill-current" />
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">{feedback.length} feedback notes</p>
          </div>
        </div>

        {/* Analytics Breakdowns: Issues, Languages, Activities & Devices */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Issue Hotspots */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Where Users Had Issues</span>
              </h3>
              {stats.totalIssues > 0 && (
                <button
                  type="button"
                  onClick={() => setFilter('issues')}
                  className="text-[11px] font-semibold text-rose-700 hover:underline cursor-pointer"
                >
                  Filter
                </button>
              )}
            </div>
            {stats.sortedIssues.length === 0 ? (
              <p className="text-xs text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>No camera, mic, or playback issues reported yet.</span>
              </p>
            ) : (
              <div className="space-y-2">
                {stats.sortedIssues.map(([bucket, count]) => (
                  <div key={bucket} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800">{bucket}</span>
                    <span className="font-bold text-rose-700 tabular-nums px-2 py-0.5 rounded-md bg-rose-100">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Device Mix */}
            <div className="mt-4 pt-3 border-t border-slate-200">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-2">
                Tester Devices
              </p>
              <div className="flex items-center gap-3 text-xs text-slate-700">
                <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                  <Smartphone className="w-3.5 h-3.5 text-sky-600" />
                  {stats.deviceCounts.mobile} Mobile
                </span>
                <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                  <Tablet className="w-3.5 h-3.5 text-emerald-600" />
                  {stats.deviceCounts.tablet} Tablet
                </span>
                <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                  <Monitor className="w-3.5 h-3.5 text-slate-600" />
                  {stats.deviceCounts.desktop} Desktop
                </span>
              </div>
            </div>
          </div>

          {/* Languages Breakdown */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 mb-3">
              Languages Tested
            </h3>
            {stats.sortedLangs.length === 0 ? (
              <p className="text-xs text-slate-500">No session language data yet.</p>
            ) : (
              <div className="space-y-2">
                {stats.sortedLangs.map(([code, count]) => {
                  const meta = LANGUAGE_META[code as LanguageCode];
                  return (
                    <div key={code} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-800">
                          {meta ? meta.nativeName : code.toUpperCase()}
                        </span>
                        <span className="text-slate-600 tabular-nums">{count}</span>
                      </div>
                      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-sky-600 rounded-full"
                          style={{ width: `${Math.max(8, (count / maxLangCount) * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Activities Breakdown */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 mb-3">
              Activities Played
            </h3>
            {stats.sortedCats.length === 0 ? (
              <p className="text-xs text-slate-500">No activity category data yet.</p>
            ) : (
              <div className="space-y-2">
                {stats.sortedCats.map(([cat, count]) => {
                  const meta = ACTIVITY_META[cat as ActivityCategory];
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-800">
                          {meta ? meta.label[uiLang] : cat}
                        </span>
                        <span className="text-slate-600 tabular-nums">{count}</span>
                      </div>
                      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${Math.max(8, (count / maxCatCount) * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Per-User Session & Issue Inspector */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Tester Session Logs & Issue Inspector ({filteredSessions.length})
            </h3>
            <p className="text-xs text-slate-500">
              Click any user row to inspect what they did, retries, and exact camera/mic/video
              issues.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search username or issue…"
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            {(
              [
                ['all', 'All'],
                ['issues', `Issues (${sessions.filter((s) => s.issueCount > 0).length})`],
                ['guest', 'Usernames'],
                ['google', 'Google'],
              ] as Array<[SessionFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                  filter === key
                    ? key === 'issues'
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <p className="p-6 text-sm text-slate-500 text-center">
            No matching tester sessions logged yet. As testers enter a username or play rounds, their
            compact session digest appears here automatically.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredSessions.map((s) => {
              const isOpen = expandedId === s.sessionId;
              const hasIssues = s.issueCount > 0 || s.issues.length > 0;
              return (
                <div key={s.sessionId} className="bg-white">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : s.sessionId)}
                    className="w-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-md shrink-0 ${
                          s.authMode === 'google'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {s.authMode === 'google' ? 'Google' : 'Name'}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {s.username}{' '}
                          <span className="font-normal text-slate-500">· Child: {s.childName}</span>
                        </p>
                        <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                          <span>
                            {new Date(s.updatedAtMs || s.createdAtMs).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          <span>· {s.deviceType}</span>
                          <span>· {s.languagesUsed.map((l) => l.toUpperCase()).join(', ')}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs shrink-0">
                      <span className="text-emerald-700 font-semibold tabular-nums">
                        {s.challengesCompleted} ok
                      </span>
                      <span className="text-amber-700 font-medium tabular-nums">
                        {s.retriesCount} retry
                      </span>
                      <span className="text-sky-700 font-semibold tabular-nums flex items-center gap-0.5">
                        <Clock className="w-3.5 h-3.5" />
                        {s.watchMinutes}m
                      </span>
                      {hasIssues ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 font-bold tabular-nums">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {s.issueCount || s.issues.length} issue
                          {(s.issueCount || s.issues.length) === 1 ? '' : 's'}
                        </span>
                      ) : (
                        <span className="text-slate-400">0 issues</span>
                      )}
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-2 bg-slate-50/70 border-t border-slate-100 space-y-4">
                      {/* Highlighted Issues Box */}
                      {s.issues.length > 0 && (
                        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5">
                          <p className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4" />
                            <span>Issues Encountered ({s.issues.length})</span>
                          </p>
                          <ul className="space-y-1 text-xs text-rose-900 font-mono">
                            {s.issues.map((line, idx) => {
                              const p = parseCompactLine(line);
                              return (
                                <li key={`${idx}-${line}`}>
                                  <span className="text-rose-600">{p.time}</span>{' '}
                                  <span className="font-bold">[{p.type}]</span> {p.text}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}

                      {/* Compact Activity Timeline */}
                      <div>
                        <p className="text-xs font-bold text-slate-700 mb-2">
                          Compact Activity Timeline (last {s.events.length} events · capped at 25 to
                          save memory)
                        </p>
                        {s.events.length === 0 ? (
                          <p className="text-xs text-slate-500">No events recorded yet.</p>
                        ) : (
                          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 max-h-64 overflow-y-auto">
                            {s.events
                              .slice()
                              .reverse()
                              .map((line, idx) => {
                                const p = parseCompactLine(line);
                                return (
                                  <div
                                    key={`${idx}-${line}`}
                                    className="px-3.5 py-2 text-xs flex items-start justify-between gap-3"
                                  >
                                    <div className="min-w-0">
                                      <span className="font-mono text-slate-400 mr-2">
                                        {p.time}
                                      </span>
                                      <span className="font-semibold text-slate-800 mr-2">
                                        {p.type.replace(/_/g, ' ')}
                                      </span>
                                      <span className="text-slate-600 break-words">{p.text}</span>
                                    </div>
                                    <span
                                      className={`shrink-0 font-bold uppercase text-[10px] px-1.5 py-0.5 rounded ${
                                        p.outcome === 'success'
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : p.outcome === 'retry'
                                            ? 'bg-amber-50 text-amber-700'
                                            : p.outcome === 'error'
                                              ? 'bg-rose-100 text-rose-700'
                                              : 'bg-slate-100 text-slate-500'
                                      }`}
                                    >
                                      {p.outcome}
                                    </span>
                                  </div>
                                );
                              })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Registered Google Families & Combined Beta Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Users className="w-4 h-4 text-sky-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Google-Synced Families ({families.length})
            </h3>
          </div>
          {families.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">No Google-synced families yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Family</th>
                    <th className="px-3 py-2 font-semibold">Child</th>
                    <th className="px-3 py-2 font-semibold">Tier</th>
                    <th className="px-3 py-2 font-semibold">Channels</th>
                    <th className="px-3 py-2 font-semibold">Timer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {families.map((f) => (
                    <tr key={f.id}>
                      <td className="px-3 py-2 font-medium text-slate-900">{f.displayName}</td>
                      <td className="px-3 py-2 text-slate-700">{f.childName}</td>
                      <td className="px-3 py-2 text-slate-600">{f.ageTier}</td>
                      <td className="px-3 py-2 tabular-nums text-slate-600">{f.channelCount}</td>
                      <td className="px-3 py-2 tabular-nums text-slate-600">{f.watchMinutes}m</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Star className="w-4 h-4 text-amber-500 fill-current" />
            <h3 className="font-display text-base font-bold text-slate-900">
              All Beta Feedback & Plan Interest ({feedback.length})
            </h3>
          </div>
          {feedback.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">No tester feedback submitted yet.</p>
          ) : (
            <div className="mt-3 space-y-2.5 max-h-80 overflow-y-auto">
              {feedback.map((fb) => (
                <div key={fb.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-900">{fb.familyName}</span>
                    {fb.source === 'guest' && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-amber-100 text-amber-800">
                        Name
                      </span>
                    )}
                    <span>· {fb.rating}/5 ★</span>
                    <span>· {fb.interestedInPlan}</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-700">{fb.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
