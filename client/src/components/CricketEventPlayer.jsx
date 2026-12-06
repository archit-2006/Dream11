import { useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, X, Sparkles } from 'lucide-react';

function GroundScene({ spec }) {
  const W = 360;
  const H = 360;
  const toX = (n) => n * W;
  const toY = (n) => n * H;

  const startX = toX(spec.ballPath.start[0]);
  const startY = toY(spec.ballPath.start[1]);
  const bounceX = toX(spec.ballPath.bounce[0]);
  const bounceY = toY(spec.ballPath.bounce[1]);
  const batX = 180;
  const batY = 268;
  const endX = toX(spec.ballPath.end[0]);
  const endY = toY(spec.ballPath.end[1]);

  const isSix = spec.eventType === 'SIX';
  const isFour = spec.eventType === 'FOUR';
  const isCaught = spec.dismissalMode === 'caught';
  const isCloseCatch =
    isCaught && (spec.catchZone === 'keeper' || spec.catchZone === 'slip' || spec.catchZone === 'bowler');

  const deliveryPath = `M ${startX} ${startY} L ${bounceX} ${bounceY} L ${batX} ${batY}`;
  const shotPath = isSix
    ? `M ${batX} ${batY} Q ${(batX + endX) / 2} ${Math.min(batY, endY) - 65} ${endX} ${endY}`
    : isCaught && !isCloseCatch
      ? `M ${batX} ${batY} Q ${(batX + endX) / 2} ${Math.min(batY, endY) - 38} ${endX} ${endY}`
      : `M ${batX} ${batY} L ${endX} ${endY}`;

  // Intermediate bounce points for FOUR
  const bounceCount = isFour ? Math.max(0, Math.min(3, spec.bounces ?? 1)) : 0;
  const bounceMarkers = Array.from({ length: bounceCount }, (_, i) => {
    const t = (i + 1) / (bounceCount + 1);
    return {
      x: batX + (endX - batX) * t,
      y: batY + (endY - batY) * t,
      delay: 0.85 + t * 0.85,
    };
  });

  // Fielder position for caught wickets
  const fEndX = spec.fielderPos ? toX(spec.fielderPos[0]) : endX;
  const fEndY = spec.fielderPos ? toY(spec.fielderPos[1]) : endY;
  const fStartX = fEndX + (fEndX > 180 ? 18 : -18);
  const fStartY = fEndY + (fEndY > 180 ? -14 : 14);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-full rounded-2xl shadow-inner border border-white/10"
    >
      <defs>
        <radialGradient id="groundGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E7E34" />
          <stop offset="75%" stopColor="#166534" />
          <stop offset="100%" stopColor="#0F4C25" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#groundGrad)" />

      {/* Boundary Rope */}
      <circle
        cx={W / 2}
        cy={H / 2}
        r={162}
        fill="none"
        stroke={isSix || isFour || spec.catchZone === 'boundary' ? '#FFFFFF' : '#FFFFFF'}
        strokeOpacity={isSix || isFour || spec.catchZone === 'boundary' ? '0.85' : '0.48'}
        strokeWidth={isSix || isFour || spec.catchZone === 'boundary' ? '3' : '2.2'}
        strokeDasharray="6 4"
      />

      {/* 30-yard Inner Circle */}
      <circle
        cx={W / 2}
        cy={H / 2}
        r={96}
        fill="none"
        stroke={spec.catchZone === 'inner_circle' ? '#38BDF8' : '#FFFFFF'}
        strokeOpacity={spec.catchZone === 'inner_circle' ? '0.7' : '0.24'}
        strokeWidth={spec.catchZone === 'inner_circle' ? '2.2' : '1.5'}
        strokeDasharray={spec.catchZone === 'inner_circle' ? '4 3' : '0'}
      />

      {/* 22-Yard Pitch */}
      <rect
        x={160}
        y={74}
        width={40}
        height={212}
        rx={4}
        fill="#D6B588"
        stroke="#B89362"
        strokeWidth="1.5"
      />
      <line x1={154} y1={90} x2={206} y2={90} stroke="#FFFFFF" strokeWidth="1.5" />
      <line x1={154} y1={270} x2={206} y2={270} stroke="#FFFFFF" strokeWidth="1.5" />

      {/* Stumps */}
      <g fill="#FACC15">
        <rect x={175} y={84} width="2" height="7" rx="1" />
        <rect x={179} y={84} width="2" height="7" rx="1" />
        <rect x={183} y={84} width="2" height="7" rx="1" />
        <rect x={175} y={269} width="2.2" height="8" rx="1" />
        <rect x={179} y={269} width="2.2" height="8" rx="1" />
        <rect x={183} y={269} width="2.2" height="8" rx="1" />
      </g>

      {/* Static Wicketkeeper Marker behind stumps (unless animated WK catch takes over) */}
      {!(isCaught && spec.catchZone === 'keeper') && (
        <g opacity="0.65">
          <circle cx={180} cy={292} r={5.5} fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="1.4" />
          <text x={180} y={305} textAnchor="middle" fontSize="7" fontWeight="800" fill="#FFFFFF">
            WK
          </text>
        </g>
      )}

      {/* Delivery Trace */}
      <motion.path
        d={deliveryPath}
        fill="none"
        stroke="#FDE047"
        strokeWidth="2.2"
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 0.9 }}
        transition={{ duration: 0.75, ease: 'easeIn' }}
      />

      {/* Pitch Bounce Ripple */}
      <motion.circle
        cx={bounceX}
        cy={bounceY}
        r={4}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: [0.3, 2.2, 0], opacity: [0, 0.9, 0] }}
        transition={{ delay: 0.52, duration: 0.5 }}
      />

      {/* Shot Trajectory */}
      <motion.path
        d={shotPath}
        fill="none"
        stroke={isSix ? '#FF3B5C' : isFour ? '#34D399' : '#FACC15'}
        strokeWidth={isSix ? '3.5' : '2.8'}
        strokeDasharray={isSix ? '0' : '6 3'}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ delay: 0.8, duration: 1.0, ease: 'easeOut' }}
      />

      {/* Outfield Bounce Ripples for FOUR */}
      {bounceMarkers.map((bm, i) => (
        <motion.circle
          key={i}
          cx={bm.x}
          cy={bm.y}
          r={5}
          fill="none"
          stroke="#34D399"
          strokeWidth="2"
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: [0.2, 2.4, 0], opacity: [0, 0.95, 0] }}
          transition={{ delay: bm.delay, duration: 0.55 }}
        />
      ))}

      {/* Fielder Dot + Zone Label + Catch Pulse for Caught Wickets */}
      {isCaught && (
        <>
          <motion.circle
            r={8.5}
            fill={spec.catchZone === 'keeper' ? '#0EA5E9' : '#38BDF8'}
            stroke="#FFFFFF"
            strokeWidth="2"
            initial={{ cx: isCloseCatch ? fEndX : fStartX, cy: isCloseCatch ? fEndY : fStartY }}
            animate={{ cx: fEndX, cy: fEndY }}
            transition={{ delay: 0.75, duration: 0.95, ease: 'easeOut' }}
          />
          {spec.fielderPositionName && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.95, duration: 0.3 }}
            >
              <rect
                x={Math.min(282, Math.max(8, fEndX - 38))}
                y={Math.min(336, fEndY + 12)}
                width={76}
                height={15}
                rx={4}
                fill="#1E293B"
                fillOpacity="0.88"
              />
              <text
                x={Math.min(320, Math.max(46, fEndX))}
                y={Math.min(346, fEndY + 22)}
                textAnchor="middle"
                fontSize="7.5"
                fontWeight="800"
                fill="#FFFFFF"
              >
                {spec.fielderPositionName.slice(0, 14)}
              </text>
            </motion.g>
          )}
          <motion.circle
            cx={fEndX}
            cy={fEndY}
            r={12}
            fill="none"
            stroke="#FFD600"
            strokeWidth="2.5"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.6, 2.2, 0], opacity: [0, 1, 0] }}
            transition={{ delay: 1.7, duration: 0.6 }}
          />
        </>
      )}

      {/* Boundary Impact Ripple */}
      {(isSix || isFour) && (
        <motion.circle
          cx={endX}
          cy={endY}
          r={10}
          fill="none"
          stroke={isSix ? '#FFD600' : '#34D399'}
          strokeWidth="2.5"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 2.4, 0], opacity: [0, 1, 0] }}
          transition={{ delay: 1.75, duration: 0.65 }}
        />
      )}

      {/* Animated Cricket Ball */}
      <motion.circle
        r={isSix ? 6.5 : 5.5}
        fill="#FFFFFF"
        stroke="#E1001A"
        strokeWidth="2"
        initial={{ cx: startX, cy: startY, scale: 1 }}
        animate={{
          cx: [startX, bounceX, batX, endX],
          cy: [startY, bounceY, batY, endY],
          scale: isSix || isCaught ? [1, 0.95, 1, 1.5, 1] : [1, 0.95, 1, 1],
        }}
        transition={{
          duration: 1.85,
          times: [0, 0.28, 0.43, 1],
          ease: 'easeInOut',
        }}
      />
    </svg>
  );
}

