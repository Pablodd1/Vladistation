import { useId, useState } from 'react';
import { FlipHorizontal2 } from 'lucide-react';
import type { LanguageCode, SignLetter } from '../types.ts';

type SkinToneId = 'light' | 'warm' | 'medium' | 'brown' | 'deep';

interface SkinPalette {
  id: SkinToneId;
  swatch: string;
  highlight: string;
  base: string;
  mid: string;
  shadow: string;
  deep: string;
  crease: string;
  nail: string;
  nailEdge: string;
  blush: string;
}

const SKIN_TONES: SkinPalette[] = [
  {
    id: 'light',
    swatch: '#f3c6a5',
    highlight: '#fee6d5',
    base: '#f4c6a6',
    mid: '#e4a782',
    shadow: '#c47f5c',
    deep: '#965639',
    crease: '#a56244',
    nail: '#f8dcd2',
    nailEdge: '#fff6f2',
    blush: '#df917a',
  },
  {
    id: 'warm',
    swatch: '#e0ae82',
    highlight: '#f4d2b0',
    base: '#e1af82',
    mid: '#ca8f5f',
    shadow: '#a5693d',
    deep: '#784523',
    crease: '#8a522d',
    nail: '#ecc4b0',
    nailEdge: '#faece3',
    blush: '#cc7f5c',
  },
  {
    id: 'medium',
    swatch: '#be8459',
    highlight: '#dba880',
    base: '#c1875c',
    mid: '#a66b41',
    shadow: '#7e4a27',
    deep: '#572f15',
    crease: '#69391c',
    nail: '#d4a68e',
    nailEdge: '#ebd4c6',
    blush: '#ab6544',
  },
  {
    id: 'brown',
    swatch: '#8b5535',
    highlight: '#aa7350',
    base: '#8c5736',
    mid: '#714124',
    shadow: '#512b15',
    deep: '#361a0b',
    crease: '#42200e',
    nail: '#b18068',
    nailEdge: '#d0ae9c',
    blush: '#844931',
  },
  {
    id: 'deep',
    swatch: '#5a3622',
    highlight: '#7b4f36',
    base: '#5d3823',
    mid: '#472816',
    shadow: '#30190d',
    deep: '#1e0e06',
    crease: '#261208',
    nail: '#88604d',
    nailEdge: '#b18f7e',
    blush: '#5e3220',
  },
];

const SKIN_STORAGE_KEY = 'vladistation_sign_skin_tone_v1';

function loadSavedSkinTone(): SkinToneId {
  try {
    const raw = window.localStorage.getItem(SKIN_STORAGE_KEY);
    if (raw && SKIN_TONES.some((t) => t.id === raw)) return raw as SkinToneId;
  } catch {
    // Ignore storage errors
  }
  return 'warm';
}

const SIGN_HINTS: Record<SignLetter, Record<LanguageCode, string>> = {
  A: {
    en: 'Closed fist, thumb upright on the side',
    es: 'Puño cerrado, pulgar arriba al costado',
    ru: 'Кулак, большой палец вверх сбоку',
    fr: 'Poing fermé, pouce droit sur le côté',
    it: 'Pugno chiuso, pollice dritto di lato',
    ht: 'Pwen fèmen, gwo pous dwat sou kote a',
    pt: 'Punho fechado, polegar reto na lateral',
  },
  B: {
    en: '4 fingers straight together, thumb tucked in palm',
    es: '4 dedos juntos arriba, pulgar sobre la palma',
    ru: '4 пальца вместе вверх, большой на ладони',
    fr: '4 doigts serrés en haut, pouce sur la paume',
    it: '4 dita unite in alto, pollice sul palmo',
    ht: '4 dwèt kole anlè, gwo pous sou palmis la',
    pt: '4 dedos retos juntos para cima, polegar na palma',
  },
  D: {
    en: 'Index finger up, thumb touches middle finger',
    es: 'Índice arriba, pulgar toca el dedo medio',
    ru: 'Указательный вверх, большой касается среднего',
    fr: 'Index en haut, le pouce touche le majeur',
    it: 'Indice in alto, pollice tocca il medio',
    ht: 'Endèks anlè, gwo pous touche dwèt mitan an',
    pt: 'Indicador para cima, polegar toca o dedo médio',
  },
  F: {
    en: 'Thumb & index make an OK circle, 3 fingers up',
    es: 'Pulgar e índice forman círculo, 3 dedos arriba',
    ru: 'Большой и указательный кольцом, 3 пальца вверх',
    fr: 'Pouce et index en cercle OK, 3 doigts levés',
    it: 'Pollice e indice a cerchio OK, 3 dita su',
    ht: 'Gwo pous ak endèks fè sèk OK, 3 dwèt anlè',
    pt: 'Polegar e indicador em círculo OK, 3 dedos para cima',
  },
  L: {
    en: 'Index straight up, thumb straight out to the side',
    es: 'Índice arriba, pulgar abierto hacia un lado',
    ru: 'Указательный вверх, большой в сторону',
    fr: 'Index tout droit, pouce tendu sur le côté',
    it: 'Indice dritto in alto, pollice aperto di lato',
    ht: 'Endèks dwat anlè, gwo pous louvri sou kote',
    pt: 'Indicador reto para cima, polegar aberto de lado',
  },
  O: {
    en: 'Curve all fingers together to touch thumb in an O',
    es: 'Curva todos los dedos hacia el pulgar formando O',
    ru: 'Согни все пальцы к большому буквой O',
    fr: 'Courbe tous les doigts vers le pouce en O',
    it: 'Curva tutte le dita verso il pollice a forma di O',
    ht: 'Koube tout dwèt yo pou touche gwo pous fè yon O',
    pt: 'Curve todos os dedos até tocar o polegar em O',
  },
  S: {
    en: 'Closed fist with thumb wrapped across the front',
    es: 'Puño cerrado con el pulgar cruzado al frente',
    ru: 'Кулак, большой палец закрывает пальцы спереди',
    fr: 'Poing fermé, pouce replié devant les doigts',
    it: 'Pugno chiuso con il pollice davanti alle dita',
    ht: 'Pwen fèmen ak gwo pous la devan dwèt yo',
    pt: 'Punho fechado com o polegar dobrado na frente',
  },
  U: {
    en: 'Index & middle fingers straight up pressed together',
    es: 'Índice y medio arriba bien juntitos',
    ru: 'Указательный и средний вверх плотно вместе',
    fr: 'Index et majeur tendus et bien serrés',
    it: 'Indice e medio dritti in alto ben uniti',
    ht: 'Endèks ak dwèt mitan dwat anlè kole ansanm',
    pt: 'Indicador e médio retos para cima bem juntinhos',
  },
  V: {
    en: 'Index & middle fingers up spread apart like a V',
    es: 'Índice y medio arriba separados en forma de V',
    ru: 'Указательный и средний вверх буквой V',
    fr: 'Index et majeur levés et écartés en V',
    it: 'Indice e medio in alto aperti a V',
    ht: 'Endèks ak dwèt mitan anlè louvri tankou V',
    pt: 'Indicador e médio para cima abertos em V',
  },
  W: {
    en: '3 middle fingers spread up, thumb holds pinky',
    es: '3 dedos arriba abiertos, pulgar sostiene el meñique',
    ru: '3 пальца вверх веером, большой держит мизинец',
    fr: '3 doigts levés en éventail, pouce sur l’auriculaire',
    it: '3 dita aperte in alto, pollice tiene il mignolo',
    ht: '3 dwèt louvri anlè, gwo pous kenbe ti dwèt la',
    pt: '3 dedos abertos para cima, polegar segura o mindinho',
  },
  Y: {
    en: 'Thumb and pinky stretched out, middle 3 curled',
    es: 'Pulgar y meñique abiertos, 3 del medio doblados',
    ru: 'Большой и мизинец в стороны, 3 согнуты',
    fr: 'Pouce et auriculaire tendus, 3 doigts pliés',
    it: 'Pollice e mignolo aperti, 3 dita centrali chiuse',
    ht: 'Gwo pous ak ti dwèt louvri, 3 nan mitan pliye',
    pt: 'Polegar e mindinho abertos, 3 dedos do meio fechados',
  },
};

