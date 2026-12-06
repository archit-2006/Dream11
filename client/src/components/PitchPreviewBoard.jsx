export default function PitchPreviewBoard({
  players = [],
  captain = '',
  viceCaptain = '',
  teamAShort = 'TMA',
  showPoints = false,
}) {
  // Group players by role in display order
  const roleOrder = ['WK', 'GK', 'BAT', 'DEF', 'AR', 'MID', 'BOWL', 'FWD', 'RAID'];
  const presentRoles = [...new Set(players.map((p) => p.role))].sort((a, b) => {
    const ia = roleOrder.indexOf(a);
    const ib = roleOrder.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-[#166534] via-[#15803D] to-[#14532D] p-3 sm:p-4 border border-emerald-700/60 shadow-inner space-y-3 sm:space-y-4">
      {/* Subtle pitch markings */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-white/15 pointer-events-none" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-white/15 pointer-events-none" />

      {players.length === 0 ? (
        <div className="py-12 text-center text-xs font-semibold text-white/75">
          Select players to preview your lineup on the pitch.
        </div>
      ) : (
        presentRoles.map((role) => {
          const group = players.filter((p) => p.role === role);
          return (
            <div key={role} className="relative z-10 space-y-1.5">
              <div className="text-center text-[10px] font-black uppercase tracking-widest text-white/70">
                {role}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
                {group.map((p) => {
                  const isC = p.name === captain;
                  const isVC = p.name === viceCaptain;
                  const isTeamA = p.teamShort === teamAShort;
                  const shortLabel = p.name.replace(/\s*\([^)]+\)$/, '');

                  return (
                    <div key={p.name} className="relative flex flex-col items-center w-[66px] sm:w-20">
                      {isC && (
                        <span className="absolute -top-1.5 right-1 z-20 px-1.5 py-0.5 rounded-full bg-[#E1001A] text-white text-[9px] font-black border border-white">
                          C
                        </span>
                      )}
                      {isVC && (
                        <span className="absolute -top-1.5 right-1 z-20 px-1.5 py-0.5 rounded-full bg-[#2B3038] text-white text-[9px] font-black border border-white">
                          VC
                        </span>
                      )}

                      <div
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[10px] font-black shadow-md border-2 ${
                          isTeamA
                            ? 'bg-white text-gray-900 border-gray-200'
                            : 'bg-[#2B3038] text-white border-white/60'
                        }`}
                      >
                        {p.teamShort}
                      </div>

                      <div
                        className={`mt-1 px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold truncate max-w-full shadow-xs ${
                          isTeamA ? 'bg-white text-gray-900' : 'bg-[#23272F] text-white'
                        }`}
                      >
                        {shortLabel}
                      </div>

                      <span className="text-[9px] font-bold text-white/85 mt-0.5 tabular-nums">
                        {showPoints && p.fantasyPts !== undefined
                          ? `${p.fantasyPts} pts`
                          : `${p.credits} Cr`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
