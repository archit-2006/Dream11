import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function LiveScoreCard({ match, fullWidth = false }) {
  const navigate = useNavigate();
  const isLive = match.status === 'live';

  const targetUrl = isLive
    ? `/matches?sport=${encodeURIComponent(match.sport)}&matchId=${match._id}`
    : `/fantasy?matchId=${match._id}`;

  return (
    <div
      onClick={() => navigate(targetUrl)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(targetUrl)}
      className={`${
        fullWidth ? 'w-full' : 'snap-start shrink-0 w-[82vw] max-w-[310px] sm:w-[320px]'
      } bg-white rounded-2xl border border-gray-200/90 shadow-sm hover:shadow-md hover:border-[#E1001A]/40 transition-all cursor-pointer overflow-hidden`}
    >
      {/* Top strip */}
      <div className="px-3 sm:px-3.5 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-600 truncate">
          {match.sport} • {match.league}
        </span>

        {isLive ? (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E1001A]/10 text-[#E1001A] text-[10px] font-extrabold tracking-wide shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E1001A] animate-live-dot" />
            LIVE
          </span>
        ) : (
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
            {match.startTime}
          </span>
        )}
      </div>

      {/* Teams & Scores */}
      <div className="px-3 sm:px-3.5 py-2.5 sm:py-3 space-y-2">
        {[match.teamA, match.teamB].map((team, index) => (
          <div key={index} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white text-[10px] sm:text-[11px] font-black shadow-inner shrink-0"
                style={{ backgroundColor: team.color || '#E1001A' }}
              >
                {team.shortName}
              </div>
              <span className="text-[13px] sm:text-sm font-bold text-gray-900 truncate">
                {team.name}
              </span>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[13px] sm:text-sm font-extrabold text-gray-900 tabular-nums">
                {team.score || '—'}
              </span>
              {team.overs && (
                <span className="ml-1 text-[10px] sm:text-[11px] font-medium text-gray-500 tabular-nums">
                  ({team.overs})
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer status */}
      <div className="px-3 sm:px-3.5 py-2 bg-[#FAFAFB] border-t border-gray-100 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#E1001A] truncate">
          {match.statusText}
        </span>
        <span className="inline-flex items-center text-[11px] font-bold text-gray-600 shrink-0">
          {isLive ? 'Scoreboard' : 'Fantasy'} <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
}
