export function HeroStudyIllustration({ className = 'w-full max-w-[300px]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} notranslate select-none`}
      aria-hidden="true"
    >
      {/* Subtle scientific background doodles matching HocNhanh hero */}
      <g opacity="0.22" stroke="#15803D" strokeWidth="1.6">
        <ellipse cx="74" cy="54" rx="26" ry="10" transform="rotate(-30 74 54)" />
        <ellipse cx="74" cy="54" rx="26" ry="10" transform="rotate(30 74 54)" />
        <ellipse cx="74" cy="54" rx="26" ry="10" transform="rotate(90 74 54)" />
        <circle cx="74" cy="54" r="3.5" fill="#15803D" />
        <circle cx="292" cy="58" r="22" />
        <path d="M270 58H314M292 36V80" />
        <path d="M168 34L176 48L192 50L180 61L183 76L168 69L153 76L156 61L144 50L160 48L168 34Z" />
      </g>

      {/* Soft ground shadow */}
      <ellipse cx="182" cy="246" rx="134" ry="16" fill="#0F766E" opacity="0.11" />

      {/* Bottom Orange Book */}
      <g>
        <path d="M62 212L178 190L264 214L148 242L62 212Z" fill="#FB923C" />
        <path d="M62 212L148 242V254L62 224V212Z" fill="#EA580C" />
        <path d="M148 242L264 214V226L148 254V242Z" fill="#FFF7ED" />
        <path d="M148 246L262 218" stroke="#FDBA74" strokeWidth="1.5" />
      </g>

      {/* Middle Slate-Blue Book */}
      <g>
        <path d="M74 182L186 162L268 184L156 210L74 182Z" fill="#3B82F6" />
        <path d="M74 182L156 210V222L74 194V182Z" fill="#1D4ED8" />
        <path d="M156 210L268 184V196L156 222V210Z" fill="#EFF6FF" />
        <path d="M156 214L266 188" stroke="#93C5FD" strokeWidth="1.5" />
      </g>

      {/* Top Green Book */}
      <g>
        <path d="M68 152L180 132L262 154L150 180L68 152Z" fill="#22C55E" />
        <path d="M68 152L150 180V192L68 164V152Z" fill="#15803D" />
        <path d="M150 180L262 154V166L150 192V180Z" fill="#F0FDF4" />
        <path d="M150 184L260 158" stroke="#86EFAC" strokeWidth="1.5" />
      </g>

      {/* Graduation Cap */}
      <g>
        <path d="M116 122C116 122 142 138 172 138C202 138 228 122 228 122V144C228 152 202 162 172 162C142 162 116 152 116 144V122Z" fill="#1E293B" />
        <path d="M90 108L172 80L254 108L172 136L90 108Z" fill="#334155" />
        <path d="M94 108L172 83L250 108L172 133L94 108Z" fill="#475569" opacity="0.35" />
        <circle cx="172" cy="108" r="4" fill="#FBBF24" />
        <path d="M172 108C198 112 228 118 232 136V154" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="232" cy="156" r="4.5" fill="#F59E0B" />
      </g>

      {/* Pencil Cup on Right */}
      <g>
        {/* Pencils */}
        <path d="M278 162L284 128L292 129L286 163Z" fill="#FACC15" />
        <path d="M284 128L289 118L292 129Z" fill="#FDE68A" />
        <path d="M298 164L305 124L313 126L306 166Z" fill="#38BDF8" />
        <path d="M305 124L310 114L313 126Z" fill="#E0F2FE" />
        <path d="M288 162L292 134L300 135L296 163Z" fill="#16A34A" />
        {/* Cup body */}
        <rect x="272" y="160" width="44" height="58" rx="8" fill="#F59E0B" />
        <rect x="272" y="160" width="44" height="12" rx="6" fill="#D97706" />
        <path d="M282 184H306" stroke="#FEF3C7" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      </g>
    </svg>
  );
}

export function ExamArchIllustration({ className = 'w-32 h-24' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} notranslate select-none`}
      aria-hidden="true"
    >
      <ellipse cx="92" cy="108" rx="74" ry="8" fill="#15803D" opacity="0.14" />
      {/* Classical University Gate Arch */}
      <rect x="34" y="24" width="112" height="14" rx="3" fill="#E2C9A2" />
      <rect x="28" y="18" width="124" height="8" rx="2" fill="#D4B483" />
      <rect x="40" y="38" width="100" height="68" fill="#EFE0C6" />
      {/* Inner arch */}
      <path d="M68 106V68C68 56 78 48 90 48C102 48 112 56 112 68V106H68Z" fill="#D5F3E2" />
      <path d="M74 106V70C74 61 81 54 90 54C99 54 106 61 106 70V106H74Z" fill="#99DEC0" opacity="0.55" />
      {/* Pillar accents */}
      <rect x="48" y="46" width="10" height="54" rx="2" fill="#DFC8A2" />
      <rect x="122" y="46" width="10" height="54" rx="2" fill="#DFC8A2" />
      {/* Bushes */}
      <circle cx="32" cy="96" r="14" fill="#4ADE80" opacity="0.75" />
      <circle cx="148" cy="94" r="16" fill="#22C55E" opacity="0.75" />
      <circle cx="160" cy="100" r="10" fill="#16A34A" opacity="0.7" />
    </svg>
  );
}

export function ThptqgCapBooksIllustration({ className = 'w-32 h-24' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} notranslate select-none`}
      aria-hidden="true"
    >
      <ellipse cx="90" cy="108" rx="68" ry="8" fill="#1D4ED8" opacity="0.14" />
      {/* Bottom book */}
      <path d="M36 90L90 76L144 90L90 104L36 90Z" fill="#3B82F6" />
      <path d="M36 90L90 104V110L36 96V90Z" fill="#1D4ED8" />
      <path d="M90 104L144 90V96L90 110V104Z" fill="#EFF6FF" />
      {/* Top book */}
      <path d="M44 74L92 62L140 74L92 86L44 74Z" fill="#60A5FA" />
      <path d="M44 74L92 86V92L44 80V74Z" fill="#2563EB" />
      <path d="M92 86L140 74V80L92 92V86Z" fill="#F8FAFC" />
      {/* Graduation Cap */}
      <path d="M62 46C62 46 76 54 90 54C104 54 118 46 118 46V60C118 65 104 70 90 70C76 70 62 65 62 60V46Z" fill="#1E3A8A" />
      <path d="M44 38L90 22L136 38L90 54L44 38Z" fill="#1D4ED8" />
      <path d="M90 38C108 40 124 44 126 56V68" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="126" cy="70" r="3.5" fill="#F59E0B" />
    </svg>
  );
}
