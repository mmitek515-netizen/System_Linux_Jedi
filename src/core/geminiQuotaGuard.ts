export type GeminiErrorKind = 'quota' | 'auth' | 'not_found' | 'transient' | 'other';

export function classifyGeminiError(rawErr: string): GeminiErrorKind {
  const msg = rawErr || '';
  if (/429|RESOURCE_EXHAUSTED|quota exceeded|rate[- ]limit/i.test(msg)) {
    return 'quota';
  }
  if (/403|PERMISSION_DENIED|API_KEY_INVALID|API key not valid/i.test(msg)) {
    return 'auth';
  }
  if (/404|NOT_FOUND/i.test(msg)) {
    return 'not_found';
  }
  if (/\b50[0234]\b|UNAVAILABLE|DEADLINE_EXCEEDED|ECONNRESET|ETIMEDOUT|fetch failed/i.test(msg)) {
    return 'transient';
  }
  return 'other';
}

export function parseRetryDelaySeconds(rawErr: string, fallbackSeconds = 900): number {
  const msg = rawErr || '';

  // 1. Structured RetryInfo JSON: "retryDelay": "3714s" or "3714.2s"
  const jsonMatch = msg.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i);
  if (jsonMatch) {
    const parsed = Math.ceil(Number.parseFloat(jsonMatch[1]));
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.min(86_400, Math.max(30, parsed));
    }
  }

  // 2. Human-readable duration: "Please retry in 1h1m54.123s" or "retry in 45s" or "retry in 12m30s"
  const humanMatch = msg.match(/retry in\s+(?:(\d+)h)?(?:(\d+)m)?(\d+(?:\.\d+)?)s/i);
  if (humanMatch) {
    const hours = humanMatch[1] ? Number.parseInt(humanMatch[1], 10) : 0;
    const mins = humanMatch[2] ? Number.parseInt(humanMatch[2], 10) : 0;
    const secs = humanMatch[3] ? Math.ceil(Number.parseFloat(humanMatch[3])) : 0;
    const total = hours * 3600 + mins * 60 + secs;
    if (Number.isFinite(total) && total > 0) {
      return Math.min(86_400, Math.max(30, total));
    }
  }

  return Math.min(86_400, Math.max(30, fallbackSeconds));
}

export function formatCooldownHuman(seconds: number): string {
  const safe = Math.max(1, Math.ceil(seconds));
  if (safe >= 3600) {
    const h = Math.floor(safe / 3600);
    const m = Math.ceil((safe % 3600) / 60);
    if (m >= 60) return `${h + 1} godz.`;
    return m > 0 ? `${h} godz. ${m} min` : `${h} godz.`;
  }
  if (safe >= 60) {
    const m = Math.ceil(safe / 60);
    return `${m} min`;
  }
  return `${safe} sek.`;
}

export function formatQuotaExceededMessage(retrySeconds: number): string {
  const waitText = formatCooldownHuman(retrySeconds);
  return (
    `Wyczerpano dzienny limit zapytań Free Tier dla Gemini API (429 RESOURCE_EXHAUSTED). ` +
    `Kolejna automatyczna próba za ok. ${waitText}. ` +
    `Aby zwiększyć limit i odblokować nieprzerwaną rozmowę AI, wybierz klucz z aktywnym rozliczeniem w panelu Settings > Secrets. ` +
    `Lokalne polecenia systemowe (np. "Raport z układu słonecznego", "kernel status", "google vpn", "chroma 364", "py: 364 * 10") oraz studio Render Engine (tryb Procedural) działają bez limitu.`
  );
}

export class ModelQuotaTracker {
  private readonly cooldownUntil = new Map<string, number>();

  markRateLimited(model: string, rawErr: string, nowMs = Date.now()): number {
    const retrySeconds = parseRetryDelaySeconds(rawErr);
    this.cooldownUntil.set(model, nowMs + retrySeconds * 1000);
    return retrySeconds;
  }

  getReadyModels(candidates: readonly string[], nowMs = Date.now()): string[] {
    return candidates.filter((m) => (this.cooldownUntil.get(m) ?? 0) <= nowMs);
  }

  getShortestCooldownSeconds(candidates: readonly string[], nowMs = Date.now()): number {
    let shortestMs = Number.POSITIVE_INFINITY;
    for (const m of candidates) {
      const until = this.cooldownUntil.get(m) ?? 0;
      const remaining = until - nowMs;
      if (remaining <= 0) return 0;
      if (remaining < shortestMs) shortestMs = remaining;
    }
    return Number.isFinite(shortestMs) ? Math.ceil(shortestMs / 1000) : 0;
  }

  clearAll(): void {
    this.cooldownUntil.clear();
  }
}