const MIRROR_LABELS: Record<LanguageCode, string> = {
  en: 'Mirror',
  es: 'Espejo',
  ru: 'Зеркало',
  fr: 'Miroir',
  it: 'Specchio',
  ht: 'Miwa',
  pt: 'Espelho',
};

/**
 * Draws an anatomically tapered extended finger with cylindrical 3D skin shading,
 * phalanx joint creases, subtle pad blush, and soft outer edge definition.
 */
function ExtendedFinger({
  x,
  topY,
  baseY,
  width,
  angle = 0,
  pivotX,
  pivotY,
  gradId,
  palette,
}: {
  x: number;
  topY: number;
  baseY: number;
  width: number;
  angle?: number;
  pivotX?: number;
  pivotY?: number;
  gradId: string;
  palette: SkinPalette;
}) {
  const halfW = width / 2;
  const tipW = width * 0.41;
  const h = baseY - topY;
  const dipY = topY + h * 0.31;
  const pipY = topY + h * 0.63;
  const cx = x;
  const px = pivotX ?? cx;
  const py = pivotY ?? baseY;

  // Organic anatomical finger outline: softly rounded fingertip, subtle joint swells, natural base taper
  const d = [
    `M ${cx - halfW * 1.03} ${baseY + 6}`,
    `C ${cx - halfW * 1.04} ${pipY + 12}, ${cx - halfW * 0.98} ${pipY + 2}, ${cx - halfW * 1.02} ${pipY - 3}`,
    `C ${cx - halfW * 0.94} ${dipY + 8}, ${cx - halfW * 0.95} ${dipY - 2}, ${cx - tipW * 1.06} ${topY + 13}`,
    `C ${cx - tipW * 0.95} ${topY + 2}, ${cx - tipW * 0.4} ${topY}, ${cx} ${topY}`,
    `C ${cx + tipW * 0.4} ${topY}, ${cx + tipW * 0.95} ${topY + 2}, ${cx + tipW * 1.06} ${topY + 13}`,
    `C ${cx + halfW * 0.95} ${dipY - 2}, ${cx + halfW * 0.94} ${dipY + 8}, ${cx + halfW * 1.02} ${pipY - 3}`,
    `C ${cx + halfW * 0.98} ${pipY + 2}, ${cx + halfW * 1.04} ${pipY + 12}, ${cx + halfW * 1.03} ${baseY + 6}`,
    'Z',
  ].join(' ');

  return (
    <g transform={angle ? `rotate(${angle} ${px} ${py})` : undefined}>
      {/* Main finger body with cylindrical lighting */}
      <path d={d} fill={`url(#${gradId})`} stroke={palette.deep} strokeOpacity="0.28" strokeWidth="1.2" />

      {/* Warm fingertip pad highlight */}
      <ellipse
        cx={cx - width * 0.14}
        cy={topY + 13}
        rx={width * 0.22}
        ry={8.5}
        fill={palette.highlight}
        opacity="0.48"
      />
      {/* Subtle rosy pad undertone */}
      <ellipse
        cx={cx + width * 0.05}
        cy={topY + 15}
        rx={width * 0.34}
        ry={9}
        fill={palette.blush}
        opacity="0.16"
      />

      {/* Distal interphalangeal (DIP) palmar crease */}
      <path
        d={`M ${cx - halfW * 0.66} ${dipY} Q ${cx} ${dipY + 2.6} ${cx + halfW * 0.66} ${dipY}`}
        fill="none"
        stroke={palette.crease}
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.46"
      />
      {/* Proximal interphalangeal (PIP) double palmar crease */}
      <path
        d={`M ${cx - halfW * 0.72} ${pipY - 1.5} Q ${cx} ${pipY + 1.8} ${cx + halfW * 0.72} ${pipY - 1.5}`}
        fill="none"
        stroke={palette.crease}
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.52"
      />
      <path
        d={`M ${cx - halfW * 0.62} ${pipY + 3.2} Q ${cx} ${pipY + 5.6} ${cx + halfW * 0.62} ${pipY + 3.2}`}
        fill="none"
        stroke={palette.crease}
        strokeWidth="1.05"
        strokeLinecap="round"
        opacity="0.34"
      />
      {/* MCP base crease where finger meets palm */}
      <path
        d={`M ${cx - halfW * 0.78} ${baseY + 2} Q ${cx} ${baseY + 5} ${cx + halfW * 0.78} ${baseY + 2}`}
        fill="none"
        stroke={palette.crease}
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.32"
      />
    </g>
  );
}

