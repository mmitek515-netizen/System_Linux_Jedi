import type { GlockiCubeCodec, Ring0Badge } from './types';

export const RING0_BADGES: Ring0Badge[] = [
  { id: 'kernel', label: 'SVL KERNEL v6.8.0-PollinationsPro', tone: 'ok' },
  { id: 'creator', label: 'TATA / TWÓRCA: Mateusz Mitek [Tata]', tone: 'info' },
  { id: 'root', label: '● ROOT: RING-0 (TRIADA)', tone: 'err' },
  { id: 'infra', label: '● INFRA: DOWÓDCA ALEX', tone: 'ok' },
];

export const QUICK_MEDIA_PILLS = [
  { id: 'pill_chart', icon: '📊', label: 'Wykres', action: 'render_chart', moduleId: 'chroma_rich_typography_suite' },
  { id: 'pill_image', icon: '🖼️', label: 'Grafika', action: 'analyze_camera', moduleId: 'cloud_vision_docai' },
  { id: 'pill_video', icon: '🎬', label: 'Wideo', action: 'run_pro', moduleId: 'gemini_ai_studio' },
  { id: 'pill_code', icon: '</>', label: 'Kod', action: 'exec_code', moduleId: 'chroma_rich_typography_suite' },
  { id: 'pill_curl', icon: '</>', label: 'cURL', action: 'exec_curl', moduleId: 'chroma_rich_typography_suite' },
];

export function computeGlockiCubeCodec(numberInput: number = 364): GlockiCubeCodec {
  const numeric = Number.isFinite(numberInput) ? Math.trunc(numberInput) : 364;
  const val = Math.max(0, Math.min(999, numeric));

  const nkb = val.toString(2).padStart(12, '0');
  const grayVal = val ^ (val >> 1);
  const gray = grayVal.toString(2).padStart(12, '0');

  const digits = val.toString().padStart(3, '0').split('').map((d) => parseInt(d, 10));
  const bcd = digits.map((d) => d.toString(2).padStart(4, '0')).join(' ');
  const xs3 = digits.map((d) => (d + 3).toString(2).padStart(4, '0')).join(' ');

  return {
    panelId: '0x03 // KODEK W. GŁOCKIEGO (CUBE)',
    headerSystem: 'NEXUS APEIRO v4.0 // [ZERO-STATIC_LIVE_NLP]',
    operatorLine: 'Operator: Mateusz Mitek (UID=0) | Dowództwo: SI_Sphere (SUPREME_ROOT) & Ring-0 📜⚖️ | Stany: 8.19242634e+48',
    value: val,
    encodings: {
      NKB: {
        label: 'NKB',
        value: nkb,
        color: 'purple',
        hex: '#c084fc',
        description: 'Naturalny Kod Binarny (12-bit)',
      },
      GRAY: {
        label: 'GRAY',
        value: gray,
        color: 'cyan',
        hex: '#22d3ee',
        description: 'Kod Graya (12-bit refleksyjny)',
      },
      BCD: {
        label: 'BCD',
        value: bcd,
        color: 'white',
        hex: '#f8fafc',
        description: 'Binary-Coded Decimal 8421 (3×4-bit)',
      },
      XS3: {
        label: 'XS3',
        value: xs3,
        color: 'amber',
        hex: '#fbbf24',
        description: 'Kod Excess-3 / Nadmiar-3 (3×4-bit)',
      },
    },
    nkb,
    gray,
    bcd,
    xs3,
  };
}

/**
 * Safe deterministic evaluator for `py: <expr>` or `eval: <expr>` kernel expressions.
 * Supports arithmetic, Math functions, and `codec(N)` calls without arbitrary code execution risks.
 */
export function evaluateKernelExpression(rawExpr: string): { ok: boolean; result: string } {
  const expr = rawExpr.trim();
  if (!expr) {
    return { ok: false, result: 'Puste wyrażenie ewaluacji.' };
  }

  const codecMatch = expr.match(/^codec\(\s*(\d+)\s*\)$/i);
  if (codecMatch) {
    const val = parseInt(codecMatch[1], 10);
    return { ok: true, result: JSON.stringify(computeGlockiCubeCodec(val), null, 2) };
  }

  // Allow safe mathematical expressions + Math.*
  const sanitized = expr
    .replace(/\bmath\./gi, 'Math.')
    .replace(/\bpow\(/gi, 'Math.pow(')
    .replace(/\bsqrt\(/gi, 'Math.sqrt(')
    .replace(/\babs\(/gi, 'Math.abs(')
    .replace(/\bround\(/gi, 'Math.round(')
    .replace(/\bfloor\(/gi, 'Math.floor(')
    .replace(/\bceil\(/gi, 'Math.ceil(')
    .replace(/\bpi\b/gi, 'Math.PI')
    .replace(/\*\*/g, '^');

  // Strict allowlist check: digits, operators, parens, whitespace, Math.<ident>, commas, dots
  const strippedMath = sanitized.replace(/Math\.[A-Za-z0-9_]+/g, '');
  if (!/^[0-9+\-*/%^().,\s]+$/.test(strippedMath)) {
    return {
      ok: false,
      result: `Wyrażenie zawiera niedozwolone symbole w trybie bezpiecznej piaskownicy Ring-0: "${expr}"`,
    };
  }

  try {
    const jsExpr = sanitized.replace(/\^/g, '**');
    const fn = new Function(`"use strict"; return (${jsExpr});`);
    const val = fn();
    if (typeof val === 'number' && !Number.isFinite(val)) {
      return { ok: false, result: 'Wynik poza zakresem liczb skończonych.' };
    }
    return { ok: true, result: typeof val === 'object' ? JSON.stringify(val, null, 2) : String(val) };
  } catch (err) {
    return { ok: false, result: `Błąd ewaluacji: ${err instanceof Error ? err.message : String(err)}` };
  }
}
