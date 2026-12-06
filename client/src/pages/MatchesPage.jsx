import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Flame,
  MapPin,
  MessageSquareText,
  Pin,
  BarChart3,
  Trophy,
  Play,
} from 'lucide-react';
import { fetchMatches, fetchMatchById, generateCommentaryAnimation } from '../services/api';
import CricketEventPlayer from '../components/CricketEventPlayer';

const SPORTS_META = [
  {
    key: 'Cricket',
    label: 'Cricket',
    subtitle: 'T20, ODI, Test & Domestic',
    accent: '#E1001A',
    badge: 'CRIC',
  },
  {
    key: 'Football',
    label: 'Football',
    subtitle: 'ISL, Premier League & Cups',
    accent: '#0A6847',
    badge: 'FOOT',
  },
  {
    key: 'Kabaddi',
    label: 'Kabaddi',
    subtitle: 'Pro Kabaddi & Championships',
    accent: '#EC4899',
    badge: 'KBD',
  },
];

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'live', label: 'Live' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
];

function getHighlightStyle(highlight) {
  switch (highlight) {
    case '6':
    case 'GOAL':
    case 'RAID':
      return 'bg-[#E1001A] text-white';
    case '4':
    case 'TACKLE':
      return 'bg-emerald-600 text-white';
    case 'W':
    case 'YC':
      return 'bg-[#2F343D] text-white';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

function isMajorCricketEvent(item) {
  const hl = String(item?.highlight || '').trim().toUpperCase();
  if (hl === '4' || hl === '6' || hl === 'W' || hl === 'REVIEW') return true;

  const text = item?.text || '';
  if (/^(0|1|2|3|•)$/.test(hl)) {
    return (
      /\b(drs|review taken|taken a review|reviews? it|third umpire|gone upstairs)\b/i.test(text) &&
      !/\bno review\b/i.test(text)
    );
  }

  return /\b(out!|catch out|caught by|clean bowled|lbw out|stumped!|run out!|hit wicket|drs|review taken|third umpire|four!|six!)\b/i.test(
    text
  );
}

export default function MatchesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSport = searchParams.get('sport') || '';
  const selectedMatchId = searchParams.get('matchId') || '';
  const isBrowsingAll = searchParams.get('browse') === '1';

  const [allMatches, setAllMatches] = useState([]);
  const [activeMatch, setActiveMatch] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailTab, setDetailTab] = useState('commentary');
  const [commFilter, setCommFilter] = useState('all');
  const [selectedInningsIdx, setSelectedInningsIdx] = useState(0);
  const [animState, setAnimState] = useState({
    open: false,
    loading: false,
    item: null,
    spec: null,
    source: '',
  });
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  const [pinnedSport, setPinnedSport] = useState(() => {
    try {
      return localStorage.getItem('dream11_pinned_sport') || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    if (!selectedSport && !selectedMatchId && !isBrowsingAll && pinnedSport) {
      setSearchParams({ sport: pinnedSport }, { replace: true });
    }
  }, [selectedSport, selectedMatchId, isBrowsingAll, pinnedSport, setSearchParams]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const data = await fetchMatches();
        if (mounted) setAllMatches(data);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedMatchId) {
      setActiveMatch(null);
      return;
    }
    let mounted = true;
    setSelectedInningsIdx(0);
    setCommFilter('all');
    async function loadDetail() {
      setDetailLoading(true);
      try {
        const data = await fetchMatchById(selectedMatchId);
        if (mounted) setActiveMatch(data);
      } finally {
        if (mounted) setDetailLoading(false);
      }
    }
    loadDetail();
    return () => {
      mounted = false;
    };
  }, [selectedMatchId]);

  function handlePinAndOpen(sportKey, e) {
    if (e) e.stopPropagation();
    setPinnedSport(sportKey);
    try {
      localStorage.setItem('dream11_pinned_sport', sportKey);
    } catch {
      // ignore storage errors
    }
    setStatusFilter('all');
    setSearchParams({ sport: sportKey });
  }

  function handleUnpinSport(e) {
    if (e) e.stopPropagation();
    setPinnedSport('');
    try {
      localStorage.removeItem('dream11_pinned_sport');
    } catch {
      // ignore storage errors
    }
    setSearchParams({});
  }

  function openSport(sportKey) {
    setStatusFilter('all');
    setSearchParams({ sport: sportKey });
  }

  function openScoreboard(match) {
    setDetailTab('commentary');
    setSearchParams({ sport: match.sport, matchId: match._id });
  }

  async function handlePlayEvent(item) {
    if (!activeMatch) return;
    setAnimState({ open: true, loading: true, item, spec: item.animationSpec || null, source: '' });
    if (item.animationSpec) {
      setAnimState({ open: true, loading: false, item, spec: item.animationSpec, source: 'cached' });
      return;
    }
    try {
      const res = await generateCommentaryAnimation(activeMatch._id, item);
      setAnimState({
        open: true,
        loading: false,
        item,
        spec: res.animationSpec,
        source: res.source || 'groq',
      });
    } catch {
      setAnimState((prev) => ({ ...prev, loading: false }));
    }
  }

  const popularLiveMatches = useMemo(
    () => allMatches.filter((m) => m.status === 'live' && m.isPopular),
    [allMatches]
  );

  const orderedSports = useMemo(() => {
    return [...SPORTS_META].sort((a, b) => {
      const aPinned = pinnedSport === a.key ? 0 : 1;
      const bPinned = pinnedSport === b.key ? 0 : 1;
      return aPinned - bPinned;
    });
  }, [pinnedSport]);

  const sportScoreboards = useMemo(() => {
    if (!selectedSport) return [];
    return allMatches.filter((m) => {
      if (m.sport !== selectedSport) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      return true;
    });
  }, [allMatches, selectedSport, statusFilter]);

  // LEVEL 3: Scoreboard Detail (Cricbuzz-style Live Commentary + Stats)
  if (selectedMatchId) {
    const match = activeMatch;
    const isLive = match?.status === 'live';
    const isCricket = match?.sport === 'Cricket';

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSearchParams(selectedSport ? { sport: selectedSport } : {})}
            aria-label="Back to scoreboards"
            className="p-2 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-gray-900">
              {match ? `${match.teamA.shortName} vs ${match.teamB.shortName}` : 'Scoreboard'}
            </h1>
            <p className="text-xs text-gray-500">
              {match ? `${match.sport} • ${match.league}` : 'Loading match details...'}
            </p>
          </div>
        </div>

        {detailLoading || !match ? (
          <div className="space-y-3">
            <div className="h-40 rounded-2xl bg-gray-200 animate-pulse" />
            <div className="h-56 rounded-2xl bg-gray-200 animate-pulse" />
          </div>
        ) : (
          <>
            {/* Scoreboard Summary Header */}
            <div className="bg-gradient-to-br from-[#2B3038] to-[#383E49] text-white rounded-2xl p-4 sm:p-5 shadow-md border border-white/10 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-white/75 font-semibold truncate">
                  {match.league} • {match.venue}
                </span>
                {isLive ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E1001A] text-white text-[10px] font-extrabold shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-live-dot" />
                    LIVE
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white/90 text-[10px] font-bold uppercase">
                    {match.status}
                  </span>
                )}
              </div>

              <div className="space-y-3">
                {[match.teamA, match.teamB].map((team, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-black ring-2 ring-white/15"
                        style={{ backgroundColor: team.color }}
                      >
                        {team.shortName}
                      </div>
                      <span className="text-sm sm:text-base font-bold">{team.name}</span>
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="text-base sm:text-lg font-black">{team.score || '—'}</span>
                      {team.overs && (
                        <span className="ml-1.5 text-xs text-white/65">({team.overs})</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs">
                <span className="font-bold text-emerald-300">{match.statusText}</span>
                {match.scoreboard?.runRate && (
                  <span className="text-white/70 font-medium">{match.scoreboard.runRate}</span>
                )}
              </div>
            </div>

            {/* Cricbuzz-style Tabs: Live Commentary & Stats */}
            <div className="grid grid-cols-2 bg-white p-1 rounded-xl border border-gray-200 shadow-xs">
              <button
                type="button"
                onClick={() => setDetailTab('commentary')}
                className={`py-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  detailTab === 'commentary'
                    ? 'bg-[#E1001A] text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <MessageSquareText className="w-4 h-4" />
                Live Commentary
              </button>
              <button
                type="button"
                onClick={() => setDetailTab('stats')}
                className={`py-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  detailTab === 'stats'
                    ? 'bg-[#E1001A] text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                Stats & Scorecard
              </button>
            </div>

            {detailTab === 'commentary' ? (
              <div className="space-y-3.5">
                {/* Commentary Highlight Filters */}
                {isCricket && (match.scoreboard?.commentary?.length ?? 0) > 0 && (
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {[
                      { key: 'all', label: 'All Balls' },
                      { key: 'boundaries', label: 'Boundaries (4s & 6s)' },
                      { key: 'wickets', label: 'Wickets' },
                    ].map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setCommFilter(f.key)}
                        className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          commFilter === f.key
                            ? 'bg-[#2B3038] text-white shadow-xs'
                            : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}

                {(() => {
                  const rawList = match.scoreboard?.commentary || [];
                  const filteredList = rawList.filter((item) => {
                    if (commFilter === 'boundaries') {
                      return item.highlight === '4' || item.highlight === '6';
                    }
                    if (commFilter === 'wickets') {
                      return item.highlight === 'W';
                    }
                    return true;
                  });

                  if (filteredList.length === 0) {
                    return (
                      <div className="bg-white rounded-2xl border border-gray-200/90 p-6 text-center text-sm text-gray-500">
                        {rawList.length === 0
                          ? 'Live commentary will begin once play starts.'
                          : 'No commentary events match this filter.'}
                      </div>
                    );
                  }

                  // Group by over for Cricket when overOrTime has decimal over notation (e.g. "48.6", "19.2")
                  const hasOverNotation =
                    isCricket && filteredList.some((c) => /^\d+\.\d+$/.test(c.overOrTime));

                  if (!hasOverNotation) {
                    return (
                      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-sm divide-y divide-gray-100">
                        {filteredList.map((item, idx) => (
                          <div key={idx} className="p-4 flex items-start gap-3">
                            <div className="shrink-0 flex flex-col items-center gap-1.5 w-14">
                              <span className="text-xs font-extrabold text-gray-800 tabular-nums">
                                {item.overOrTime}
                              </span>
                              {item.highlight && (
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${getHighlightStyle(
                                    item.highlight
                                  )}`}
                                >
                                  {item.highlight}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">{item.text}</p>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  // Build over-by-over groups
                  const overGroups = [];
                  const groupMap = new Map();

                  for (const item of filteredList) {
                    const m = item.overOrTime.match(/^(\d+)\.(\d+)$/);
                    let overNum = 'Other';
                    let isEndSummary = false;

                    if (m) {
                      const base = parseInt(m[1], 10);
                      const ball = parseInt(m[2], 10);
                      if (ball === 0 && /end of over/i.test(item.text)) {
                        overNum = String(base);
                        isEndSummary = true;
                      } else {
                        overNum = String(base + 1);
                      }
                    }

                    if (!groupMap.has(overNum)) {
                      const grp = { overNum, summaryText: '', summaryScore: '', balls: [] };
                      groupMap.set(overNum, grp);
                      overGroups.push(grp);
                    }

                    const grp = groupMap.get(overNum);
                    if (isEndSummary) {
                      grp.summaryText = item.text;
                      grp.summaryScore = item.highlight;
                    } else {
                      grp.balls.push(item);
                    }
                  }

                  return (
                    <div className="space-y-3.5">
                      {overGroups.map((grp) => (
                        <div
                          key={grp.overNum}
                          className="bg-white rounded-2xl border border-gray-200/90 shadow-sm overflow-hidden"
                        >
                          {/* Over-by-Over Distinct Header */}
                          <div className="px-4 py-2.5 bg-gray-100 border-b border-gray-200/80 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-md bg-[#2B3038] text-white text-[11px] font-black tracking-wide">
                                OVER {grp.overNum}
                              </span>
                              {grp.summaryText && (
                                <span className="text-xs font-bold text-gray-700">
                                  {grp.summaryText}
                                </span>
                              )}
                            </div>

                            {/* Ball-by-ball mini strip for the over */}
                            {grp.balls.length > 0 && (
                              <div className="flex items-center gap-1">
                                {[...grp.balls].reverse().map((b, bi) => {
                                  const tag = b.highlight || '•';
                                  return (
                                    <span
                                      key={bi}
                                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                                        tag === '6'
                                          ? 'bg-[#E1001A] text-white'
                                          : tag === '4'
                                            ? 'bg-emerald-600 text-white'
                                            : tag === 'W'
                                              ? 'bg-[#2B3038] text-white'
                                              : 'bg-white text-gray-700 border border-gray-200'
                                      }`}
                                    >
                                      {tag}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* Individual Balls in this Over */}
                          <div className="divide-y divide-gray-100">
                            {grp.balls.map((item, idx) => {
                              const canPlay = isMajorCricketEvent(item);
                              return (
                                <div key={idx} className="px-3 sm:px-4 py-2.5 sm:py-3 flex items-start justify-between gap-2.5 sm:gap-3">
                                  <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                                    <div className="shrink-0 flex flex-col items-center gap-1 w-10 sm:w-11 pt-0.5">
                                      <span className="text-[11px] sm:text-xs font-extrabold text-gray-800 tabular-nums">
                                        {item.overOrTime}
                                      </span>
                                      <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                                          item.highlight
                                            ? getHighlightStyle(item.highlight)
                                            : 'bg-gray-100 text-gray-500'
                                        }`}
                                      >
                                        {item.highlight || '•'}
                                      </span>
                                    </div>
                                    <p className="text-[13px] sm:text-sm text-gray-700 leading-relaxed">
                                      {item.text}
                                    </p>
                                  </div>

                                  {canPlay && (
                                    <button
                                      type="button"
                                      onClick={() => handlePlayEvent(item)}
                                      aria-label={`Play animation for ${item.overOrTime}`}
                                      title="Play AI Ball Replay"
                                      className="shrink-0 mt-0.5 w-8 h-8 rounded-full bg-[#2B3038] hover:bg-[#E1001A] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                                    >
                                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="space-y-4">
                {(() => {
                  const inningsList = match.scoreboard?.innings || [];
                  const hasInnings = inningsList.length > 0;
                  const activeInnings = hasInnings
                    ? inningsList[Math.min(selectedInningsIdx, inningsList.length - 1)]
                    : null;

                  const batRows = activeInnings
                    ? activeInnings.battingStats
                    : match.scoreboard?.battingStats || [];
                  const bowlRows = activeInnings
                    ? activeInnings.bowlingStats
                    : match.scoreboard?.bowlingStats || [];

                  return (
                    <>
                      {/* Teamwise Innings Switcher (Cricbuzz style) */}
                      {hasInnings && (
                        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                          {inningsList.map((inn, idx) => {
                            const active = idx === selectedInningsIdx;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setSelectedInningsIdx(idx)}
                                className={`shrink-0 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
                                  active
                                    ? 'bg-[#2B3038] text-white shadow-sm'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
                                }`}
                              >
                                <span>{inn.shortName || inn.name}</span>
                                {inn.score && (
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] tabular-nums ${
                                      active ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                                    }`}
                                  >
                                    {inn.score}
                                    {inn.overs ? ` (${inn.overs})` : ''}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Team Scorecard Banner */}
                      {activeInnings && (
                        <div className="bg-[#2B3038] text-white rounded-xl px-4 py-3 flex items-center justify-between gap-2 shadow-xs">
                          <span className="text-sm font-extrabold">{activeInnings.name}</span>
                          <span className="text-sm font-black text-white tabular-nums">
                            {activeInnings.score}
                            {activeInnings.overs ? ` (${activeInnings.overs} Ov)` : ''}
                          </span>
                        </div>
                      )}

                      {/* Batting / Primary Stats Table */}
                      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-sm overflow-hidden">
                        <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 text-xs font-extrabold uppercase tracking-wider text-gray-700">
                          {isCricket
                            ? 'Batter'
                            : match.scoreboard?.statColumns?.primaryTitle || 'Primary Stats'}
                        </div>
                        {batRows.length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-[11px] sm:text-sm">
                              <thead className="text-[10px] sm:text-[11px] text-gray-500 uppercase bg-gray-50/60 border-b border-gray-100">
                                <tr>
                                  <th className="py-2 sm:py-2.5 px-2.5 sm:px-4 font-bold">Batter</th>
                                  <th className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right font-bold whitespace-nowrap">{isCricket ? 'R' : 'Pts/G'}</th>
                                  <th className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right font-bold whitespace-nowrap">{isCricket ? 'B' : 'Att'}</th>
                                  <th className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right font-bold whitespace-nowrap">{isCricket ? '4s' : 'Key'}</th>
                                  <th className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right font-bold whitespace-nowrap">{isCricket ? '6s' : 'Eff'}</th>
                                  <th className="py-2 sm:py-2.5 px-2.5 sm:px-4 text-right font-bold whitespace-nowrap">{isCricket ? 'SR' : 'Rate'}</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100 tabular-nums">
                                {batRows.map((row, i) => {
                                  const isNotOut = /not out/i.test(row.dismissal || '');
                                  return (
                                    <tr key={i} className="hover:bg-gray-50/70">
                                      <td className="py-2 sm:py-2.5 px-2.5 sm:px-4">
                                        <div className="font-bold text-gray-900">
                                          {row.name}
                                          {isNotOut && isCricket && !row.name.includes('*') ? '*' : ''}
                                        </div>
                                        <div
                                          className={`text-[10px] sm:text-[11px] ${
                                            isNotOut ? 'text-emerald-600 font-semibold' : 'text-gray-500'
                                          }`}
                                        >
                                          {row.dismissal}
                                        </div>
                                      </td>
                                      <td className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right font-extrabold text-gray-900 whitespace-nowrap">
                                        {row.runs}
                                      </td>
                                      <td className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right text-gray-600 whitespace-nowrap">{row.balls}</td>
                                      <td className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right text-gray-600 whitespace-nowrap">{row.fours}</td>
                                      <td className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right text-gray-600 whitespace-nowrap">{row.sixes}</td>
                                      <td className="py-2 sm:py-2.5 px-2.5 sm:px-4 text-right font-semibold text-gray-700 whitespace-nowrap">
                                        {row.sr}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="p-6 text-center text-sm text-gray-500">
                            Batting stats will appear once the match begins.
                          </div>
                        )}
                      </div>

                      {/* Bowling / Secondary Stats Table */}
                      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-sm overflow-hidden">
                        <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 text-xs font-extrabold uppercase tracking-wider text-gray-700">
                          {isCricket
                            ? 'Bowling'
                            : match.scoreboard?.statColumns?.secondaryTitle || 'Secondary Stats'}
                        </div>
                        {bowlRows.length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-[11px] sm:text-sm">
                              <thead className="text-[10px] sm:text-[11px] text-gray-500 uppercase bg-gray-50/60 border-b border-gray-100">
                                <tr>
                                  <th className="py-2 sm:py-2.5 px-2.5 sm:px-4 font-bold">Bowler</th>
                                  <th className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right font-bold whitespace-nowrap">{isCricket ? 'O' : 'Time/Tk'}</th>
                                  <th className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right font-bold whitespace-nowrap">{isCricket ? 'M' : 'Succ'}</th>
                                  <th className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right font-bold whitespace-nowrap">{isCricket ? 'R' : 'Conc'}</th>
                                  <th className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right font-bold whitespace-nowrap">{isCricket ? 'W' : 'Pts'}</th>
                                  <th className="py-2 sm:py-2.5 px-2.5 sm:px-4 text-right font-bold whitespace-nowrap">{isCricket ? 'ECON' : 'Rate'}</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100 tabular-nums">
                                {bowlRows.map((row, i) => (
                                  <tr key={i} className="hover:bg-gray-50/70">
                                    <td className="py-2 sm:py-2.5 px-2.5 sm:px-4 font-bold text-gray-900">{row.name}</td>
                                    <td className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right text-gray-700 whitespace-nowrap">{row.overs}</td>
                                    <td className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right text-gray-600 whitespace-nowrap">{row.maidens}</td>
                                    <td className="py-2 sm:py-2.5 px-1.5 sm:px-2 text-right text-gray-600 whitespace-nowrap">{row.runs}</td>
                                    <td
                                      className={`py-2 sm:py-2.5 px-1.5 sm:px-2 text-right font-extrabold whitespace-nowrap ${
                                        Number(row.wickets) > 0 ? 'text-[#E1001A]' : 'text-gray-700'
                                      }`}
                                    >
                                      {row.wickets}
                                    </td>
                                    <td className="py-2 sm:py-2.5 px-2.5 sm:px-4 text-right font-semibold text-gray-700 whitespace-nowrap">
                                      {row.econ}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="p-6 text-center text-sm text-gray-500">
                            Bowling stats will appear once the match begins.
                          </div>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </>
        )}

        {animState.open && (
          <CricketEventPlayer
            spec={animState.spec}
            source={animState.source}
            commentaryItem={animState.item}
            loading={animState.loading}
            onClose={() => setAnimState({ open: false, loading: false, item: null, spec: null, source: '' })}
          />
        )}
      </div>
    );
  }

  // LEVEL 2: Sport Selected -> Scoreboards List
  if (selectedSport) {
    const isPinned = pinnedSport === selectedSport;

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchParams(pinnedSport ? { browse: '1' } : {})}
              aria-label="Back to sports"
              className="p-2 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-gray-900">
                {selectedSport} Scoreboards
              </h1>
              <p className="text-xs text-gray-500">
                Tap any scoreboard for live commentary & stats
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => (isPinned ? handleUnpinSport(e) : handlePinAndOpen(selectedSport, e))}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              isPinned
                ? 'bg-[#E1001A] text-white border-[#E1001A]'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
            }`}
          >
            <Pin className="w-3.5 h-3.5" />
            {isPinned ? 'Pinned • Unpin' : 'Pin Sport'}
          </button>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {STATUS_FILTERS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#E1001A] text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scoreboards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-40 rounded-2xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : sportScoreboards.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            No {statusFilter === 'all' ? '' : `${statusFilter} `}scoreboards for {selectedSport}.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sportScoreboards.map((match) => {
              const isLive = match.status === 'live';
              return (
                <div
                  key={match._id}
                  onClick={() => openScoreboard(match)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openScoreboard(match)}
                  className="bg-white rounded-2xl border border-gray-200/90 shadow-sm hover:shadow-md hover:border-[#E1001A]/40 transition-all cursor-pointer overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-600">
                      {match.league}
                    </span>
                    {isLive ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E1001A]/10 text-[#E1001A] text-[10px] font-extrabold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E1001A] animate-live-dot" />
                        LIVE
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-gray-600">
                        {match.startTime}
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-2.5">
                    {[match.teamA, match.teamB].map((team, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-black"
                            style={{ backgroundColor: team.color }}
                          >
                            {team.shortName}
                          </div>
                          <span className="text-sm font-bold text-gray-900">{team.name}</span>
                        </div>
                        <div className="text-right tabular-nums">
                          <span className="text-sm font-extrabold text-gray-900">
                            {team.score || '—'}
                          </span>
                          {team.overs && (
                            <span className="ml-1 text-xs text-gray-500">({team.overs})</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="px-4 py-2.5 bg-[#FAFAFB] border-t border-gray-100 flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-gray-500 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{match.statusText}</span>
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-bold text-[#E1001A] shrink-0">
                      Scoreboard <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // LEVEL 1: Matches Overview -> Popular Live Scroll Bar (Top) + Select & Pin Sport (Bottom)
  return (
    <div className="space-y-6">
      {/* TOP: Live Scroll Bar with Most Popular Live Matches */}
      <section aria-labelledby="popular-live-heading">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#E1001A]/10 text-[#E1001A]">
              <Flame className="w-4 h-4" />
            </span>
            <div>
              <h1 id="popular-live-heading" className="text-base sm:text-lg font-extrabold text-gray-900">
                Popular Live Matches
              </h1>
              <p className="text-xs text-gray-500">
                Tap any match for live commentary & stats
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-3 px-3 sm:mx-0 sm:px-0">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="shrink-0 w-[82vw] max-w-[310px] sm:w-[320px] h-36 rounded-2xl bg-gray-200 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="flex gap-3 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-3 px-3 sm:mx-0 sm:px-0">
            {popularLiveMatches.map((match) => (
              <div
                key={match._id}
                onClick={() => openScoreboard(match)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openScoreboard(match)}
                className="snap-start shrink-0 w-[82vw] max-w-[310px] sm:w-[320px] bg-white rounded-2xl border border-gray-200/90 shadow-sm hover:shadow-md hover:border-[#E1001A]/40 transition-all cursor-pointer overflow-hidden"
              >
                <div className="px-3 sm:px-3.5 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gray-600 truncate">
                    {match.sport} • {match.league}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E1001A]/10 text-[#E1001A] text-[10px] font-extrabold shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E1001A] animate-live-dot" />
                    LIVE
                  </span>
                </div>

                <div className="px-3 sm:px-3.5 py-2.5 sm:py-3 space-y-2">
                  {[match.teamA, match.teamB].map((team, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                        <div
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white text-[10px] sm:text-[11px] font-black shrink-0"
                          style={{ backgroundColor: team.color }}
                        >
                          {team.shortName}
                        </div>
                        <span className="text-[13px] sm:text-sm font-bold text-gray-900 truncate">
                          {team.name}
                        </span>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <span className="text-[13px] sm:text-sm font-extrabold text-gray-900">
                          {team.score}
                        </span>
                        {team.overs && (
                          <span className="ml-1 text-[10px] sm:text-[11px] text-gray-500">
                            ({team.overs})
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-3.5 py-2 bg-[#FAFAFB] border-t border-gray-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#E1001A] truncate">
                    {match.statusText}
                  </span>
                  <span className="inline-flex items-center text-[11px] font-bold text-gray-700 shrink-0">
                    Commentary <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* BOTTOM: Sport Select Option with Pin Sport Option */}
      <section aria-labelledby="select-sport-heading" className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#2F343D] text-white">
              <Trophy className="w-4 h-4" />
            </span>
            <div>
              <h2 id="select-sport-heading" className="text-base sm:text-lg font-extrabold text-gray-900">
                Select Sport
              </h2>
              <p className="text-xs text-gray-500">
                Pin your favorite sports to keep them on top
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {orderedSports.map((sport) => {
            const isPinned = pinnedSport === sport.key;

            return (
              <div
                key={sport.key}
                onClick={() => openSport(sport.key)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openSport(sport.key)}
                className="group bg-[#2B3038] hover:bg-[#343A44] rounded-xl px-4 py-3.5 transition-all cursor-pointer flex items-center justify-between gap-3 shadow-sm"
              >
                <span className="text-sm sm:text-base font-extrabold text-white group-hover:text-gray-200 transition-colors">
                  {sport.label}
                </span>

                <button
                  type="button"
                  onClick={(e) => (isPinned ? handleUnpinSport(e) : handlePinAndOpen(sport.key, e))}
                  aria-label={isPinned ? `Unpin ${sport.label}` : `Pin ${sport.label}`}
                  title={isPinned ? 'Unpin sport' : 'Pin & open sport'}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    isPinned
                      ? 'bg-[#E1001A] text-white'
                      : 'bg-white/10 text-white/75 hover:text-white'
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