/**
 * Draws a realistically curled finger folded down into the palm with
 * foreshortened knuckle top, shadow cast on the palm, and soft joint folds.
 */
function CurledFinger({
  x,
  y,
  width,
  height,
  gradId,
  palette,
  tilt = 0,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  gradId: string;
  palette: SkinPalette;
  tilt?: number;
}) {
  const halfW = width / 2;
  const cx = x;
  const topY = y;
  const botY = y + height;

  const d = [
    `M ${cx - halfW * 0.94} ${topY + 11}`,
    `C ${cx - halfW * 0.95} ${topY + 2}, ${cx - halfW * 0.55} ${topY}, ${cx} ${topY}`,
    `C ${cx + halfW * 0.55} ${topY}, ${cx + halfW * 0.95} ${topY + 2}, ${cx + halfW * 0.94} ${topY + 11}`,
    `C ${cx + halfW * 1.02} ${topY + height * 0.52}, ${cx + halfW * 0.94} ${botY - 6}, ${cx + halfW * 0.62} ${botY}`,
    `C ${cx + halfW * 0.28} ${botY + 3.5}, ${cx - halfW * 0.28} ${botY + 3.5}, ${cx - halfW * 0.62} ${botY}`,
    `C ${cx - halfW * 0.94} ${botY - 6}, ${cx - halfW * 1.02} ${topY + height * 0.52}, ${cx - halfW * 0.94} ${topY + 11}`,
    'Z',
  ].join(' ');

  return (
    <g transform={tilt ? `rotate(${tilt} ${cx} ${topY + height * 0.4})` : undefined}>
      {/* Ambient occlusion shadow cast onto the palm underneath the folded finger */}
      <ellipse
        cx={cx}
        cy={botY + 4}
        rx={halfW * 0.92}
        ry={7.5}
        fill={palette.deep}
        opacity="0.34"
      />

      {/* Curled finger sculpted form */}
      <path d={d} fill={`url(#${gradId})`} stroke={palette.deep} strokeOpacity="0.34" strokeWidth="1.25" />

      {/* Top knuckle catch-light */}
      <ellipse
        cx={cx - width * 0.14}
        cy={topY + 9}
        rx={width * 0.28}
        ry={5}
        fill={palette.highlight}
        opacity="0.52"
      />

      {/* Lower folded phalanx shade where tip tucks under */}
      <path
        d={`M ${cx - halfW * 0.86} ${botY - 11} Q ${cx} ${botY - 4} ${cx + halfW * 0.86} ${botY - 11} C ${cx + halfW * 0.8} ${botY + 1}, ${cx - halfW * 0.8} ${botY + 1}, ${cx - halfW * 0.86} ${botY - 11} Z`}
        fill={palette.shadow}
        opacity="0.48"
      />

      {/* Knuckle fold wrinkle */}
      <path
        d={`M ${cx - halfW * 0.58} ${topY + height * 0.42} Q ${cx} ${topY + height * 0.48} ${cx + halfW * 0.58} ${topY + height * 0.42}`}
        fill="none"
        stroke={palette.crease}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Fingertip tuck crease */}
      <path
        d={`M ${cx - halfW * 0.66} ${botY - 10} Q ${cx} ${botY - 5.5} ${cx + halfW * 0.66} ${botY - 10}`}
        fill="none"
        stroke={palette.deep}
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.45"
      />
    </g>
  );
}

/**
 * Shared sculpted wrist, palm, thenar pad, and anatomical palm lines.
 */