function PitchCloseupScene({ spec }) {
  const W = 360;
  const H = 360;

  // Map pitchLine & pitchLength to zoomed pitch coordinates
  const lineXMap = {
    outside_off: 215,
    off: 196,
    middle: 180,
    leg: 164,
    outside_leg: 145,
  };
  const lengthYMap = {
    short: 120,
    good: 175,
    full: 222,
    yorker: 262,
  };

  const pitchX = lineXMap[spec.pitchLine] ?? 180;
  const pitchY = lengthYMap[spec.pitchLength] ?? 175;
  const startX = spec.pitchLine === 'outside_off' ? 205 : 178;
  const startY = 38;

  const isReview = spec.eventType === 'REVIEW';
  const isLbw = spec.dismissalMode === 'lbw' || isReview;
  const isStumped = spec.dismissalMode === 'stumped';

  const padX = spec.impactLine === 'outside_off' ? 198 : spec.impactLine === 'outside_leg' ? 162 : 180;
  const padY = 252;
  const stumpY = 286;

  // Projected end X for DRS ball tracker
  const projEndX =
    spec.wicketsProjection === 'missing'
      ? spec.pitchLine === 'outside_leg'
        ? 144
        : 216
      : spec.wicketsProjection === 'umpires_call'
        ? 194
        : 180;

  const targetX = isLbw ? padX : 180;
  const targetY = isLbw ? padY : isStumped ? 286 : 284;

  return (
    <div className="relative w-full h-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-full rounded-2xl shadow-inner border border-white/10"
      >
        <defs>
          <linearGradient id="pitchZoomGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14532D" />
            <stop offset="100%" stopColor="#0F3D22" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#pitchZoomGrad)" />

        {/* Zoomed 22-Yard Pitch Strip */}
        <rect
          x={105}
          y={20}
          width={150}
          height={310}
          rx={8}
          fill="#D6B588"
          stroke="#B89362"
          strokeWidth="2"
        />

        {/* Length Zone Guides */}
        <line x1={105} y1={135} x2={255} y2={135} stroke="#FFFFFF" strokeOpacity="0.2" strokeDasharray="4 4" />
        <line x1={105} y1={205} x2={255} y2={205} stroke="#FFFFFF" strokeOpacity="0.2" strokeDasharray="4 4" />

        {/* Popping Crease & Stump Line */}
        <line x1={85} y1={258} x2={275} y2={258} stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1={95} y1={290} x2={265} y2={290} stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" />

        {/* Hawk-Eye Stump Zone Corridor (for LBW / Review) */}
        {isLbw && (
          <rect
            x={163}
            y={40}
            width={34}
            height={250}
            fill="#EF4444"
            fillOpacity="0.12"
            stroke="#EF4444"
            strokeOpacity="0.3"
            strokeDasharray="3 3"
          />
        )}

        {/* Batter Pads / Foot Indicator */}
        {isLbw && (
          <g>
            <rect
              x={padX - 14}
              y={padY - 14}
              width={28}
              height={22}
              rx={5}
              fill="#F8FAFC"
              fillOpacity="0.88"
              stroke="#64748B"
              strokeWidth="1.5"
            />
            <text
              x={padX}
              y={padY + 1}
              textAnchor="middle"
              fontSize="8"
              fontWeight="800"
              fill="#1E293B"
            >
              PAD
            </text>
          </g>
        )}

        {isStumped && (
          <g>
            <circle cx={196} cy={234} r={7} fill="#F8FAFC" stroke="#E1001A" strokeWidth="2" />
            <text x={208} y={237} fontSize="8" fontWeight="800" fill="#1E293B">
              OUT OF CREASE
            </text>
          </g>
        )}

        {/* 3 Vertical Stumps + Bails */}
        {[168, 180, 192].map((sx, idx) => (
          <motion.rect
            key={sx}
            x={sx - 2}
            y={266}
            width={4}
            height={26}
            rx={1.5}
            fill="#FACC15"
            stroke="#A16207"
            strokeWidth="0.8"
            initial={{ rotate: 0, x: 0, y: 0 }}
            animate={
              spec.stumpHit
                ? {
                    rotate: idx === 0 ? -32 : idx === 2 ? 36 : 14,
                    x: idx === 0 ? -12 : idx === 2 ? 14 : 4,
                    y: [0, 0, -6, 6],
                  }
                : { rotate: 0 }
            }
            transition={{ delay: 1.0, duration: 0.6 }}
          />
        ))}

        {/* Flying Bails on Stump Hit */}
        {spec.stumpHit && (
          <motion.rect
            x={170}
            y={263}
            width={20}
            height={3}
            rx={1}
            fill="#FDE047"
            initial={{ y: 0, rotate: 0, opacity: 1 }}
            animate={{ y: -22, x: 16, rotate: 140, opacity: 0 }}
            transition={{ delay: 1.05, duration: 0.7 }}
          />
        )}

        {/* Pitching Mat Marker */}
        <motion.circle
          cx={pitchX}
          cy={pitchY}
          r={8}
          fill={isReview ? '#3B82F6' : '#E1001A'}
          fillOpacity="0.35"
          stroke="#FFFFFF"
          strokeWidth="2"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.3, 1], opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.45 }}
        />

        {/* Actual Delivery Path */}
        <motion.path
          d={`M ${startX} ${startY} L ${pitchX} ${pitchY} L ${targetX} ${targetY}`}
          fill="none"
          stroke={isReview ? '#60A5FA' : '#FDE047'}
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.05, ease: 'easeInOut' }}
        />

        {/* Pad Impact Ring */}
        {isLbw && (
          <motion.circle
            cx={padX}
            cy={padY}
            r={8}
            fill="none"
            stroke="#F97316"
            strokeWidth="2.5"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: [0.3, 2, 0], opacity: [0, 1, 0] }}
            transition={{ delay: 1.0, duration: 0.6 }}
          />
        )}

        {/* Hawk-Eye Ball Tracker Projection (LBW / Review) */}
        {isLbw && (
          <motion.path
            d={`M ${padX} ${padY} L ${projEndX} ${stumpY + 4}`}
            fill="none"
            stroke={spec.wicketsProjection === 'missing' ? '#94A3B8' : '#EF4444'}
            strokeWidth="3.5"
            strokeDasharray="5 4"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: 1.15, duration: 0.75, ease: 'easeOut' }}
          />
        )}

        {/* Animated Ball */}
        <motion.circle
          r={6}
          fill="#FFFFFF"
          stroke="#E1001A"
          strokeWidth="2"
          initial={{ cx: startX, cy: startY }}
          animate={{
            cx: [startX, pitchX, targetX],
            cy: [startY, pitchY, targetY],
          }}
          transition={{ duration: 1.05, times: [0, 0.52, 1], ease: 'easeInOut' }}
        />
      </svg>

      {/* DRS Ball-Tracker Decision Badges */}
      {isLbw && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.35, duration: 0.35 }}
          className="absolute top-3 inset-x-3 grid grid-cols-3 gap-1.5 text-center"
        >
          <div className="bg-black/75 backdrop-blur-xs rounded-lg px-2 py-1.5 border border-white/10">
            <div className="text-[9px] text-white/60 font-bold uppercase">Pitching</div>
            <div className="text-[10px] font-black text-emerald-400 uppercase">
              {spec.pitchLine === 'outside_leg' ? 'Outside Leg' : 'In Line'}
            </div>
          </div>
          <div className="bg-black/75 backdrop-blur-xs rounded-lg px-2 py-1.5 border border-white/10">
            <div className="text-[9px] text-white/60 font-bold uppercase">Impact</div>
            <div className="text-[10px] font-black text-emerald-400 uppercase">
              {spec.impactLine.replace('_', ' ')}
            </div>
          </div>
          <div className="bg-black/75 backdrop-blur-xs rounded-lg px-2 py-1.5 border border-white/10">
            <div className="text-[9px] text-white/60 font-bold uppercase">Wickets</div>
            <div
              className={`text-[10px] font-black uppercase ${
                spec.wicketsProjection === 'hitting'
                  ? 'text-[#EF4444]'
                  : spec.wicketsProjection === 'umpires_call'
                    ? 'text-amber-200'
                    : 'text-gray-300'
              }`}
            >
              {spec.wicketsProjection.replace('_', ' ')}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default function CricketEventPlayer({
  spec,
  source,
  commentaryItem,
  loading,
  onClose,
}) {
  const [replayKey, setReplayKey] = useState(0);

  if (!commentaryItem) return null;

  const isSix = spec?.eventType === 'SIX';
  const isFour = spec?.eventType === 'FOUR';
  const isWicket = spec?.eventType === 'WICKET';
  const isReview = spec?.eventType === 'REVIEW';

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#23272F] text-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-y-auto max-h-[92dvh] border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#2B3038] border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#E1001A] text-[10px] font-black uppercase tracking-wider">
              {commentaryItem.overOrTime}
            </span>
            <span className="text-xs font-extrabold tracking-wide text-white/90">
              AI Ball Replay
            </span>
            {source && (
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-sky-200 font-semibold">
                <Sparkles className="w-2.5 h-2.5" />
                {source === 'groq' ? 'Groq AI' : source}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {!loading && spec && (
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                aria-label="Replay animation"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close replay"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Animation Stage */}
        <div className="p-3.5 sm:p-4 pb-5 sm:pb-4 flex flex-col items-center">
          {loading || !spec ? (
            <div className="w-full h-[260px] sm:h-[300px] rounded-2xl bg-[#1B1E24] flex flex-col items-center justify-center gap-3 border border-white/5">
              <div className="w-9 h-9 rounded-full border-3 border-[#E1001A] border-t-transparent animate-spin" />
              <p className="text-xs font-semibold text-white/75">
                Generating animation from commentary...
              </p>
            </div>
          ) : (
            <div key={replayKey} className="relative w-full max-w-[290px] sm:max-w-[340px] aspect-square">
              {spec.scene === 'PITCH_CLOSEUP' ? (
                <PitchCloseupScene spec={spec} />
              ) : (
                <GroundScene spec={spec} />
              )}

              {/* Broadcast Outcome Banner */}
              <motion.div
                initial={{ y: 16, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{ delay: 1.35, duration: 0.35 }}
                className="absolute bottom-3 inset-x-3 rounded-xl px-3.5 py-2.5 shadow-lg flex items-center justify-between gap-2 border border-white/15"
                style={{ backgroundColor: spec.accentColor || '#E1001A' }}
              >
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-white/85">
                    {spec.bowlerStyle} • {spec.pitchLength}
                    {spec.scene === 'PITCH_CLOSEUP' && spec.pitchLine
                      ? ` • ${spec.pitchLine.replace('_', ' ')}`
                      : spec.dismissalMode === 'caught' && spec.fielderPositionName
                        ? ` • ${spec.fielderPositionName}${spec.catchZone === 'boundary' ? ' (Boundary)' : spec.catchZone === 'inner_circle' ? ' (30-yd Circle)' : ''}`
                        : isFour && spec.bounces > 0
                          ? ` • ${spec.bounces} bounce${spec.bounces > 1 ? 's' : ''}`
                          : ` • ${spec.shotType.replace('_', ' ')}`}
                  </div>
                  <div className="text-sm font-black text-white">{spec.bannerText}</div>
                </div>
                {isReview && spec.drsDecision && (
                  <span className="px-2.5 py-1 rounded-lg bg-black/30 text-xs font-black text-white">
                    {spec.drsDecision.replace('_', ' ')}
                  </span>
                )}
                {(isSix || isFour || isWicket) && (
                  <span className="px-2.5 py-1 rounded-lg bg-black/25 text-xs font-black text-white">
                    {spec.eventType}
                  </span>
                )}
              </motion.div>
            </div>
          )}

          {/* Commentary Caption */}
          <p className="mt-3 text-xs text-white/75 leading-relaxed text-center line-clamp-3">
            {commentaryItem.text}
          </p>
        </div>
      </div>
    </div>
  );
}
