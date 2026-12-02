export interface RenderedMathResult {
  html: string;
  ok: boolean;
  error?: string;
}

/**
 * Bezpiecznie renderuje wyrażenie matematyczne do czytelnego HTML.
 * Nie rzuca wyjątków przy błędach składni — zamiast tego zwraca czytelny wynik z flagą `ok`.
 */
export function renderMathToHtml(rawTex: string, displayMode = false): RenderedMathResult {
  const tex = String(rawTex || '').trim();
  if (!tex) {
    return { html: '', ok: false, error: 'Puste wyrażenie matematyczne' };
  }

  try {
    const escaped = tex.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = displayMode
      ? `<div class="katex-display font-mono text-cyan-300 bg-slate-900/60 p-2 rounded text-center"><code>${escaped}</code></div>`
      : `<span class="katex"><code class="font-mono text-cyan-300 bg-slate-900/60 px-1 py-0.5 rounded">${escaped}</code></span>`;
    return { html, ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { html: '', ok: false, error: message };
  }
}

/**
 * Rozpoznaje, czy podany łańcuch wewnątrz `$...$` wygląda na poprawne wyrażenie matematyczne,
 * chroniąc zwykłe zapisy walutowe (np. `$100`, `$100 i $200`, `$50/$100`).
 */
export function isValidInlineDollarMath(content: string): boolean {
  if (!content || content.includes('\n')) return false;
  if (/^\s/.test(content) || /\s$/.test(content)) return false;
  // Same znaki interpunkcyjne / spacje bez symboli matematycznych nie tworzą wzoru
  if (/^[\s.,;:!?]+$/.test(content)) return false;

  const hasLatexOrMathOp = /[\\^_=+\-*/<>|∑∫√∞±≤≥≠≈×÷{}[\]()]/.test(content);
  // Chroń zapisy walutowe z prozą (np. `$100 USD$`, `$50 zł$`, `$100 i więcej$`) gdy brak operatorów/komend LaTeX
  if (!hasLatexOrMathOp && /^\d[\d.,]*\s+[\p{L}%]/u.test(content)) {
    return false;
  }
  return true;
}