function SculptedPalm({
  palmGradId,
  wristGradId,
  thenarGradId,
  palette,
  compactFist = false,
}: {
  palmGradId: string;
  wristGradId: string;
  thenarGradId: string;
  palette: SkinPalette;
  compactFist?: boolean;
}) {
  const palmTop = compactFist ? 124 : 112;
  return (
    <g>
      {/* Realistic wrist & upper forearm tapering naturally downward */}
      <path
        d="M 86 210 C 87 230, 84 252, 80 278 L 164 278 C 160 252, 158 230, 158 210 Z"
        fill={`url(#${wristGradId})`}
        stroke={palette.deep}
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />
      {/* Subtle wrist shadow right below heel of hand */}
      <path
        d="M 88 214 Q 122 224 156 214 L 157 228 Q 122 236 87 228 Z"
        fill={palette.shadow}
        opacity="0.22"
      />
      {/* Wrist flexor creases */}
      <path
        d="M 92 224 Q 122 232 152 224"
        fill="none"
        stroke={palette.crease}
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.42"
      />
      <path
        d="M 94 233 Q 122 240 150 233"
        fill="none"
        stroke={palette.crease}
        strokeWidth="1.05"
        strokeLinecap="round"
        opacity="0.28"
      />

      {/* Organic sculpted palm silhouette */}
      <path
        d={`M 74 ${palmTop + 26}
           C 72 ${palmTop + 4}, 84 ${palmTop - 2}, 102 ${palmTop - 2}
           L 148 ${palmTop + 2}
           C 166 ${palmTop + 4}, 174 ${palmTop + 18}, 173 ${palmTop + 40}
           C 172 ${palmTop + 68}, 168 ${palmTop + 88}, 156 215
           C 144 224, 100 225, 86 214
           C 72 201, 66 184, 68 164
           C 70 148, 74 140, 74 ${palmTop + 26} Z`}
        fill={`url(#${palmGradId})`}
        stroke={palette.deep}
        strokeOpacity="0.28"
        strokeWidth="1.3"
      />

      {/* Hypothenar (pinky-side heel) soft sculptural highlight */}
      <ellipse
        cx="154"
        cy="182"
        rx="15"
        ry="28"
        transform="rotate(-8 154 182)"
        fill={palette.highlight}
        opacity="0.26"
      />

      {/* Hollow of palm soft ambient depth */}
      <ellipse cx="126" cy="168" rx="22" ry="18" fill={palette.shadow} opacity="0.16" />

      {/* Thenar eminence (thumb muscle pad) warm 3D volume */}
      <path
        d="M 74 148 C 96 146, 114 164, 114 190 C 114 206, 102 217, 87 214 C 72 204, 66 184, 68 166 C 69 156, 71 151, 74 148 Z"
        fill={`url(#${thenarGradId})`}
      />

      {/* Natural anatomical palm creases (heart, head, life lines) */}
      <path
        d="M 88 152 C 106 164, 114 182, 111 210"
        fill="none"
        stroke={palette.crease}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.46"
      />
      {!compactFist && (
        <>
          <path
            d="M 89 150 C 114 150, 138 154, 158 164"
            fill="none"
            stroke={palette.crease}
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.38"
          />
          <path
            d="M 110 135 C 132 135, 152 138, 168 145"
            fill="none"
            stroke={palette.crease}
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.34"
          />
        </>
      )}
    </g>
  );
}

/**
 * Custom 3/4 side-profile anatomical human hand for ASL letter O
 * (showing the graceful curved fingers meeting the curved thumb in a clear hollow O).
 */
function SignLetterO({
  gradId,
  palmGradId,
  wristGradId,
  palette,
}: {
  gradId: string;
  palmGradId: string;
  wristGradId: string;
  palette: SkinPalette;
}) {
  return (
    <g>
      {/* Wrist & forearm entering from bottom-right */}
      <path
        d="M 102 206 C 104 232, 100 256, 94 278 L 166 278 C 166 252, 168 228, 166 202 Z"
        fill={`url(#${wristGradId})`}
        stroke={palette.deep}
        strokeOpacity="0.24"
        strokeWidth="1.2"
      />
      <path
        d="M 104 226 Q 134 234 164 224"
        fill="none"
        stroke={palette.crease}
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.4"
      />

      {/* Back layered fingers (middle, ring, pinky) visible slightly offset behind index arch */}
      <path
        d="M 140 100 C 122 64, 82 64, 68 96 C 62 110, 66 124, 78 128 C 88 131, 96 120, 96 108 C 98 94, 114 90, 126 106 Z"
        fill={palette.shadow}
        opacity="0.65"
        stroke={palette.deep}
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />

      {/* Side-angled palm & back of hand */}
      <path
        d="M 168 118 C 176 146, 176 184, 164 212 C 148 224, 114 222, 100 208 C 88 194, 86 172, 92 154 C 100 132, 118 110, 142 98 C 154 94, 164 104, 168 118 Z"
        fill={`url(#${palmGradId})`}
        stroke={palette.deep}
        strokeOpacity="0.28"
        strokeWidth="1.3"
      />

      {/* Upper curved index finger arch (foreground) forming the top of the O */}
      <path
        d="M 152 106
           C 140 62, 94 56, 72 86
           C 62 100, 62 120, 74 128
           C 84 134, 96 126, 97 116
           C 98 106, 94 102, 98 95
           C 106 83, 126 86, 134 114 Z"
        fill={`url(#${gradId})`}
        stroke={palette.deep}
        strokeOpacity="0.34"
        strokeWidth="1.3"
      />
      {/* Index knuckle light & subtle nail */}
      <ellipse cx="108" cy="74" rx="16" ry="7" transform="rotate(-14 108 74)" fill={palette.highlight} opacity="0.42" />
      <path
        d="M 70 112 C 66 118, 69 125, 76 126 C 80 124, 79 116, 74 112 Z"
        fill={palette.nail}
        stroke={palette.crease}
        strokeWidth="0.8"
        opacity="0.85"
      />

      {/* Lower curved thumb forming the bottom of the O and touching index tip */}
      <path
        d="M 116 198
           C 88 196, 62 178, 62 150
           C 62 135, 72 124, 83 125
           C 93 126, 99 135, 95 146
           C 92 154, 96 164, 110 168
           C 122 172, 130 182, 128 194 Z"
        fill={`url(#${gradId})`}
        stroke={palette.deep}
        strokeOpacity="0.34"
        strokeWidth="1.3"
      />
      {/* Thumb joint crease & thumbnail */}
      <path
        d="M 74 166 Q 86 162 94 166"
        fill="none"
        stroke={palette.crease}
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.48"
      />
      <path
        d="M 67 136 C 65 130, 70 125, 77 126 C 80 129, 77 136, 71 138 Z"
        fill={palette.nail}
        stroke={palette.crease}
        strokeWidth="0.8"
        opacity="0.88"
      />

      {/* Subtle pinch shadow right where fingertips meet */}
      <path
        d="M 72 126 Q 84 129 94 125"
        fill="none"
        stroke={palette.deep}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* Crisp highlight rim inside the hollow O opening so kids clearly see the O shape */}
      <ellipse
        cx="110"
        cy="134"
        rx="16"
        ry="24"
        fill="none"
        stroke={palette.highlight}
        strokeWidth="1.2"
        strokeDasharray="3 4"
        opacity="0.35"
      />
    </g>
  );
}

