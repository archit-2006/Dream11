export default function Dream11Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Custom Dream11-inspired Shield & Flame Crest */}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Dream11 Logo"
        className={`shrink-0 drop-shadow-sm ${compact ? 'w-7 h-7 sm:w-[30px] sm:h-[30px]' : 'w-7 h-7 sm:w-[34px] sm:h-[34px]'}`}
      >
        <defs>
          <linearGradient id="d11ShieldGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF1E38" />
            <stop offset="100%" stopColor="#B80014" />
          </linearGradient>
        </defs>
        <path
          d="M20 2L35 7.5V19.5C35 28.8 28.6 35.6 20 38.5C11.4 35.6 5 28.8 5 19.5V7.5L20 2Z"
          fill="url(#d11ShieldGrad)"
          stroke="#FFFFFF"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        {/* Stylized 'D' + Crown/Flame */}
        <path
          d="M13 13H19.5C23.6 13 26.5 15.6 26.5 20C26.5 24.4 23.6 27 19.5 27H13V13Z"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 9.5L21.5 12.5H17.5L19.5 9.5Z"
          fill="#FACC15"
        />
        <circle cx="18.5" cy="20" r="2.2" fill="#FFFFFF" />
      </svg>

      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-0.5">
          <span className="text-white font-black tracking-tight text-base sm:text-xl">
            DREAM
          </span>
          <span className="text-[#FFD600] font-black tracking-tight text-base sm:text-xl">
            11
          </span>
        </div>
        {!compact && (
          <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-white/65">
            Live • News • Fantasy
          </span>
        )}
      </div>
    </div>
  );
}
