import { useEffect, useMemo, useState } from 'react';
import { X, Check, ArrowRight, ArrowLeft, Search, Eye } from 'lucide-react';
import { fetchMatchSquad } from '../services/api';
import PitchPreviewBoard from './PitchPreviewBoard';

export default function TeamBuilderModal({
  match,
  contest,
  initialTeam = null,
  onClose,
  onSaveAndJoin,
}) {
  const [squadData, setSquadData] = useState(null);
  const [loadingSquad, setLoadingSquad] = useState(true);
  const [squadError, setSquadError] = useState('');

  const [step, setStep] = useState(1); // 1: Pick 11, 2: Captain & VC
  const [showPitch, setShowPitch] = useState(false);
  const [activeRole, setActiveRole] = useState('');
  const [teamFilter, setTeamFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const [selected, setSelected] = useState(() => initialTeam?.players || []);
  const [captain, setCaptain] = useState(() => initialTeam?.captain || '');
  const [viceCaptain, setViceCaptain] = useState(() => initialTeam?.viceCaptain || '');
  const [teamName, setTeamName] = useState(() => initialTeam?.teamName || 'Dream XI');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadSquad() {
      setLoadingSquad(true);
      setSquadError('');
      try {
        const data = await fetchMatchSquad(match._id);
        if (!mounted) return;
        setSquadData(data);
        const roleKeys = Object.keys(data.rules?.roles || {});
        setActiveRole(roleKeys[0] || '');
      } catch (err) {
        if (mounted) setSquadError(err.message || 'Failed to load squad');
      } finally {
        if (mounted) setLoadingSquad(false);
      }
    }
    loadSquad();
    return () => {
      mounted = false;
    };
  }, [match._id]);

  const players = squadData?.players || [];
  const rules = squadData?.rules || { totalPlayers: 11, maxCredits: 100, maxPerTeam: 7, roles: {} };
  const roles = useMemo(() => Object.keys(rules.roles || {}), [rules]);
  const teamA = squadData?.teamA || match.teamA.shortName;
  const teamB = squadData?.teamB || match.teamB.shortName;

  const creditsUsed = Number(selected.reduce((sum, p) => sum + Number(p.credits), 0).toFixed(1));
  const creditsLeft = Number((rules.maxCredits - creditsUsed).toFixed(1));
  const teamACount = selected.filter((p) => p.teamShort === teamA).length;
  const teamBCount = selected.filter((p) => p.teamShort === teamB).length;

  const validationIssue = useMemo(() => {
    if (selected.length !== 11) {
      return `Pick ${11 - selected.length} more player${11 - selected.length === 1 ? '' : 's'} (11 required)`;
    }
    if (teamACount > rules.maxPerTeam || teamBCount > rules.maxPerTeam) {
      return `Max ${rules.maxPerTeam} players allowed from one team`;
    }
    for (const [role, bounds] of Object.entries(rules.roles || {})) {
      const cnt = selected.filter((p) => p.role === role).length;
      if (cnt < bounds.min) {
        return `Need at least ${bounds.min} ${role} (currently ${cnt})`;
      }
      if (cnt > bounds.max) {
        return `Max ${bounds.max} ${role} allowed (currently ${cnt})`;
      }
    }
    if (creditsUsed > rules.maxCredits) {
      return `Credits exceeded (${creditsUsed}/${rules.maxCredits})`;
    }
    return '';
  }, [selected, teamACount, teamBCount, rules, creditsUsed]);

  function togglePlayer(player) {
    setSubmitError('');
    const exists = selected.some((p) => p.name === player.name);
    if (exists) {
      setSelected((prev) => prev.filter((p) => p.name !== player.name));
      if (captain === player.name) setCaptain('');
      if (viceCaptain === player.name) setViceCaptain('');
      return;
    }
    if (selected.length >= 11) return;
    if (creditsUsed + player.credits > rules.maxCredits) return;

    const currentTeamCount = selected.filter((p) => p.teamShort === player.teamShort).length;
    if (currentTeamCount >= rules.maxPerTeam) return;

    const roleMax = rules.roles?.[player.role]?.max ?? 11;
    const currentRoleCount = selected.filter((p) => p.role === player.role).length;
    if (currentRoleCount >= roleMax) return;

    setSelected((prev) => [...prev, player]);
  }

  function handleAutoFill() {
    if (players.length === 0) return;
    setSubmitError('');
    const sorted = [...players].sort((a, b) => b.pts - a.pts);
    const picked = [];
    const roleCounts = {};
    const teamCounts = {};
    let cr = 0;

    // 1. Satisfy minimum role requirements first (using cheapest high-pt options)
    for (const [role, bounds] of Object.entries(rules.roles || {})) {
      const candidates = sorted.filter((p) => p.role === role);
      for (const p of candidates) {
        if ((roleCounts[role] || 0) >= bounds.min) break;
        if (picked.some((x) => x.name === p.name)) continue;
        if ((teamCounts[p.teamShort] || 0) >= rules.maxPerTeam) continue;
        if (cr + p.credits > rules.maxCredits) continue;
        picked.push(p);
        roleCounts[role] = (roleCounts[role] || 0) + 1;
        teamCounts[p.teamShort] = (teamCounts[p.teamShort] || 0) + 1;
        cr += p.credits;
      }
    }

    // 2. Fill remaining spots up to 11 respecting maxPerTeam, roleMax, and 100 credits
    for (const p of sorted) {
      if (picked.length >= 11) break;
      if (picked.some((x) => x.name === p.name)) continue;
      const roleMax = rules.roles?.[p.role]?.max ?? 11;
      if ((roleCounts[p.role] || 0) >= roleMax) continue;
      if ((teamCounts[p.teamShort] || 0) >= rules.maxPerTeam) continue;
      if (cr + p.credits > rules.maxCredits) continue;
      picked.push(p);
      roleCounts[p.role] = (roleCounts[p.role] || 0) + 1;
      teamCounts[p.teamShort] = (teamCounts[p.teamShort] || 0) + 1;
      cr += p.credits;
    }

    setSelected(picked);
    if (picked[0]) setCaptain(picked[0].name);
    if (picked[1]) setViceCaptain(picked[1].name);
  }

  async function handleFinish() {
    if (validationIssue || !captain || !viceCaptain) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await onSaveAndJoin({
        teamName: teamName.trim() || 'Dream XI',
        players: selected.map(({ name, teamShort, role, credits }) => ({
          name,
          teamShort,
          role,
          credits,
        })),
        captain,
        viceCaptain,
      });
    } catch (err) {
      setSubmitError(err.message || 'Failed to save team');
    } finally {
      setSubmitting(false);
    }
  }

  const filteredPlayers = players.filter((p) => {
    if (activeRole && p.role !== activeRole) return false;
    if (teamFilter !== 'ALL' && p.teamShort !== teamFilter) return false;
    if (search.trim() && !p.name.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden h-[92dvh] sm:h-auto sm:max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-4 py-3.5 bg-[#2A2E35] text-white flex items-center justify-between gap-2">
          <div>
            <div className="text-xs text-white/70 font-semibold">
              {teamA} vs {teamB} • {initialTeam ? 'Edit Team' : contest?.title || 'Create Team'}
            </div>
            <div className="text-sm font-extrabold">
              {step === 1
                ? `Pick 11 from ${players.length || 30} Players`
                : 'Select Captain (2x) & Vice-Captain (1.5x)'}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowPitch((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                showPitch ? 'bg-[#FFD600] text-gray-900' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              {showPitch ? 'List' : 'Pitch'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Team Builder"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Status & Team Split Bar */}
        <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-gray-900">
              <span className="text-[#E1001A]">{selected.length}</span>/11
            </span>
            <span className="font-bold text-gray-700 bg-white px-2 py-0.5 rounded border border-gray-200 tabular-nums">
              {teamA} {teamACount} : {teamBCount} {teamB}
            </span>
            <span className="font-bold text-gray-600 tabular-nums">
              Cr: <span className="text-emerald-700">{creditsLeft}</span>
            </span>
          </div>

          {step === 1 && !showPitch && (
            <button
              type="button"
              onClick={handleAutoFill}
              disabled={loadingSquad}
              className="px-2.5 py-1 rounded-lg bg-[#2B3038] text-white text-[11px] font-bold hover:bg-[#343A44] cursor-pointer"
            >
              Auto-Pick 11
            </button>
          )}
        </div>

        {loadingSquad ? (
          <div className="p-6 space-y-3 flex-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : squadError ? (
          <div className="p-6 text-center text-sm text-red-600 font-semibold">{squadError}</div>
        ) : showPitch ? (
          <div className="p-4 overflow-y-auto flex-1">
            <PitchPreviewBoard
              players={selected}
              captain={captain}
              viceCaptain={viceCaptain}
              teamAShort={teamA}
            />
          </div>
        ) : step === 1 ? (
          <>
            {/* Role Filter Tabs with Min-Max Rules */}
            <div className="px-4 pt-3 flex gap-2 overflow-x-auto no-scrollbar">
              {roles.map((r) => {
                const count = selected.filter((p) => p.role === r).length;
                const bounds = rules.roles?.[r];
                const met = bounds ? count >= bounds.min && count <= bounds.max : true;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setActiveRole(r)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      activeRole === r
                        ? 'bg-[#E1001A] text-white'
                        : met
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {r} ({count}) {bounds ? `• ${bounds.min}-${bounds.max}` : ''}
                  </button>
                );
              })}
            </div>

            {/* Team Filter & Search */}
            <div className="px-3 sm:px-4 pt-2.5 flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="flex items-center gap-1 shrink-0">
                {['ALL', teamA, teamB].map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTeamFilter(tf)}
                    className={`px-2.5 py-1.5 sm:py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      teamFilter === tf
                        ? 'bg-[#2B3038] text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {tf === 'ALL' ? `All (${players.length})` : tf}
                  </button>
                ))}
              </div>
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search player..."
                  className="w-full pl-8 pr-2.5 py-1.5 sm:py-1 rounded-lg border border-gray-200 text-sm sm:text-xs font-medium text-gray-800 focus:outline-none focus:border-[#E1001A]"
                />
              </div>
            </div>

            {/* Player List */}
            <div className="p-3 sm:p-4 overflow-y-auto divide-y divide-gray-100 flex-1">
              {filteredPlayers.map((player) => {
                const isPicked = selected.some((p) => p.name === player.name);
                const teamCount = selected.filter((p) => p.teamShort === player.teamShort).length;
                const roleCount = selected.filter((p) => p.role === player.role).length;
                const roleMax = rules.roles?.[player.role]?.max ?? 11;
                const disabled =
                  !isPicked &&
                  (selected.length >= 11 ||
                    creditsUsed + player.credits > rules.maxCredits ||
                    teamCount >= rules.maxPerTeam ||
                    roleCount >= roleMax);

                return (
                  <div
                    key={player.name}
                    onClick={() => !disabled && togglePlayer(player)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && !disabled && togglePlayer(player)}
                    className={`py-2.5 flex items-center justify-between gap-3 ${
                      disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] sm:text-sm font-bold text-gray-900 truncate">{player.name}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                            player.lineupStatus === 'Playing XI'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {player.lineupStatus}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-500">
                        {player.teamShort} • {player.role} • {player.pts} pts • Sel {player.selBy}%
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-extrabold text-gray-800 tabular-nums">
                        {player.credits} Cr
                      </span>
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center border ${
                          isPicked
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-gray-300 text-gray-400'
                        }`}
                      >
                        {isPicked ? <Check className="w-4 h-4" /> : '+'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-4 pt-3 pb-5 sm:pb-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-gray-600 truncate">
                {validationIssue || 'Squad balanced & ready!'}
              </span>
              <button
                type="button"
                disabled={Boolean(validationIssue)}
                onClick={() => setStep(2)}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00A859] disabled:bg-gray-300 text-white text-xs font-extrabold cursor-pointer disabled:cursor-not-allowed"
              >
                Next: C & VC <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="p-4 overflow-y-auto space-y-3 flex-1">
              {submitError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {submitError}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Team Name
                </label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-base sm:text-sm font-bold text-gray-900 focus:outline-none focus:border-[#E1001A]"
                />
              </div>

              <div className="divide-y divide-gray-100">
                {selected.map((p) => (
                  <div key={p.name} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-gray-900">{p.name}</div>
                      <div className="text-[11px] text-gray-500">
                        {p.teamShort} • {p.role}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCaptain(p.name);
                          if (viceCaptain === p.name) setViceCaptain('');
                        }}
                        className={`w-9 h-8 rounded-lg text-xs font-black border cursor-pointer ${
                          captain === p.name
                            ? 'bg-[#E1001A] text-white border-[#E1001A]'
                            : 'bg-white text-gray-600 border-gray-200'
                        }`}
                      >
                        C
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setViceCaptain(p.name);
                          if (captain === p.name) setCaptain('');
                        }}
                        className={`w-9 h-8 rounded-lg text-xs font-black border cursor-pointer ${
                          viceCaptain === p.name
                            ? 'bg-[#2B3038] text-white border-[#2B3038]'
                            : 'bg-white text-gray-600 border-gray-200'
                        }`}
                      >
                        VC
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-4 pt-4 pb-5 sm:pb-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>

              <button
                type="button"
                disabled={!captain || !viceCaptain || submitting}
                onClick={handleFinish}
                className="px-5 py-2.5 rounded-xl bg-[#00A859] disabled:bg-gray-300 text-white text-xs font-extrabold cursor-pointer disabled:cursor-not-allowed"
              >
                {submitting
                  ? 'Saving...'
                  : initialTeam
                    ? 'Save Changes'
                    : contest
                      ? 'Save & Join Free Contest'
                      : 'Save Fantasy Team'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
