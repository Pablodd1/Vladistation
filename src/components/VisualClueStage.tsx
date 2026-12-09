import type { ExerciseKind, FoodItemId, LanguageCode, VisualClue } from '../types.ts';
import { RealisticSignHand } from './RealisticSignHand.tsx';

interface VisualClueStageProps {
  visual: VisualClue;
  lang: LanguageCode;
  compact?: boolean;
}

function ExercisePoseGuide({ kind }: { kind: ExerciseKind }) {
  return (
    <svg viewBox="0 0 120 120" className="w-24 h-24 md:w-28 md:h-28 text-emerald-600" aria-hidden="true">
      {/* Head */}
      <circle cx="60" cy="24" r="11" fill="#059669" />

      {kind === 'jumping_jack' && (
        <g stroke="#059669" strokeWidth="7" strokeLinecap="round">
          <line x1="60" y1="36" x2="60" y2="72" />
          <line x1="60" y1="45" x2="26" y2="20" />
          <line x1="60" y1="45" x2="94" y2="20" />
          <line x1="60" y1="72" x2="34" y2="108" />
          <line x1="60" y1="72" x2="86" y2="108" />
        </g>
      )}

      {kind === 'arms_up' && (
        <g stroke="#059669" strokeWidth="7" strokeLinecap="round">
          <line x1="60" y1="36" x2="60" y2="76" />
          <line x1="60" y1="46" x2="36" y2="14" />
          <line x1="60" y1="46" x2="84" y2="14" />
          <line x1="60" y1="76" x2="48" y2="110" />
          <line x1="60" y1="76" x2="72" y2="110" />
        </g>
      )}

      {kind === 'squat' && (
        <g stroke="#059669" strokeWidth="7" strokeLinecap="round" fill="none">
          <line x1="60" y1="36" x2="54" y2="68" />
          <line x1="58" y1="46" x2="92" y2="48" />
          <polyline points="54,68 78,80 68,108" />
          <polyline points="54,68 38,80 46,108" />
        </g>
      )}

      {kind === 'touch_nose' && (
        <g stroke="#059669" strokeWidth="7" strokeLinecap="round" fill="none">
          <line x1="60" y1="36" x2="60" y2="78" />
          <polyline points="60,48 86,44 68,26" />
          <line x1="60" y1="48" x2="38" y2="68" />
          <line x1="60" y1="78" x2="48" y2="110" />
          <line x1="60" y1="78" x2="72" y2="110" />
        </g>
      )}

      {kind === 'punch' && (
        <g stroke="#059669" strokeWidth="7" strokeLinecap="round" fill="none">
          <line x1="54" y1="36" x2="54" y2="76" />
          <line x1="54" y1="48" x2="100" y2="44" />
          <polyline points="54,48 34,58 46,66" />
          <line x1="54" y1="76" x2="38" y2="110" />
          <line x1="54" y1="76" x2="74" y2="110" />
        </g>
      )}

      {kind === 'pushup' && (
        <g stroke="#059669" strokeWidth="7" strokeLinecap="round">
          <line x1="30" y1="68" x2="92" y2="82" />
          <line x1="38" y1="70" x2="38" y2="104" />
          <line x1="92" y1="82" x2="104" y2="104" />
        </g>
      )}
    </svg>
  );
}

