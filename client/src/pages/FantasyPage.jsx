import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Trophy,
  CheckCircle2,
  Shield,
  Flame,
  Crown,
  Award,
  Info,
  X,
  Plus,
  Swords,
  ArrowLeft,
  ChevronRight,
  Lock,
  Edit3,
  Eye,
  Search,
  Sparkles,
  ChevronLeft,
} from 'lucide-react';
import {
  fetchMatches,
  fetchContests,
  fetchFantasyTeams,
  createFantasyTeam,
  updateFantasyTeam,
  joinFreeContest,
  simulateContestSettle,
  fetchLeaderboard,
  joinFriendLeague,
} from '../services/api';
import TeamBuilderModal from '../components/TeamBuilderModal';
import PitchPreviewBoard from '../components/PitchPreviewBoard';
import TierBadgeEmblem from '../components/TierBadgeEmblem';
import { useAuth } from '../context/AuthContext';

const TIER_STYLES = {
  Legend: 'bg-gradient-to-r from-[#E1001A] to-[#B45309] text-white border-[#FFD600]/60',
  Master: 'bg-violet-600 text-white border-violet-400/50',
  Diamond: 'bg-cyan-500 text-white border-cyan-300/60',
  Topaz: 'bg-sky-500 text-white border-sky-300/60',
  Gold: 'bg-amber-500 text-white border-amber-300/60',
  Silver: 'bg-slate-400 text-white border-slate-200/60',
  Bronze: 'bg-amber-800 text-white border-amber-600/50',
};

const TIER_LADDER_GUIDE = [
  { name: 'Fantasy God', req: '#1 Overall (Career XP across all sports)', color: 'bg-gradient-to-r from-[#E1001A] to-[#B45309]' },
  { name: 'Weekly Fantasy God', req: '#1 Overall Weekly Points across all sports', color: 'bg-gradient-to-r from-[#E1001A] to-[#D97706]' },
  { name: 'God of Sport', req: '#1 in Cricket, Football, or Kabaddi', color: 'bg-[#E1001A]' },
  { name: 'Legend', req: 'Top 1% / Top 100 by RP (Rank-based, live)', color: 'bg-rose-600' },
  { name: 'Master', req: '1000+ RP', color: 'bg-violet-600' },
  { name: 'Diamond (III–I)', req: '700 – 999 RP', color: 'bg-cyan-500' },
  { name: 'Topaz (III–I)', req: '450 – 699 RP', color: 'bg-sky-500' },
  { name: 'Gold (III–I)', req: '250 – 449 RP', color: 'bg-amber-500' },
  { name: 'Silver (III–I)', req: '100 – 249 RP', color: 'bg-slate-400' },
  { name: 'Bronze (III–I)', req: '0 – 99 RP (Floor at 0 RP)', color: 'bg-amber-800' },
];

const TIER_FILTERS = ['All', 'Legend', 'Master', 'Diamond', 'Topaz', 'Gold', 'Silver', 'Bronze'];

function computeDeterministicPts(player, isCaptain, isViceCaptain) {
  let hash = 0;
  for (let i = 0; i < player.name.length; i++) {
    hash = (hash * 31 + player.name.charCodeAt(i)) % 97;
  }
  const base = 18 + (hash % 64);
  const mult = isCaptain ? 2 : isViceCaptain ? 1.5 : 1;
  return Math.round(base * mult);
}