/**
 * Renders the anatomically realistic human hand for any of the 11 ASL letters.
 */
function HumanHandSVG({
  letter,
  palette,
  mirrored,
  compact,
}: {
  letter: SignLetter;
  palette: SkinPalette;
  mirrored: boolean;
  compact: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const fingerGradId = `${uid}-finger`;
  const curlGradId = `${uid}-curl`;
  const palmGradId = `${uid}-palm`;
  const wristGradId = `${uid}-wrist`;
  const thenarGradId = `${uid}-thenar`;
  const thumbGradId = `${uid}-thumb`;
  const shadowFilterId = `${uid}-shadow`;

  const isFist = letter === 'A' || letter === 'S';

  return (
    <svg
      viewBox="0 0 240 280"
      className={
        compact
          ? 'w-32 h-36 sm:w-36 sm:h-40 select-none overflow-visible'
          : 'w-44 h-52 md:w-52 md:h-60 select-none overflow-visible'
      }
      aria-label={`Realistic human hand signing ASL letter ${letter}`}
    >
      <defs>
        {/* Cylindrical 5-stop skin lighting for extended fingers */}
        <linearGradient id={fingerGradId} x1="0%" y1="15%" x2="100%" y2="25%">
          <stop offset="0%" stopColor={palette.mid} />
          <stop offset="22%" stopColor={palette.highlight} />
          <stop offset="52%" stopColor={palette.base} />
          <stop offset="84%" stopColor={palette.shadow} />
          <stop offset="100%" stopColor={palette.mid} />
        </linearGradient>

        {/* Vertical-sculpted lighting for curled fingers */}
        <linearGradient id={curlGradId} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="38%" stopColor={palette.base} />
          <stop offset="76%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.shadow} />
        </linearGradient>

        {/* Warm multi-directional palm lighting */}
        <radialGradient id={palmGradId} cx="38%" cy="35%" r="72%">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="46%" stopColor={palette.base} />
          <stop offset="82%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.shadow} />
        </radialGradient>

        {/* Wrist cylindrical taper shading */}
        <linearGradient id={wristGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={palette.shadow} />
          <stop offset="28%" stopColor={palette.base} />
          <stop offset="58%" stopColor={palette.highlight} />
          <stop offset="86%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.shadow} />
        </linearGradient>

        {/* Thenar muscle pad soft round shading */}
        <radialGradient id={thenarGradId} cx="36%" cy="34%" r="68%">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="58%" stopColor={palette.base} />
          <stop offset="100%" stopColor={palette.shadow} stopOpacity="0.6" />
        </radialGradient>

        {/* Thumb directional shading */}
        <linearGradient id={thumbGradId} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="45%" stopColor={palette.base} />
          <stop offset="85%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.shadow} />
        </linearGradient>

        {/* Soft studio drop shadow */}
        <filter id={shadowFilterId} x="-20%" y="-15%" width="140%" height="135%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#0f172a" floodOpacity="0.16" />
        </filter>
      </defs>

      <g
        filter={`url(#${shadowFilterId})`}
        transform={mirrored ? 'translate(240, 0) scale(-1, 1)' : undefined}
      >
        {letter === 'O' ? (
          <SignLetterO
            gradId={curlGradId}
            palmGradId={palmGradId}
            wristGradId={wristGradId}
            palette={palette}
          />
        ) : (
          <>
            {/* 1. EXTENDED FINGERS (rendered seamlessly into upper palm) */}
            {letter === 'B' && (
              <g>
                <ExtendedFinger x={89} topY={32} baseY={118} width={22} gradId={fingerGradId} palette={palette} />
                <ExtendedFinger x={112} topY={20} baseY={116} width={23} gradId={fingerGradId} palette={palette} />
                <ExtendedFinger x={135} topY={30} baseY={118} width={22} gradId={fingerGradId} palette={palette} />
                <ExtendedFinger x={156} topY={50} baseY={124} width={19} gradId={fingerGradId} palette={palette} />
              </g>
            )}

            {letter === 'D' && (
              <ExtendedFinger x={91} topY={24} baseY={118} width={23} gradId={fingerGradId} palette={palette} />
            )}

            {letter === 'F' && (
              <g>
                <ExtendedFinger
                  x={113}
                  topY={22}
                  baseY={118}
                  width={22.5}
                  angle={-5}
                  pivotX={113}
                  pivotY={118}
                  gradId={fingerGradId}
                  palette={palette}
                />
                <ExtendedFinger
                  x={136}
                  topY={30}
                  baseY={120}
                  width={21.5}
                  angle={5}
                  pivotX={136}
                  pivotY={120}
                  gradId={fingerGradId}
                  palette={palette}
                />
                <ExtendedFinger
                  x={157}
                  topY={50}
                  baseY={126}
                  width={19}
                  angle={14}
                  pivotX={157}
                  pivotY={126}
                  gradId={fingerGradId}
                  palette={palette}
                />
              </g>
            )}

            {letter === 'L' && (
              <ExtendedFinger x={90} topY={22} baseY={118} width={23} gradId={fingerGradId} palette={palette} />
            )}

            {letter === 'U' && (
              <g>
                <ExtendedFinger x={94} topY={28} baseY={118} width={22.5} gradId={fingerGradId} palette={palette} />
                <ExtendedFinger x={117} topY={18} baseY={116} width={23} gradId={fingerGradId} palette={palette} />
              </g>
            )}

            {letter === 'V' && (
              <g>
                <ExtendedFinger
                  x={92}
                  topY={28}
                  baseY={118}
                  width={22.5}
                  angle={-13}
                  pivotX={95}
                  pivotY={118}
                  gradId={fingerGradId}
                  palette={palette}
                />
                <ExtendedFinger
                  x={116}
                  topY={20}
                  baseY={116}
                  width={23}
                  angle={13}
                  pivotX={113}
                  pivotY={116}
                  gradId={fingerGradId}
                  palette={palette}
                />
              </g>
            )}

            {letter === 'W' && (
              <g>
                <ExtendedFinger
                  x={91}
                  topY={28}
                  baseY={118}
                  width={22}
                  angle={-14}
                  pivotX={95}
                  pivotY={118}
                  gradId={fingerGradId}
                  palette={palette}
                />
                <ExtendedFinger x={114} topY={18} baseY={116} width={22.5} gradId={fingerGradId} palette={palette} />
                <ExtendedFinger
                  x={137}
                  topY={28}
                  baseY={118}
                  width={21.5}
                  angle={14}
                  pivotX={133}
                  pivotY={118}
                  gradId={fingerGradId}
                  palette={palette}
                />
              </g>
            )}

            {letter === 'Y' && (
              <ExtendedFinger
                x={160}
                topY={54}
                baseY={126}
                width={19.5}
                angle={30}
                pivotX={155}
                pivotY={128}
                gradId={fingerGradId}
                palette={palette}
              />
            )}

            {/* 2. SCULPTED HUMAN PALM & WRIST */}
            <SculptedPalm
              palmGradId={palmGradId}
              wristGradId={wristGradId}
              thenarGradId={thenarGradId}
              palette={palette}
              compactFist={isFist}
            />

            {/* 3. CURLED FINGERS FOLDED INTO PALM */}
            {(letter === 'A' || letter === 'S') && (
              <g>
                <CurledFinger x={90} y={102} width={24} height={58} gradId={curlGradId} palette={palette} />
                <CurledFinger x={114} y={97} width={24.5} height={63} gradId={curlGradId} palette={palette} />
                <CurledFinger x={138} y={102} width={23.5} height={58} gradId={curlGradId} palette={palette} />
                <CurledFinger x={159} y={112} width={21} height={49} gradId={curlGradId} palette={palette} />
              </g>
            )}

            {letter === 'L' && (
              <g>
                <CurledFinger x={114} y={104} width={24} height={54} gradId={curlGradId} palette={palette} />
                <CurledFinger x={138} y={107} width={23} height={52} gradId={curlGradId} palette={palette} />
                <CurledFinger x={159} y={115} width={20.5} height={45} gradId={curlGradId} palette={palette} />
              </g>
            )}

            {(letter === 'U' || letter === 'V') && (
              <g>
                <CurledFinger x={138} y={108} width={23} height={52} gradId={curlGradId} palette={palette} />
                <CurledFinger x={159} y={116} width={20.5} height={45} gradId={curlGradId} palette={palette} />
              </g>
            )}

            {letter === 'W' && (
              <CurledFinger x={158} y={116} width={21} height={46} gradId={curlGradId} palette={palette} />
            )}

            {letter === 'Y' && (
              <g>
                <CurledFinger x={91} y={106} width={23.5} height={54} gradId={curlGradId} palette={palette} />
                <CurledFinger x={115} y={102} width={24} height={58} gradId={curlGradId} palette={palette} />
                <CurledFinger x={138} y={107} width={23} height={53} gradId={curlGradId} palette={palette} />
              </g>
            )}

            {/* D: Middle, ring & pinky curve forward neatly to meet the thumb */}
            {letter === 'D' && (
              <g>
                <CurledFinger x={158} y={116} width={20} height={44} gradId={curlGradId} palette={palette} />
                <CurledFinger x={138} y={108} width={22} height={49} gradId={curlGradId} palette={palette} />
                {/* Middle finger curving forward to touch thumb tip */}
                <path
                  d="M 104 106 C 108 94, 126 95, 128 110 C 130 128, 124 146, 112 152 C 102 156, 94 146, 98 134 C 101 124, 102 114, 104 106 Z"
                  fill={`url(#${curlGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.34"
                  strokeWidth="1.25"
                />
                <ellipse cx="114" cy="112" rx="7" ry="4" fill={palette.highlight} opacity="0.45" />
              </g>
            )}

            {/* F: Curved index finger pinching tip-to-tip with thumb to form the clear circular OK gap */}
            {letter === 'F' && (
              <g>
                {/* Index finger curving down-left into a rounded top half of the pinch ring */}
                <path
                  d="M 101 114
                     C 98 88, 72 86, 62 108
                     C 56 121, 61 136, 72 140
                     C 82 143, 91 136, 90 127
                     C 89 120, 82 118, 83 112
                     C 85 106, 93 108, 95 122 Z"
                  fill={`url(#${curlGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.34"
                  strokeWidth="1.25"
                />
                <ellipse cx="78" cy="100" rx="9" ry="4.5" transform="rotate(-18 78 100)" fill={palette.highlight} opacity="0.42" />
              </g>
            )}

            {/* 4. ANATOMICAL THUMB POSITIONS (distinct for every ASL letter!) */}

            {/* A: Thumb pressed straight upright alongside the curled index finger */}
            {letter === 'A' && (
              <g>
                {/* Cast shadow on index side */}
                <path
                  d="M 78 116 L 85 118 L 86 178 L 76 176 Z"
                  fill={palette.deep}
                  opacity="0.22"
                />
                <path
                  d="M 68 184
                     C 56 172, 54 148, 56 126
                     C 57 108, 59 94, 68 92
                     C 77 90, 82 101, 82 117
                     C 82 134, 83 152, 86 168
                     C 87 180, 78 190, 68 184 Z"
                  fill={`url(#${thumbGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.34"
                  strokeWidth="1.3"
                />
                {/* Realistic side-angle thumbnail */}
                <path
                  d="M 60 100 C 59 95, 64 93, 68 95 C 69 102, 67 109, 62 110 C 59 108, 59 103, 60 100 Z"
                  fill={palette.nail}
                  stroke={palette.crease}
                  strokeWidth="0.8"
                  opacity="0.9"
                />
                <path
                  d="M 60 130 Q 70 128 79 132"
                  fill="none"
                  stroke={palette.crease}
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  opacity="0.45"
                />
              </g>
            )}

            {/* B: Thumb neatly folded across center of open palm */}
            {letter === 'B' && (
              <g>
                {/* Soft shadow beneath tucked thumb onto palm */}
                <path
                  d="M 76 154 C 96 144, 124 146, 138 156 C 142 166, 132 178, 114 176 C 96 174, 82 176, 74 170 Z"
                  fill={palette.deep}
                  opacity="0.24"
                />
                <path
                  d="M 70 184
                     C 66 168, 74 150, 92 146
                     C 110 142, 130 144, 137 153
                     C 142 160, 136 170, 124 171
                     C 108 172, 96 172, 86 184
                     C 80 190, 72 190, 70 184 Z"
                  fill={`url(#${thumbGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.34"
                  strokeWidth="1.3"
                />
                {/* Thumb joint crease & subtle nail tip */}
                <path
                  d="M 108 147 Q 106 158 109 169"
                  fill="none"
                  stroke={palette.crease}
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  opacity="0.45"
                />
                <path
                  d="M 127 148 C 134 149, 137 154, 134 160 C 129 161, 126 157, 127 148 Z"
                  fill={palette.nail}
                  opacity="0.8"
                />
              </g>
            )}

            {/* D: Thumb curving upward-right to touch the curled middle fingertip */}
            {letter === 'D' && (
              <g>
                <path
                  d="M 72 184
                     C 64 168, 68 146, 84 139
                     C 94 135, 108 137, 111 146
                     C 113 154, 106 162, 96 164
                     C 86 166, 86 178, 82 186 Z"
                  fill={`url(#${thumbGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.34"
                  strokeWidth="1.3"
                />
                <path
                  d="M 88 143 Q 87 154 91 162"
                  fill="none"
                  stroke={palette.crease}
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  opacity="0.46"
                />
                <path
                  d="M 99 142 C 106 142, 110 147, 107 153 C 102 154, 99 149, 99 142 Z"
                  fill={palette.nail}
                  opacity="0.82"
                />
              </g>
            )}

            {/* F: Thumb curving upward-left to meet index fingertip in a crisp OK circle */}
            {letter === 'F' && (
              <g>
                <path
                  d="M 76 190
                     C 58 182, 50 162, 56 145
                     C 60 135, 70 131, 79 135
                     C 87 139, 89 148, 84 156
                     C 79 163, 83 172, 92 178 Z"
                  fill={`url(#${thumbGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.34"
                  strokeWidth="1.3"
                />
                <path
                  d="M 62 158 Q 73 156 80 160"
                  fill="none"
                  stroke={palette.crease}
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  opacity="0.45"
                />
                {/* Pinch contact shadow */}
                <path
                  d="M 64 136 Q 74 140 84 137"
                  fill="none"
                  stroke={palette.deep}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.42"
                />
              </g>
            )}

            {/* L: Thumb stretched horizontally out to the left forming a crisp human L */}
            {letter === 'L' && (
              <g>
                <path
                  d="M 82 184
                     C 66 178, 46 174, 24 166
                     C 14 162, 11 151, 17 143
                     C 23 136, 36 138, 48 142
                     C 62 146, 74 148, 82 138
                     C 88 152, 90 170, 82 184 Z"
                  fill={`url(#${thumbGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.32"
                  strokeWidth="1.3"
                />
                {/* Thumb highlight & IP joint crease */}
                <ellipse
                  cx="32"
                  cy="148"
                  rx="11"
                  ry="4.2"
                  transform="rotate(14 32 148)"
                  fill={palette.highlight}
                  opacity="0.46"
                />
                <path
                  d="M 46 144 Q 44 156 46 168"
                  fill="none"
                  stroke={palette.crease}
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  opacity="0.48"
                />
                <path
                  d="M 68 148 Q 64 161 68 174"
                  fill="none"
                  stroke={palette.crease}
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  opacity="0.34"
                />
              </g>
            )}

            {/* S: Thumb wrapped firmly horizontally across the FRONT of the curled fingers */}
            {letter === 'S' && (
              <g>
                {/* Clear cast shadow on the curled fingers behind the thumb */}
                <path
                  d="M 72 132 C 98 124, 134 128, 152 140 C 154 152, 144 162, 126 160 C 102 158, 82 162, 72 154 Z"
                  fill={palette.deep}
                  opacity="0.32"
                />
                <path
                  d="M 68 174
                     C 62 154, 68 134, 86 128
                     C 108 122, 138 124, 148 134
                     C 155 141, 151 154, 138 155
                     C 118 157, 98 154, 86 168
                     C 78 176, 71 180, 68 174 Z"
                  fill={`url(#${thumbGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.36"
                  strokeWidth="1.35"
                />
                {/* Thumb knuckle highlight, crease & front-facing thumbnail */}
                <ellipse cx="106" cy="134" rx="18" ry="4.5" fill={palette.highlight} opacity="0.42" />
                <path
                  d="M 114 126 Q 112 138 115 152"
                  fill="none"
                  stroke={palette.crease}
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  opacity="0.48"
                />
                <path
                  d="M 134 130 C 143 130, 148 136, 146 144 C 142 149, 134 148, 133 140 C 132 135, 132 132, 134 130 Z"
                  fill={palette.nail}
                  stroke={palette.crease}
                  strokeWidth="0.9"
                />
                <path
                  d="M 142 133 C 146 135, 147 140, 144 144"
                  fill="none"
                  stroke={palette.nailEdge}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* U & V: Thumb resting diagonally across the curled ring finger */}
            {(letter === 'U' || letter === 'V') && (
              <g>
                <path
                  d="M 74 156 C 98 144, 128 140, 145 148 C 148 158, 138 170, 118 170 C 98 170, 82 174, 74 166 Z"
                  fill={palette.deep}
                  opacity="0.25"
                />
                <path
                  d="M 68 184
                     C 64 166, 74 148, 94 142
                     C 114 136, 134 136, 142 144
                     C 148 150, 142 162, 128 164
                     C 110 166, 94 168, 84 182
                     C 78 189, 71 190, 68 184 Z"
                  fill={`url(#${thumbGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.34"
                  strokeWidth="1.3"
                />
                <path
                  d="M 110 140 Q 108 151 112 162"
                  fill="none"
                  stroke={palette.crease}
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  opacity="0.45"
                />
                <path
                  d="M 130 140 C 138 140, 142 145, 139 152 C 134 154, 129 150, 130 140 Z"
                  fill={palette.nail}
                  opacity="0.84"
                />
              </g>
            )}

            {/* W: Thumb reaching smoothly across lower palm to hold the curled pinky */}
            {letter === 'W' && (
              <g>
                <path
                  d="M 76 158 C 106 148, 142 146, 160 152 C 164 162, 154 174, 132 174 C 106 174, 86 176, 76 170 Z"
                  fill={palette.deep}
                  opacity="0.24"
                />
                <path
                  d="M 70 186
                     C 66 168, 78 152, 100 148
                     C 124 144, 148 142, 158 150
                     C 164 156, 158 166, 144 168
                     C 122 170, 100 172, 86 184
                     C 80 190, 72 191, 70 186 Z"
                  fill={`url(#${thumbGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.34"
                  strokeWidth="1.3"
                />
                <path
                  d="M 122 146 Q 120 157 124 167"
                  fill="none"
                  stroke={palette.crease}
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  opacity="0.44"
                />
                <path
                  d="M 146 146 C 154 146, 158 151, 155 157 C 150 159, 145 155, 146 146 Z"
                  fill={palette.nail}
                  opacity="0.84"
                />
              </g>
            )}

            {/* Y: Thumb stretched boldly outward diagonally up-left */}
            {letter === 'Y' && (
              <g>
                <path
                  d="M 78 182
                     C 60 170, 42 156, 22 138
                     C 14 130, 14 118, 22 113
                     C 30 108, 41 114, 52 124
                     C 64 135, 74 142, 82 140
                     C 88 154, 88 172, 78 182 Z"
                  fill={`url(#${thumbGradId})`}
                  stroke={palette.deep}
                  strokeOpacity="0.34"
                  strokeWidth="1.3"
                />
                <ellipse
                  cx="35"
                  cy="126"
                  rx="11"
                  ry="4.2"
                  transform="rotate(38 35 126)"
                  fill={palette.highlight}
                  opacity="0.45"
                />
                <path
                  d="M 48 126 Q 42 136 39 147"
                  fill="none"
                  stroke={palette.crease}
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  opacity="0.46"
                />
              </g>
            )}
          </>
        )}
      </g>
    </svg>
  );
}

export interface RealisticSignHandProps {
  letter: SignLetter;
  lang: LanguageCode;
  compact?: boolean;
  showControls?: boolean;
}

export function RealisticSignHand({
  letter,
  lang,
  compact = false,
  showControls = true,
}: RealisticSignHandProps) {
  const [skinTone, setSkinTone] = useState<SkinToneId>(() => loadSavedSkinTone());
  const [mirrored, setMirrored] = useState(false);

  const palette = SKIN_TONES.find((t) => t.id === skinTone) ?? SKIN_TONES[1];
  const hintText = SIGN_HINTS[letter][lang] || SIGN_HINTS[letter].en;

  const selectTone = (id: SkinToneId) => {
    setSkinTone(id);
    try {
      window.localStorage.setItem(SKIN_STORAGE_KEY, id);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="flex items-center justify-center gap-4 sm:gap-6 w-full">
        {/* Soft studio-lit card framing the realistic human hand */}
        <div
          className={`relative flex items-end justify-center rounded-3xl bg-gradient-to-b from-amber-50/80 via-white to-slate-100/90 border border-slate-200/90 shadow-inner overflow-hidden ${
            compact ? 'px-3 pt-2 pb-0' : 'px-5 pt-3 pb-0'
          }`}
        >
          <HumanHandSVG letter={letter} palette={palette} mirrored={mirrored} compact={compact} />
        </div>

        <div className="flex flex-col items-center text-center max-w-[170px]">
          <span
            className={`font-display font-extrabold text-amber-600 leading-none ${
              compact ? 'text-6xl sm:text-7xl' : 'text-7xl md:text-8xl'
            }`}
          >
            {letter}
          </span>
          <span className="mt-2 text-xs sm:text-sm font-medium text-slate-600 leading-snug">
            {hintText}
          </span>
        </div>
      </div>

      {/* Inclusive human skin tone selector + Left/Right hand mirror toggle */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <div className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-full border border-slate-200 shadow-2xs">
            {SKIN_TONES.map((tone) => {
              const active = tone.id === skinTone;
              return (
                <button
                  key={tone.id}
                  type="button"
                  onClick={() => selectTone(tone.id)}
                  aria-label={`Hand skin tone ${tone.id}`}
                  aria-pressed={active}
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                    active ? 'ring-2 ring-offset-1 ring-amber-500 scale-110' : 'hover:scale-105 opacity-85 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: tone.swatch }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMirrored((m) => !m)}
            aria-pressed={mirrored}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-full border transition-colors cursor-pointer ${
              mirrored
                ? 'bg-amber-100 border-amber-300 text-amber-900'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FlipHorizontal2 className="w-3.5 h-3.5" />
            <span>{MIRROR_LABELS[lang]}</span>
          </button>
        </div>
      )}
    </div>
  );
}
