import { useId } from 'react';

const TIER_PALETTES = {
  Bronze: {
    primary: '#B45309',
    secondary: '#78350F',
    rim: '#F59E0B',
    core: '#92400E',
    wing: '#D97706',
    glow: 'rgba(180, 83, 9, 0.35)',
  },
  Silver: {
    primary: '#CBD5E1',
    secondary: '#64748B',
    rim: '#F8FAFC',
    core: '#475569',
    wing: '#94A3B8',
    glow: 'rgba(148, 163, 184, 0.45)',
  },
  Gold: {
    primary: '#FACC15',
    secondary: '#CA8A04',
    rim: '#FEF08A',
    core: '#A16207',
    wing: '#EAB308',
    glow: 'rgba(250, 204, 21, 0.45)',
  },
  Topaz: {
    primary: '#38BDF8',
    secondary: '#0369A1',
    rim: '#BAE6FD',
    core: '#0284C7',
    wing: '#7DD3FC',
    glow: 'rgba(56, 189, 248, 0.45)',
  },
  Diamond: {
    primary: '#22D3EE',
    secondary: '#0E7490',
    rim: '#ECFEFF',
    core: '#06B6D4',
    wing: '#A5F3FC',
    glow: 'rgba(34, 211, 238, 0.55)',
  },
  Master: {
    primary: '#A855F7',
    secondary: '#6B21A8',
    rim: '#E9D5FF',
    core: '#7E22CE',
    wing: '#C084FC',
    glow: 'rgba(168, 85, 247, 0.5)',
  },
  Legend: {
    primary: '#E1001A',
    secondary: '#991B1B',
    rim: '#FFD600',
    core: '#B91C1C',
    wing: '#F59E0B',
    glow: 'rgba(225, 0, 26, 0.55)',
  },
};

const SIZES = {
  sm: 38,
  md: 58,
  lg: 98,
};

export default function TierBadgeEmblem({
  tier = 'Bronze',
  division = '',
  size = 'md',
  showCrown = false,
}) {
  const uid = useId().replace(/:/g, '');
  const palette = TIER_PALETTES[tier] || TIER_PALETTES.Bronze;
  const px = SIZES[size] || SIZES.md;

  const isHigherTier = tier === 'Topaz' || tier === 'Diamond' || tier === 'Master' || tier === 'Legend';
  const showWings = tier !== 'Bronze';
  const centerLabel = division || (tier === 'Legend' ? '★' : tier === 'Master' ? 'M' : '');

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0 select-none"
      style={{
        width: px,
        height: px,
        filter: `drop-shadow(0 4px 10px ${palette.glow})`,
      }}
      title={`${tier}${division ? ` ${division}` : ''}`}
    >
      <svg
        viewBox="0 0 100 100"
        width={px}
        height={px}
        xmlns="http://www.w3.org/2000/svg"
        aria-label={`${tier} ${division} Rank Badge`}
      >
        <defs>
          <linearGradient id={`grad-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor={palette.rim} />
            <stop offset="45%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.secondary} />
          </linearGradient>
          <linearGradient id={`wing-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.rim} />
            <stop offset="100%" stopColor={palette.wing} />
          </linearGradient>
        </defs>

        {/* Outer Wing Motifs (Silver -> Legend) */}
        {showWings && (
          <g fill={`url(#wing-${uid})`} stroke="#1F2937" strokeOpacity="0.35" strokeWidth="1.2">
            {/* Left Wing */}
            <path d="M26 36 L6 26 L13 42 L6 48 L22 52 L14 60 L29 60 Z" />
            {/* Right Wing */}
            <path d="M74 36 L94 26 L87 42 L94 48 L78 52 L86 60 L71 60 Z" />
          </g>
        )}

        {/* Top Crown (Master, Legend, or Fantasy God/God of Sport) */}
        {(showCrown || tier === 'Master' || tier === 'Legend') && (
          <path
            d="M34 22 L40 10 L50 18 L60 10 L66 22 Z"
            fill={tier === 'Master' && !showCrown ? palette.rim : '#FFD600'}
            stroke="#78350F"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        )}

        {/* Main Shield / Gem Frame */}
        {isHigherTier ? (
          <polygon
            points="50,14 78,30 74,64 50,88 26,64 22,30"
            fill={`url(#grad-${uid})`}
            stroke={palette.rim}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M50 16 L76 26 V52 C76 69 64 81 50 88 C36 81 24 69 24 52 V26 L50 16 Z"
            fill={`url(#grad-${uid})`}
            stroke={palette.rim}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        )}

        {/* Inner Bevel / Crystal Facets */}
        {isHigherTier ? (
          <polygon
            points="50,22 70,34 67,60 50,79 33,60 30,34"
            fill={palette.core}
            fillOpacity="0.88"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="1.3"
          />
        ) : (
          <path
            d="M50 23 L69 31 V51 C69 64 60 73 50 79 C40 73 31 64 31 51 V31 L50 23 Z"
            fill={palette.core}
            fillOpacity="0.88"
            stroke="#FFFFFF"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
        )}

        {/* Diamond/Legend Sparkle Facet Lines */}
        {(tier === 'Diamond' || tier === 'Legend' || tier === 'Topaz') && (
          <g stroke="#FFFFFF" strokeOpacity="0.32" strokeWidth="1.1">
            <line x1="50" y1="22" x2="50" y2="79" />
            <line x1="30" y1="45" x2="70" y2="45" />
          </g>
        )}

        {/* Center Crest / Division Numeral */}
        {centerLabel && (
          <text
            x="50"
            y="57"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={centerLabel.length >= 3 ? '18' : '22'}
            fontWeight="900"
            letterSpacing="0.5"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.55)' }}
          >
            {centerLabel}
          </text>
        )}

        {/* Bottom Tier Star Accent */}
        <circle cx="50" cy="85" r="4" fill={palette.rim} stroke="#1F2937" strokeWidth="1" />
      </svg>
    </div>
  );
}