export default function FantasyPage() {
  const { user } = useAuth();
  const currentUserId = user?.userId || 'local_user';
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedMatchId = searchParams.get('matchId') || '';
  const initialTopTab = searchParams.get('tab') === 'leaderboard' ? 'leaderboard' : 'matches';
  const [topTab, setTopTab] = useState(initialTopTab);

  // Matches & Match Lobby state
  const [matches, setMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [matchStatusTab, setMatchStatusTab] = useState('upcoming');
  const [sportFilter, setSportFilter] = useState('All');

  const [matchSubTab, setMatchSubTab] = useState('contests');
  const [contestFilter, setContestFilter] = useState('all');
  const [contests, setContests] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loadingContests, setLoadingContests] = useState(false);

  // Modals & notifications
  const [builderConfig, setBuilderConfig] = useState(null); // { contest, initialTeam }
  const [chooseTeamContest, setChooseTeamContest] = useState(null);
  const [previewTeam, setPreviewTeam] = useState(null);
  const [lobbyError, setLobbyError] = useState('');
  const [rpToast, setRpToast] = useState(null);

  // Leaderboard state
  const [lbSport, setLbSport] = useState('Cricket');
  const [lbTab, setLbTab] = useState('ranked');
  const [lbTier, setLbTier] = useState('All');
  const [lbSearch, setLbSearch] = useState('');
  const [lbPage, setLbPage] = useState(1);
  const [friendCode, setFriendCode] = useState('DREAM26');
  const [codeInput, setCodeInput] = useState('DREAM26');
  const [lbData, setLbData] = useState(null);
  const [loadingLb, setLoadingLb] = useState(false);
  const [showTierGuide, setShowTierGuide] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadMatches() {
      setLoadingMatches(true);
      try {
        const all = await fetchMatches();
        if (mounted) setMatches(all);
      } finally {
        if (mounted) setLoadingMatches(false);
      }
    }
    loadMatches();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedMatchId) return;
    let mounted = true;
    setLobbyError('');
    async function loadMatchLobby() {
      setLoadingContests(true);
      try {
        const [cData, tData] = await Promise.all([
          fetchContests(selectedMatchId, contestFilter),
          fetchFantasyTeams(selectedMatchId),
        ]);
        if (!mounted) return;
        setContests(cData);
        setTeams(tData);
      } finally {
        if (mounted) setLoadingContests(false);
      }
    }
    loadMatchLobby();
    return () => {
      mounted = false;
    };
  }, [selectedMatchId, contestFilter]);

  async function loadLeaderboardData(
    sport = lbSport,
    tab = lbTab,
    code = friendCode,
    page = lbPage,
    tier = lbTier,
    search = lbSearch
  ) {
    setLoadingLb(true);
    try {
      const data = await fetchLeaderboard({ sport, tab, code, page, limit: 25, tier, search });
      setLbData(data);
    } finally {
      setLoadingLb(false);
    }
  }

  useEffect(() => {
    if (topTab === 'leaderboard') {
      loadLeaderboardData(lbSport, lbTab, friendCode, lbPage, lbTier, lbSearch);
    }
  }, [topTab, lbSport, lbTab, friendCode, lbPage, lbTier, lbSearch]);

  const selectedMatch = matches.find((m) => m._id === selectedMatchId) || null;
  const isMatchLocked = selectedMatch ? selectedMatch.status !== 'upcoming' : false;

  const visibleMatches = matches.filter((m) => {
    if (m.status !== matchStatusTab) return false;
    if (sportFilter !== 'All' && m.sport !== sportFilter) return false;
    return true;
  });

  function openMatchLobby(matchId) {
    setMatchSubTab('contests');
    setContestFilter('all');
    setTopTab('matches');
    setSearchParams({ matchId });
  }

  function backToMatches() {
    setSearchParams({});
  }

  function handleClickJoinContest(contest) {
    setLobbyError('');
    if (isMatchLocked) return;

    const eligibleTeams = teams.filter((t) => !(t.contestIds || []).includes(contest._id));
    if (teams.length > 0 && eligibleTeams.length > 0) {
      setChooseTeamContest(contest);
    } else {
      setBuilderConfig({ contest, initialTeam: null });
    }
  }

  async function handleJoinUsingTeam(contest, teamId) {
    setLobbyError('');
    try {
      const res = await joinFreeContest(contest._id, {
        matchId: selectedMatchId,
        teamId,
      });
      if (res.team) {
        setTeams((prev) => prev.map((t) => (t._id === res.team._id ? res.team : t)));
      }
      setContests((prev) =>
        prev.map((c) =>
          c._id === contest._id && c.spotsLeft > 0 ? { ...c, spotsLeft: c.spotsLeft - 1 } : c
        )
      );
      setChooseTeamContest(null);
    } catch (err) {
      setLobbyError(err.message || 'Failed to join contest');
      setChooseTeamContest(null);
    }
  }

  async function handleBuilderSave(teamPayload) {
    if (!builderConfig) return;
    const { contest, initialTeam } = builderConfig;

    if (initialTeam) {
      const updated = await updateFantasyTeam(initialTeam._id, teamPayload);
      setTeams((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      setBuilderConfig(null);
      return;
    }

    if (contest) {
      const res = await joinFreeContest(contest._id, {
        matchId: selectedMatchId,
        teamPayload,
      });
      if (res.team) {
        setTeams((prev) => [res.team, ...prev]);
      }
      setContests((prev) =>
        prev.map((c) =>
          c._id === contest._id && c.spotsLeft > 0 ? { ...c, spotsLeft: c.spotsLeft - 1 } : c
        )
      );
      setBuilderConfig(null);
      return;
    }

    const created = await createFantasyTeam({
      matchId: selectedMatchId,
      ...teamPayload,
    });
    setTeams((prev) => [created, ...prev]);
    setBuilderConfig(null);
  }

  async function handleSimulateSettle(contest) {
    setLobbyError('');
    try {
      const res = await simulateContestSettle(contest._id, {
        sport: selectedMatch?.sport || 'Cricket',
        contestType: contest.contestType,
      });
      if (res.rpUpdate) {
        const sign = res.rpUpdate.delta >= 0 ? '+' : '';
        setRpToast({
          message: `Finished Top ${100 - res.percentile}%! ${sign}${res.rpUpdate.delta} RP • Rank: ${res.rpUpdate.tier} ${res.rpUpdate.division}`.trim() +
            (res.rpUpdate.promoted ? ' • PROMOTED! (3-match shield)' : ''),
        });
      } else {
        setRpToast({
          message: `Unranked practice settled (Top ${100 - res.percentile}%) • +25 Career XP, 0 RP risk`,
        });
      }
      setTimeout(() => setRpToast(null), 5000);
    } catch (err) {
      setLobbyError(err.message || 'Failed to simulate result');
    }
  }

  async function handleJoinFriendsCode(e) {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (cleaned.length < 3) return;
    await joinFriendLeague(lbSport, cleaned);
    setFriendCode(cleaned);
    setLbPage(1);
    loadLeaderboardData(lbSport, 'friends', cleaned, 1, lbTier, lbSearch);
  }

  function handleJumpToMyRank() {
    if (!lbData) return;
    setLbTier('All');
    setLbSearch('');
    setLbPage(lbData.myPage || 1);
  }

  // INSIDE SELECTED MATCH: Contests & Team Creation (Upcoming) or Locked Read-Only (Live/Completed)
  if (topTab === 'matches' && selectedMatchId) {
    return (
      <div className="space-y-5">
        {/* Match Lobby Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={backToMatches}
              aria-label="Back to Fantasy Matches"
              className="p-2 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-gray-900">
                {selectedMatch
                  ? `${selectedMatch.teamA.shortName} vs ${selectedMatch.teamB.shortName}`
                  : 'Match Contests'}
              </h1>
              <p className="text-xs text-gray-500">
                {selectedMatch
                  ? `${selectedMatch.sport} • ${selectedMatch.league} • ${selectedMatch.statusText}`
                  : 'Free Ranked & Unranked Contests'}
              </p>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
              isMatchLocked
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            {isMatchLocked ? `${selectedMatch?.status?.toUpperCase()} • LOCKED` : 'OPEN • FREE'}
          </span>
        </div>

        {/* Locked Notice for Live / Completed */}
        {isMatchLocked && (
          <div className="bg-[#2B3038] text-white rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs font-semibold">
            <Lock className="w-4 h-4 text-rose-300 shrink-0" />
            <span>
              Team creation and contest entry are locked because this match is{' '}
              <strong className="text-white">{selectedMatch?.status}</strong>. You can still view your locked lineups and simulate settlement.
            </span>
          </div>
        )}

        {lobbyError && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-2.5 text-xs font-semibold">
            {lobbyError}
          </div>
        )}

        {/* RP / Settlement Toast */}
        {rpToast && (
          <div className="bg-[#2B3038] text-white rounded-xl px-4 py-3 flex items-center justify-between gap-3 shadow-md border border-white/15">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
              <Crown className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>{rpToast.message}</span>
            </div>
            <button type="button" onClick={() => setRpToast(null)} className="text-white/60 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Sub-Tabs inside Match: Contests vs My Teams */}
        <div className="grid grid-cols-2 bg-white p-1 rounded-xl border border-gray-200 shadow-xs">
          <button
            type="button"
            onClick={() => setMatchSubTab('contests')}
            className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              matchSubTab === 'contests'
                ? 'bg-[#E1001A] text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Contests
          </button>
          <button
            type="button"
            onClick={() => setMatchSubTab('teams')}
            className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              matchSubTab === 'teams'
                ? 'bg-[#E1001A] text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            My Teams ({teams.length})
          </button>
        </div>

        {matchSubTab === 'contests' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {[
                  { key: 'all', label: 'All Free' },
                  { key: 'ranked', label: 'Ranked' },
                  { key: 'unranked', label: 'Unranked' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setContestFilter(f.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      contestFilter === f.key
                        ? 'bg-[#2B3038] text-white'
                        : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {!isMatchLocked && selectedMatch && (
                <button
                  type="button"
                  onClick={() => setBuilderConfig({ contest: null, initialTeam: null })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-800 hover:border-gray-300 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#E1001A]" /> Create Team
                </button>
              )}
            </div>

            {loadingContests ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-32 rounded-2xl bg-gray-200 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {contests.map((contest) => {
                  const isRanked = contest.contestType === 'ranked';
                  const filledPct = Math.min(
                    100,
                    Math.max(
                      5,
                      Math.round(((contest.totalSpots - contest.spotsLeft) / contest.totalSpots) * 100)
                    )
                  );
                  const enteredTeams = teams.filter((t) => (t.contestIds || []).includes(contest._id));
                  const joinedCount = enteredTeams.length;
                  const maxReached = joinedCount >= (contest.maxTeams || 1);

                  return (
                    <div
                      key={contest._id}
                      className="bg-white rounded-2xl border border-gray-200/90 p-4 shadow-sm space-y-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                                isRanked
                                  ? 'bg-[#E1001A]/10 text-[#E1001A]'
                                  : 'bg-sky-50 text-sky-700'
                              }`}
                            >
                              {contest.badge}
                            </span>
                            <h3 className="text-sm font-extrabold text-gray-900">
                              {contest.title}
                            </h3>
                          </div>
                          <p className="mt-1.5 text-sm font-extrabold text-gray-800">
                            {contest.rewardLabel}
                          </p>
                        </div>

                        {isMatchLocked ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-100 text-gray-500 text-xs font-bold">
                            <Lock className="w-3.5 h-3.5" /> Locked
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={maxReached}
                            onClick={() => handleClickJoinContest(contest)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                              maxReached
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                                : 'bg-[#00A859] hover:bg-[#00934D] text-white shadow-xs'
                            }`}
                          >
                            {maxReached ? (
                              <span className="inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Joined ({joinedCount}/{contest.maxTeams})
                              </span>
                            ) : joinedCount > 0 ? (
                              `Join Again (${joinedCount}/${contest.maxTeams})`
                            ) : teams.length > 0 ? (
                              'Join Free'
                            ) : (
                              'Pick XI & Join'
                            )}
                          </button>
                        )}
                      </div>

                      <div>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isRanked ? 'bg-[#E1001A]' : 'bg-sky-500'}`}
                            style={{ width: `${filledPct}%` }}
                          />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[11px] font-semibold">
                          <span className={isRanked ? 'text-[#E1001A]' : 'text-sky-700'}>
                            {contest.spotsLeft.toLocaleString()} spots left
                          </span>
                          <span className="text-gray-500">
                            {contest.totalSpots.toLocaleString()} spots
                          </span>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-600 font-medium">
                        <span className="inline-flex items-center gap-1">
                          {isRanked ? (
                            <>
                              <Swords className="w-3.5 h-3.5 text-[#E1001A]" />
                              Affects Rank Points & Tier
                            </>
                          ) : (
                            <>
                              <Shield className="w-3.5 h-3.5 text-sky-600" />
                              Safe Practice • 0 RP Loss
                            </>
                          )}
                        </span>

                        {joinedCount > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleSimulateSettle(contest)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2B3038] hover:bg-[#343A44] text-white text-[10px] font-extrabold cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3" /> Simulate Result
                          </button>
                        ) : (
                          <span>
                            Max {contest.maxTeams} Team{contest.maxTeams > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* MY TEAMS SUB-TAB */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-gray-800">
                {isMatchLocked ? 'Locked Teams' : 'Saved Teams'}
              </h2>
              {!isMatchLocked && selectedMatch && (
                <button
                  type="button"
                  onClick={() => setBuilderConfig({ contest: null, initialTeam: null })}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#E1001A] text-white text-xs font-extrabold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Create Team
                </button>
              )}
            </div>

            {teams.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center space-y-2">
                <p className="text-sm font-bold text-gray-700">
                  {isMatchLocked
                    ? 'You did not enter a team before this match locked.'
                    : 'No teams created for this match yet.'}
                </p>
                {!isMatchLocked && (
                  <p className="text-xs text-gray-500">
                    Pick 11 players from the 30-player match squad to join free contests.
                  </p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {teams.map((t) => {
                  const totalPts = isMatchLocked
                    ? (t.players || []).reduce(
                        (sum, p) => sum + computeDeterministicPts(p, p.name === t.captain, p.name === t.viceCaptain),
                        0
                      )
                    : null;

                  return (
                    <div key={t._id} className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-gray-900">{t.teamName}</span>
                        <div className="flex items-center gap-1.5">
                          {totalPts !== null && (
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-black tabular-nums">
                              {totalPts} Pts
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px] font-bold">
                            {(t.contestIds || []).length} Contests
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2.5 rounded-xl bg-[#E1001A]/5 border border-[#E1001A]/15">
                          <span className="text-[10px] font-black text-[#E1001A] uppercase">Captain (2x)</span>
                          <div className="font-bold text-gray-900 truncate mt-0.5">{t.captain}</div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200">
                          <span className="text-[10px] font-black text-gray-600 uppercase">
                            Vice-Captain (1.5x)
                          </span>
                          <div className="font-bold text-gray-900 truncate mt-0.5">{t.viceCaptain}</div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewTeam(t)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Pitch Preview
                        </button>
                        {!isMatchLocked && (
                          <button
                            type="button"
                            onClick={() => setBuilderConfig({ contest: null, initialTeam: t })}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2B3038] hover:bg-[#343A44] text-white text-xs font-bold cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Choose Saved Team Sheet */}
        {chooseTeamContest && (
          <div
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setChooseTeamContest(null)}
          >
            <div
              className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-[#2A2E35] text-white flex items-center justify-between">
                <div>
                  <div className="text-xs text-white/70">Select Team to Join</div>
                  <div className="text-sm font-extrabold">{chooseTeamContest.title}</div>
                </div>
                <button type="button" onClick={() => setChooseTeamContest(null)} className="p-1.5 rounded-lg bg-white/10">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3.5 sm:p-4 space-y-2.5 max-h-[65dvh] overflow-y-auto">
                {teams
                  .filter((t) => !(t.contestIds || []).includes(chooseTeamContest._id))
                  .map((t) => (
                    <button
                      key={t._id}
                      type="button"
                      onClick={() => handleJoinUsingTeam(chooseTeamContest, t._id)}
                      className="w-full p-3.5 rounded-xl border border-gray-200 hover:border-[#00A859] bg-gray-50 hover:bg-emerald-50/40 text-left flex items-center justify-between gap-2 transition-all cursor-pointer"
                    >
                      <div>
                        <div className="text-sm font-extrabold text-gray-900">{t.teamName}</div>
                        <div className="text-xs text-gray-500">
                          C: {t.captain} • VC: {t.viceCaptain}
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-lg bg-[#00A859] text-white text-xs font-extrabold">
                        Join
                      </span>
                    </button>
                  ))}

                <button
                  type="button"
                  onClick={() => {
                    const c = chooseTeamContest;
                    setChooseTeamContest(null);
                    setBuilderConfig({ contest: c, initialTeam: null });
                  }}
                  className="w-full py-2.5 rounded-xl border border-dashed border-gray-300 text-xs font-extrabold text-[#E1001A] hover:bg-red-50/40 cursor-pointer"
                >
                  + Create New Team for This Contest
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pitch Preview Modal */}
        {previewTeam && selectedMatch && (
          <div
            className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setPreviewTeam(null)}
          >
            <div
              className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3.5 bg-[#2A2E35] text-white flex items-center justify-between">
                <div>
                  <div className="text-xs text-white/70">
                    {selectedMatch.teamA.shortName} vs {selectedMatch.teamB.shortName}
                  </div>
                  <div className="text-sm font-extrabold">{previewTeam.teamName}</div>
                </div>
                <button type="button" onClick={() => setPreviewTeam(null)} className="p-1.5 rounded-lg bg-white/10">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 sm:p-4 max-h-[75dvh] overflow-y-auto">
                <PitchPreviewBoard
                  players={(previewTeam.players || []).map((p) => ({
                    ...p,
                    fantasyPts: isMatchLocked
                      ? computeDeterministicPts(p, p.name === previewTeam.captain, p.name === previewTeam.viceCaptain)
                      : undefined,
                  }))}
                  captain={previewTeam.captain}
                  viceCaptain={previewTeam.viceCaptain}
                  teamAShort={selectedMatch.teamA.shortName}
                  showPoints={isMatchLocked}
                />
              </div>
            </div>
          </div>
        )}

        {builderConfig && selectedMatch && (
          <TeamBuilderModal
            match={selectedMatch}
            contest={builderConfig.contest}
            initialTeam={builderConfig.initialTeam}
            onClose={() => setBuilderConfig(null)}
            onSaveAndJoin={handleBuilderSave}
          />
        )}
      </div>
    );
  }

  // FANTASY MAIN PAGE: Matches List (Upcoming Default | Live | Completed) or Leaderboard
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-amber-500/15 text-amber-600">
            <Trophy className="w-4 h-4" />
          </span>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-gray-900">
              Free Fantasy Arena
            </h1>
            <p className="text-xs text-gray-500">
              Pick an upcoming match to build your XI and join free contests
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold">
          FREE TO PLAY
        </span>
      </div>

      {/* Main 2 Top Tabs: Matches vs Leaderboard */}
      <div className="grid grid-cols-2 bg-white p-1 rounded-xl border border-gray-200 shadow-xs">
        {[
          { key: 'matches', label: 'Matches' },
          { key: 'leaderboard', label: 'Leaderboard' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTopTab(t.key)}
            className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              topTab === t.key
                ? 'bg-[#E1001A] text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {topTab === 'matches' ? (
        <div className="space-y-4">
          {/* Status Tabs: Upcoming (Default) | Live (Locked) | Completed */}
          <div className="grid grid-cols-3 bg-white p-1 rounded-xl border border-gray-200 shadow-xs">
            {[
              { key: 'upcoming', label: 'Upcoming' },
              { key: 'live', label: 'Live (Locked)' },
              { key: 'completed', label: 'Completed' },
            ].map((st) => (
              <button
                key={st.key}
                type="button"
                onClick={() => setMatchStatusTab(st.key)}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  matchStatusTab === st.key
                    ? 'bg-[#2B3038] text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Sport Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {['All', 'Cricket', 'Football', 'Kabaddi'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSportFilter(s)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  sportFilter === s
                    ? 'bg-[#E1001A] text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {loadingMatches ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-36 rounded-2xl bg-gray-200 animate-pulse" />
              ))}
            </div>
          ) : visibleMatches.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500">
              No {matchStatusTab} matches available in {sportFilter}.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleMatches.map((m) => {
                const isLive = m.status === 'live';
                const isUpcoming = m.status === 'upcoming';
                return (
                  <div
                    key={m._id}
                    onClick={() => openMatchLobby(m._id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && openMatchLobby(m._id)}
                    className="bg-white rounded-2xl border border-gray-200/90 shadow-sm hover:shadow-md hover:border-[#E1001A]/40 transition-all cursor-pointer overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-600 truncate">
                        {m.sport} • {m.league}
                      </span>
                      {isLive ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E1001A]/10 text-[#E1001A] text-[10px] font-extrabold shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E1001A] animate-live-dot" />
                          LIVE • LOCKED
                        </span>
                      ) : isUpcoming ? (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
                          {m.startTime}
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full shrink-0">
                          COMPLETED
                        </span>
                      )}
                    </div>

                    <div className="p-3 sm:p-4 flex items-center justify-between gap-2 sm:gap-3">
                      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                        <div
                          className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white text-[11px] sm:text-xs font-black shrink-0"
                          style={{ backgroundColor: m.teamA.color }}
                        >
                          {m.teamA.shortName}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-extrabold text-gray-900 truncate">
                            {m.teamA.name}
                          </div>
                          {m.teamA.score && m.teamA.score !== 'Yet to bat' && (
                            <div className="text-[11px] sm:text-xs font-bold text-gray-600 tabular-nums">
                              {m.teamA.score}
                            </div>
                          )}
                        </div>
                      </div>

                      <span className="text-[10px] sm:text-xs font-black text-gray-400 shrink-0">VS</span>

                      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 text-right">
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-extrabold text-gray-900 truncate">
                            {m.teamB.name}
                          </div>
                          {m.teamB.score && m.teamB.score !== 'Yet to bat' && (
                            <div className="text-[11px] sm:text-xs font-bold text-gray-600 tabular-nums">
                              {m.teamB.score}
                            </div>
                          )}
                        </div>
                        <div
                          className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white text-[11px] sm:text-xs font-black shrink-0"
                          style={{ backgroundColor: m.teamB.color }}
                        >
                          {m.teamB.shortName}
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-2.5 bg-[#FAFAFB] border-t border-gray-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-500 truncate">{m.statusText}</span>
                      <span
                        className={`inline-flex items-center gap-0.5 font-extrabold shrink-0 ${
                          isUpcoming ? 'text-[#00A859]' : 'text-gray-600'
                        }`}
                      >
                        {isUpcoming ? 'Contests & Teams' : 'View Locked Teams'}{' '}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* LEADERBOARD VIEW (200 Users + Search + Tier Filter + Pagination) */
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-4 py-2.5 border border-gray-200 text-xs">
            <span className="font-bold text-gray-700">
              {lbData?.season?.name || 'Season 1'} • {lbData?.totalCount || 200} Ranked Players
            </span>
            <button
              type="button"
              onClick={() => setShowTierGuide(true)}
              className="inline-flex items-center gap-1 font-extrabold text-[#E1001A] hover:underline cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" /> Tier Guide
            </button>
          </div>

          {lbData?.myProfile && (
            <div className="bg-gradient-to-br from-[#2A2E35] to-[#343A44] text-white rounded-2xl p-3.5 sm:p-5 shadow-md space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <TierBadgeEmblem
                    tier={lbData.myProfile.tier}
                    division={lbData.myProfile.division}
                    size="md"
                    showCrown={Boolean(lbData.myProfile.specialTitle)}
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border ${
                          TIER_STYLES[lbData.myProfile.tier] || TIER_STYLES.Bronze
                        }`}
                      >
                        {lbData.myProfile.tierLabel}
                      </span>
                      {lbData.myProfile.specialTitle && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFD600] text-gray-900 text-[10px] font-black uppercase">
                          <Crown className="w-3 h-3" /> {lbData.myProfile.specialTitle}
                        </span>
                      )}
                      {lbData.myProfile.isProvisional && (
                        <span className="px-2 py-0.5 rounded-full bg-white/15 text-white text-[10px] font-bold">
                          Placement {lbData.myProfile.placementCount}/5
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
                      <span className="text-xl sm:text-2xl font-black text-white tabular-nums">
                        {lbData.myProfile.rankPoints} RP
                      </span>
                      <span className="text-xs text-white/70 font-semibold">
                        Rank #{lbData.myProfile.rank} of {lbData.totalCount} in {lbSport}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 sm:gap-1 pt-2 sm:pt-0 border-t border-white/10 sm:border-t-0 text-right">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-white/60">Career Level</div>
                    <div className="text-sm font-black text-white">
                      Lv. {Math.max(1, Math.floor((lbData.myProfile.careerXp || 0) / 500) + 1)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleJumpToMyRank}
                    className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[10px] font-extrabold text-white cursor-pointer"
                  >
                    Jump to #{lbData.myProfile.rank}
                  </button>
                </div>
              </div>

              {lbData.nudge && lbData.nudge.rpNeeded > 0 && (
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-white/80 mb-1">
                    <span>
                      {lbData.nudge.rpNeeded} RP to {lbData.nudge.nextLabel}
                    </span>
                    <span>{lbData.nudge.progressPct}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#E1001A] rounded-full transition-all"
                      style={{ width: `${lbData.nudge.progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                {lbData.rival ? (
                  <span className="text-emerald-300 font-bold">
                    Beat {lbData.rival.displayName} (+{lbData.rival.pointsGap} pts) to climb to #
                    {lbData.rival.rank}
                  </span>
                ) : (
                  <span className="text-emerald-300 font-bold">You hold the #1 spot!</span>
                )}

                <div className="flex items-center gap-3 text-[11px] text-white/75 font-semibold">
                  <span>Top-25%: {lbData.myProfile.top25Rate}%</span>
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-[#E1001A]" /> {lbData.myProfile.currentStreak}d
                  </span>
                  {lbData.myProfile.shieldRemaining > 0 && (
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <Shield className="w-3.5 h-3.5" /> {lbData.myProfile.shieldRemaining}
                    </span>
                  )}
                </div>
              </div>

              {lbData.myProfile.badges?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {lbData.myProfile.badges.map((b) => (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-white/90"
                    >
                      <Award className="w-3 h-3 text-rose-300" /> {b}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Sport Switcher */}
          <div className="flex items-center gap-2">
            {['Cricket', 'Football', 'Kabaddi'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setLbSport(s);
                  setLbPage(1);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  lbSport === s
                    ? 'bg-[#E1001A] text-white shadow-xs'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* 3 Leaderboard Tabs */}
          <div className="grid grid-cols-3 bg-white p-1 rounded-xl border border-gray-200 shadow-xs">
            {[
              { key: 'ranked', label: 'Ranked Ladder' },
              { key: 'weekly', label: 'This Week' },
              { key: 'friends', label: 'Friends' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setLbTab(t.key);
                  setLbPage(1);
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  lbTab === t.key
                    ? 'bg-[#2B3038] text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tier Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {TIER_FILTERS.map((t) => {
              const cnt = lbData?.tierCounts?.[t];
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setLbTier(t);
                    setLbPage(1);
                  }}
                  className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    lbTier === t
                      ? 'bg-[#2B3038] text-white'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {t} {cnt !== undefined ? `(${cnt})` : ''}
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lbSearch}
              onChange={(e) => {
                setLbSearch(e.target.value);
                setLbPage(1);
              }}
              placeholder="Search player by name..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-800 focus:outline-none focus:border-[#E1001A]"
            />
          </div>

          {lbTab === 'friends' && (
            <form onSubmit={handleJoinFriendsCode} className="flex gap-2">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Enter invite code (e.g. DREAM26)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-800 uppercase focus:outline-none focus:border-[#E1001A]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2B3038] text-white text-xs font-extrabold cursor-pointer"
              >
                Join / View
              </button>
            </form>
          )}

          {loadingLb || !lbData ? (
            <div className="space-y-2.5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 rounded-2xl bg-gray-200 animate-pulse" />
              ))}
            </div>
          ) : lbData.standings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500">
              No players match your filter.
            </div>
          ) : (
            <>
              <div className="bg-white rounded-2xl border border-gray-200/90 shadow-sm divide-y divide-gray-100">
                {lbData.standings.map((row) => {
                  const isMe = row.userId === currentUserId;
                  return (
                    <div
                      key={row._id}
                      className={`px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3 ${
                        isMe ? 'bg-amber-50/80' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <span
                          className={`w-7 sm:w-8 text-center text-xs sm:text-sm font-black tabular-nums ${
                            row.rank === 1
                              ? 'text-[#E1001A]'
                              : row.rank <= 3
                                ? 'text-amber-600'
                                : 'text-gray-500'
                          }`}
                        >
                          #{row.rank}
                        </span>

                        <div
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-white text-[11px] sm:text-xs font-black shrink-0"
                          style={{ backgroundColor: row.avatarColor }}
                        >
                          {row.displayName.slice(0, 2).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[13px] sm:text-sm font-extrabold text-gray-900 truncate">
                              {row.displayName}
                            </span>
                            {row.specialTitle && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#FFD600] text-gray-900 text-[9px] font-black uppercase">
                                <Crown className="w-2.5 h-2.5" /> {row.specialTitle}
                              </span>
                            )}
                            {row.isProvisional && (
                              <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 text-[9px] font-bold">
                                Placement {row.placementCount}/5
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[9px] font-black ${
                                TIER_STYLES[row.tier] || TIER_STYLES.Bronze
                              }`}
                            >
                              {row.tierLabel}
                            </span>
                            <span className="text-[11px] text-gray-500 font-medium">
                              {row.cosmeticTitle}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-sm font-black text-gray-900">
                          {lbTab === 'weekly' ? `${row.weeklyPoints} pts` : `${row.rankPoints} RP`}
                        </div>
                        <div className="text-[10px] text-gray-500 font-semibold">
                          Top-25%: {row.top25Rate}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination Controls */}
              {lbData.totalPages > 1 && (
                <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold">
                  <button
                    type="button"
                    disabled={lbData.page <= 1}
                    onClick={() => setLbPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 disabled:opacity-40 text-gray-800 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <span className="text-gray-600">
                    Page {lbData.page} / {lbData.totalPages}{' '}
                    <span className="hidden sm:inline">({lbData.filteredCount} players)</span>
                  </span>
                  <button
                    type="button"
                    disabled={lbData.page >= lbData.totalPages}
                    onClick={() => setLbPage((p) => Math.min(lbData.totalPages, p + 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 disabled:opacity-40 text-gray-800 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Tier Guide Modal */}
      {showTierGuide && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowTierGuide(false)}
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[88dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-[#2A2E35] text-white flex items-center justify-between">
              <span className="text-sm font-extrabold">Fantasy Tier Ladder & Rules</span>
              <button type="button" onClick={() => setShowTierGuide(false)} className="p-1.5 rounded-lg bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 sm:p-5 space-y-2.5 max-h-[75dvh] overflow-y-auto">
              {TIER_LADDER_GUIDE.map((t) => (
                <div key={t.name} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                  <span className={`px-2.5 py-1 rounded-lg text-white text-xs font-black ${t.color}`}>
                    {t.name}
                  </span>
                  <span className="text-xs font-semibold text-gray-700 text-right">{t.req}</span>
                </div>
              ))}
              <p className="text-[11px] text-gray-500 pt-2 leading-relaxed">
                <strong>Guardrails:</strong> First 5 Ranked contests are Placements. Promoting grants a 3-contest Demotion Shield. Bronze never drops below 0 RP, and Unranked contests carry zero RP risk.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