function FoodIllustration({ item, compact = false }: { item: FoodItemId; compact?: boolean }) {
  const sizeClass = compact ? 'w-32 h-32' : 'w-44 h-44 md:w-52 md:h-52';
  return (
    <svg viewBox="0 0 160 160" className={sizeClass} aria-label={item}>
      {item === 'salad' && (
        <g>
          {/* Crisp lettuce leaves */}
          <circle cx="52" cy="74" r="24" fill="#22c55e" stroke="#14532d" strokeWidth="3.5" />
          <circle cx="82" cy="64" r="26" fill="#4ade80" stroke="#14532d" strokeWidth="3.5" />
          <circle cx="110" cy="76" r="22" fill="#16a34a" stroke="#14532d" strokeWidth="3.5" />
          {/* Cherry tomatoes, cucumber & carrot shreds */}
          <circle cx="62" cy="76" r="10" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
          <circle cx="100" cy="78" r="9.5" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
          <circle cx="80" cy="74" r="10" fill="#bbf7d0" stroke="#15803d" strokeWidth="3" />
          <rect x="68" y="56" width="18" height="5" rx="2.5" fill="#f97316" transform="rotate(-18 77 58)" />
          <rect x="88" y="62" width="16" height="5" rx="2.5" fill="#f97316" transform="rotate(24 96 64)" />
          {/* Bowl */}
          <path
            d="M24 84 H136 C134 122 110 138 80 138 C50 138 26 122 24 84 Z"
            fill="#f8fafc"
            stroke="#0f172a"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M36 96 H124" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {item === 'carrot' && (
        <g>
          <path d="M104 42 C112 22 128 24 120 44" fill="#22c55e" stroke="#14532d" strokeWidth="3.5" />
          <path d="M98 46 C96 20 112 16 112 40" fill="#16a34a" stroke="#14532d" strokeWidth="3.5" />
          <path d="M110 50 C128 38 140 50 116 58" fill="#4ade80" stroke="#14532d" strokeWidth="3.5" />
          <path
            d="M92 42 C108 44 118 58 112 72 L46 136 C36 144 24 132 32 122 L88 46 Z"
            fill="#f97316"
            stroke="#7c2d12"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <line x1="76" y1="74" x2="90" y2="86" stroke="#c2410c" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="58" y1="96" x2="70" y2="106" stroke="#c2410c" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="44" y1="114" x2="52" y2="122" stroke="#c2410c" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {item === 'broccoli' && (
        <g>
          <path
            d="M68 82 L60 134 C60 140 100 140 100 134 L92 82 Z"
            fill="#86efac"
            stroke="#14532d"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="52" cy="68" r="24" fill="#16a34a" stroke="#14532d" strokeWidth="4" />
          <circle cx="108" cy="68" r="24" fill="#16a34a" stroke="#14532d" strokeWidth="4" />
          <circle cx="80" cy="48" r="27" fill="#22c55e" stroke="#14532d" strokeWidth="4" />
          <circle cx="66" cy="72" r="18" fill="#15803d" />
          <circle cx="94" cy="72" r="18" fill="#15803d" />
        </g>
      )}

      {item === 'tomato' && (
        <g>
          <circle cx="80" cy="90" r="46" fill="#ef4444" stroke="#7f1d1d" strokeWidth="4" />
          <ellipse cx="62" cy="76" rx="10" ry="16" fill="#fca5a5" opacity="0.55" transform="rotate(-22 62 76)" />
          <path
            d="M80 46 L68 34 L76 48 L56 48 L72 56 L66 66 L80 56 L94 66 L88 56 L104 48 L84 48 L92 34 Z"
            fill="#16a34a"
            stroke="#14532d"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M80 46 V28" stroke="#14532d" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {item === 'cucumber' && (
        <g>
          <rect
            x="22"
            y="62"
            width="102"
            height="38"
            rx="19"
            fill="#16a34a"
            stroke="#14532d"
            strokeWidth="4"
            transform="rotate(-24 73 81)"
          />
          <circle cx="112" cy="108" r="26" fill="#15803d" stroke="#14532d" strokeWidth="4" />
          <circle cx="112" cy="108" r="19" fill="#dcfce7" />
          <circle cx="112" cy="99" r="2.5" fill="#86efac" />
          <circle cx="120" cy="108" r="2.5" fill="#86efac" />
          <circle cx="112" cy="117" r="2.5" fill="#86efac" />
          <circle cx="104" cy="108" r="2.5" fill="#86efac" />
        </g>
      )}

      {item === 'avocado' && (
        <g>
          <path
            d="M80 20 C58 20 38 66 38 98 C38 126 56 142 80 142 C104 142 122 126 122 98 C122 66 102 20 80 20 Z"
            fill="#15803d"
            stroke="#14532d"
            strokeWidth="4"
          />
          <path
            d="M80 30 C63 30 48 68 48 97 C48 119 61 132 80 132 C99 132 112 119 112 97 C112 68 97 30 80 30 Z"
            fill="#bef264"
          />
          <circle cx="80" cy="100" r="21" fill="#92400e" stroke="#451a03" strokeWidth="3.5" />
          <circle cx="74" cy="94" r="5" fill="#d97706" opacity="0.6" />
        </g>
      )}

      {item === 'lettuce' && (
        <g>
          <circle cx="80" cy="84" r="48" fill="#22c55e" stroke="#14532d" strokeWidth="4" />
          <path
            d="M46 72 C58 48 102 48 114 72 C122 94 104 120 80 120 C56 120 38 94 46 72 Z"
            fill="#4ade80"
            stroke="#15803d"
            strokeWidth="3.5"
          />
          <path
            d="M60 80 C68 64 92 64 100 80 C104 96 92 108 80 108 C68 108 56 96 60 80 Z"
            fill="#86efac"
            stroke="#16a34a"
            strokeWidth="3"
          />
          <path d="M80 120 V82" stroke="#dcfce7" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      {item === 'apple' && (
        <g>
          <path
            d="M80 46 C64 34 34 44 34 80 C34 114 54 138 72 138 C76 138 78 135 80 134 C82 135 84 138 88 138 C106 138 126 114 126 80 C126 44 96 34 80 46 Z"
            fill="#dc2626"
            stroke="#7f1d1d"
            strokeWidth="4"
          />
          <path d="M80 46 C80 30 88 22 96 20" fill="none" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
          <path d="M84 36 C96 22 114 26 108 42 C100 46 90 42 84 36 Z" fill="#22c55e" stroke="#14532d" strokeWidth="3" />
          <ellipse cx="56" cy="74" rx="8" ry="15" fill="#fca5a5" opacity="0.55" transform="rotate(-14 56 74)" />
        </g>
      )}

      {item === 'banana' && (
        <g>
          <path
            d="M32 104 C56 128 112 114 126 44 C128 36 136 38 134 48 C128 106 86 144 34 124 C24 120 24 108 32 104 Z"
            fill="#facc15"
            stroke="#a16207"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="122" y="30" width="12" height="12" rx="3" fill="#78350f" transform="rotate(14 128 36)" />
          <path d="M52 112 C78 114 106 94 118 62" fill="none" stroke="#fef08a" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {item === 'strawberry' && (
        <g>
          <path
            d="M80 46 C50 46 38 72 48 104 C56 126 70 140 80 140 C90 140 104 126 112 104 C122 72 110 46 80 46 Z"
            fill="#e11d48"
            stroke="#881337"
            strokeWidth="4"
          />
          <path
            d="M52 50 L68 38 L80 48 L92 38 L108 50 L92 56 L80 48 L68 56 Z"
            fill="#22c55e"
            stroke="#14532d"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="64" cy="76" r="3" fill="#fef08a" />
          <circle cx="80" cy="72" r="3" fill="#fef08a" />
          <circle cx="96" cy="76" r="3" fill="#fef08a" />
          <circle cx="72" cy="96" r="3" fill="#fef08a" />
          <circle cx="88" cy="96" r="3" fill="#fef08a" />
          <circle cx="80" cy="116" r="3" fill="#fef08a" />
        </g>
      )}

      {item === 'corn' && (
        <g>
          <ellipse cx="80" cy="74" rx="24" ry="48" fill="#facc15" stroke="#a16207" strokeWidth="4" />
          <line x1="68" y1="36" x2="68" y2="112" stroke="#ca8a04" strokeWidth="2.5" />
          <line x1="80" y1="28" x2="80" y2="118" stroke="#ca8a04" strokeWidth="2.5" />
          <line x1="92" y1="36" x2="92" y2="112" stroke="#ca8a04" strokeWidth="2.5" />
          <line x1="58" y1="54" x2="102" y2="54" stroke="#ca8a04" strokeWidth="2.5" />
          <line x1="56" y1="74" x2="104" y2="74" stroke="#ca8a04" strokeWidth="2.5" />
          <line x1="58" y1="94" x2="102" y2="94" stroke="#ca8a04" strokeWidth="2.5" />
          <path d="M52 84 C44 114 60 134 80 138 C68 118 62 100 52 84 Z" fill="#22c55e" stroke="#14532d" strokeWidth="3.5" />
          <path d="M108 84 C116 114 100 134 80 138 C92 118 98 100 108 84 Z" fill="#16a34a" stroke="#14532d" strokeWidth="3.5" />
        </g>
      )}

      {item === 'egg' && (
        <g>
          <path
            d="M36 86 C26 62 56 36 86 44 C116 52 134 78 124 104 C114 130 78 134 56 122 C42 114 42 100 36 86 Z"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="4"
          />
          <circle cx="82" cy="84" r="24" fill="#f59e0b" stroke="#d97706" strokeWidth="3.5" />
          <circle cx="74" cy="76" r="6" fill="#fef3c7" opacity="0.85" />
        </g>
      )}

      {item === 'cheese' && (
        <g>
          <polygon
            points="24,116 136,116 136,68 48,40"
            fill="#facc15"
            stroke="#a16207"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <polygon
            points="24,116 136,116 136,76 24,76"
            fill="#eab308"
            stroke="#a16207"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="56" cy="96" r="9" fill="#ca8a04" />
          <circle cx="96" cy="100" r="11" fill="#ca8a04" />
          <circle cx="118" cy="88" r="6" fill="#ca8a04" />
          <circle cx="80" cy="64" r="6" fill="#ca8a04" />
        </g>
      )}

      {item === 'bread' && (
        <g>
          <path
            d="M38 66 C26 42 52 28 80 28 C108 28 134 42 122 66 V126 C122 132 116 136 110 136 H50 C44 136 38 132 38 126 Z"
            fill="#b45309"
            stroke="#78350f"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M46 68 C38 50 56 38 80 38 C104 38 122 50 114 68 V124 H46 Z"
            fill="#fef3c7"
          />
          <circle cx="68" cy="84" r="3" fill="#d97706" opacity="0.45" />
          <circle cx="92" cy="96" r="3.5" fill="#d97706" opacity="0.45" />
          <circle cx="76" cy="108" r="2.5" fill="#d97706" opacity="0.45" />
        </g>
      )}
    </svg>
  );
}

export function VisualClueStage({ visual, lang, compact = false }: VisualClueStageProps) {
  if (visual.kind === 'color') {
    return (
      <div className="flex flex-col items-center justify-center py-4">
        <div
          className={`${compact ? 'w-32 h-32' : 'w-44 h-44 md:w-52 md:h-52'} rounded-full shadow-lg transition-transform`}
          style={{
            backgroundColor: visual.hex,
            border: `6px solid ${visual.borderHex || '#ffffff'}`,
            boxShadow: `0 18px 38px -12px ${visual.hex}88`,
          }}
          aria-label="Color clue"
        />
      </div>
    );
  }

  if (visual.kind === 'food') {
    return (
      <div className="flex flex-col items-center justify-center py-3">
        <div
          className="p-5 rounded-3xl bg-white border-4 shadow-sm"
          style={{ borderColor: visual.accent }}
        >
          <FoodIllustration item={visual.item} compact={compact} />
        </div>
      </div>
    );
  }

  if (visual.kind === 'count_dots') {
    return (
      <div className="flex flex-col items-center justify-center gap-5 py-3">
        <div className="flex flex-wrap items-center justify-center gap-6">
          {visual.groups.map((grp, idx) => (
            <div key={idx} className="flex items-center gap-5">
              {idx > 0 && visual.operator && (
                <span className="font-display text-5xl font-extrabold text-slate-400">
                  {visual.operator}
                </span>
              )}
              <div className="flex flex-wrap items-center justify-center gap-3 max-w-[220px] p-4 rounded-2xl bg-slate-50 border border-slate-200">
                {Array.from({ length: grp.count }).map((_, dotIdx) => (
                  <span
                    key={dotIdx}
                    className="w-11 h-11 md:w-12 md:h-12 rounded-full shadow-sm"
                    style={{ backgroundColor: grp.color }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        {visual.equationText && (
          <p className="font-display text-4xl md:text-5xl font-extrabold tracking-tight text-slate-800 tabular-nums">
            {visual.equationText}
          </p>
        )}
      </div>
    );
  }

  if (visual.kind === 'number_card') {
    return (
      <div className="flex items-center justify-center py-4">
        <div
          className="px-10 py-6 rounded-3xl bg-white border-4 shadow-sm"
          style={{ borderColor: visual.accent }}
        >
          <span
            className="font-display text-7xl md:text-8xl font-extrabold tracking-tight tabular-nums leading-none"
            style={{ color: visual.accent }}
          >
            {visual.value}
          </span>
        </div>
      </div>
    );
  }

  if (visual.kind === 'letter_card') {
    return (
      <div className="flex items-center justify-center py-4">
        <div
          className="px-12 py-6 rounded-3xl bg-white border-4 shadow-sm"
          style={{ borderColor: visual.accent }}
        >
          <span
            className="font-display text-7xl md:text-8xl font-extrabold tracking-tight leading-none"
            style={{ color: visual.accent }}
          >
            {visual.value}
          </span>
        </div>
      </div>
    );
  }

  if (visual.kind === 'shape') {
    return (
      <div className="flex items-center justify-center py-4">
        <svg viewBox="0 0 140 140" className="w-40 h-40 md:w-48 md:h-48" aria-label={visual.shape}>
          {visual.shape === 'triangle' && (
            <polygon points="70,14 128,122 12,122" fill={visual.color} stroke="#0f172a" strokeWidth="4" strokeLinejoin="round" />
          )}
          {visual.shape === 'circle' && (
            <circle cx="70" cy="70" r="54" fill={visual.color} stroke="#0f172a" strokeWidth="4" />
          )}
          {visual.shape === 'square' && (
            <rect x="20" y="20" width="100" height="100" rx="10" fill={visual.color} stroke="#0f172a" strokeWidth="4" />
          )}
          {visual.shape === 'star' && (
            <polygon
              points="70,12 86,50 128,53 96,80 106,122 70,99 34,122 44,80 12,53 54,50"
              fill={visual.color}
              stroke="#0f172a"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          )}
          {visual.shape === 'heart' && (
            <path
              d="M70 120 C20 88 12 44 36 28 C52 18 64 28 70 40 C76 28 88 18 104 28 C128 44 120 88 70 120 Z"
              fill={visual.color}
              stroke="#0f172a"
              strokeWidth="4"
            />
          )}
        </svg>
      </div>
    );
  }

  if (visual.kind === 'translation') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-4">
        {visual.foodItem && <FoodIllustration item={visual.foodItem} compact />}
        {!visual.foodItem && visual.colorHex && (
          <div
            className="w-32 h-32 rounded-full border-4 border-white shadow-md"
            style={{ backgroundColor: visual.colorHex }}
          />
        )}
        {visual.numberVal && (
          <div className="font-display text-8xl font-extrabold text-sky-600 leading-none tabular-nums">
            {visual.numberVal}
          </div>
        )}
        <p className="font-display text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">
          {visual.sourceWord}
        </p>
      </div>
    );
  }

  if (visual.kind === 'symbol') {
    return (
      <div className="flex items-center justify-center py-4">
        <svg viewBox="0 0 140 140" className="w-40 h-40 md:w-44 md:h-44" aria-label={visual.symbol}>
          <circle cx="70" cy="70" r="52" fill={visual.accent} opacity="0.16" />
          <circle cx="70" cy="70" r="38" fill={visual.accent} />
          {visual.symbol === 'jupiter' && (
            <g stroke="#fef3c7" strokeWidth="6" strokeLinecap="round" opacity="0.85">
              <line x1="36" y1="58" x2="104" y2="58" />
              <line x1="34" y1="74" x2="106" y2="74" />
              <line x1="42" y1="88" x2="98" y2="88" />
            </g>
          )}
          {visual.symbol === 'mars' && (
            <g fill="#991b1b" opacity="0.45">
              <circle cx="56" cy="58" r="7" />
              <circle cx="84" cy="78" r="10" />
              <circle cx="66" cy="88" r="5" />
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (visual.kind === 'exercise') {
    return <ExercisePoseGuide kind={visual.exerciseKind} />;
  }

  if (visual.kind === 'sign') {
    return <RealisticSignHand letter={visual.letter} lang={lang} compact={compact} />;
  }

  return null;
}
