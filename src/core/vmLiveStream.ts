export interface VmLiveStreamConfigState {
  missionActive: boolean;
  configuredEndpointUrl: string | null;
  targetNodeLabel: string;
  protocol: 'RFB_NOVNC_WSS';
  scaleToViewport: boolean;
  viewOnly: boolean;
  qualityLevel: number;
  compressionLevel: number;
  lastUpdatedIso: string;
}

export type VmEndpointValidationResult =
  | {
      ok: true;
      normalizedUrl: string;
      host: string;
      protocol: 'wss:' | 'ws:';
    }
  | {
      ok: false;
      error: string;
    };

function isPrivateOrBlockedHostname(hostname: string): boolean {
  const clean = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!clean) return true;

  if (
    clean === 'localhost' ||
    clean === 'localhost.localdomain' ||
    clean === '0.0.0.0' ||
    clean === '::1' ||
    clean === '::' ||
    clean.endsWith('.localhost') ||
    clean.endsWith('.local') ||
    clean.endsWith('.internal') ||
    clean === 'metadata.google.internal'
  ) {
    return true;
  }

  // IPv6 unique local (fc00::/7) or link-local (fe80::/10) or mapped v4
  if (
    clean.startsWith('fc') ||
    clean.startsWith('fd') ||
    clean.startsWith('fe80:') ||
    clean.startsWith('::ffff:')
  ) {
    return true;
  }

  // IPv4 dotted quad check
  const ipv4Match = clean.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    const c = Number(ipv4Match[3]);
    const d = Number(ipv4Match[4]);
    if ([a, b, c, d].some((octet) => Number.isNaN(octet) || octet < 0 || octet > 255)) {
      return true;
    }
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // Cloud metadata / link-local
    if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918
    if (a === 192 && b === 168) return true; // RFC1918
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT / Tailscale raw private IP
  }

  return false;
}

export function validateVmStreamEndpointUrl(
  rawUrl: string,
  options?: { allowPlainWs?: boolean; allowPrivateHost?: boolean }
): VmEndpointValidationResult {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!trimmed) {
    return { ok: false, error: 'Podaj publiczny adres tunelu WebSocket (np. wss://twoj-tunel.trycloudflare.com).' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Nieprawidłowy format adresu URL. Użyj adresu zaczynającego się od wss://.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: 'Nie umieszczaj loginu ani hasła w adresie URL — użyj pola hasła sesji.' };
  }

  if (parsed.search || parsed.hash) {
    return {
      ok: false,
      error: 'Parametry zapytania i fragmenty URL są niedozwolone; nie umieszczaj tokenów ani sekretów w adresie.',
    };
  }

  if (parsed.protocol !== 'wss:' && parsed.protocol !== 'ws:') {
    return { ok: false, error: 'Dozwolony jest wyłącznie protokół WebSocket (wss://).' };
  }

  if (parsed.protocol === 'ws:' && !options?.allowPlainWs) {
    return {
      ok: false,
      error: 'Wymagany jest szyfrowany tunel wss:// (niezabezpieczony ws:// nie przejdzie przez HTTPS w przeglądarce).',
    };
  }

  if (!options?.allowPrivateHost && isPrivateOrBlockedHostname(parsed.hostname)) {
    return {
      ok: false,
      error: `Adres prywatny/lokalny (${parsed.hostname}) nie jest osiągalny z serwera chmurowego. Wystaw port 6080 przez tunel publiczny wss:// (np. cloudflared lub Tailscale Funnel).`,
    };
  }

  return {
    ok: true,
    normalizedUrl: parsed.toString(),
    host: parsed.host,
    protocol: parsed.protocol as 'wss:' | 'ws:',
  };
}

export function maskVmStreamUrlForDisplay(rawUrl: string | null | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    const pathname = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '';
    return `${parsed.protocol}//${parsed.host}${pathname}`;
  } catch {
    return null;
  }
}

export function buildOmega1VmStartupScript(): string {
  return [
    '# Uruchom na maszynie wirtualnej Linux_Jedi (Debian · Wayland/X11):',
    'sudo apt-get update && sudo apt-get install -y wayvnc websockify',
    '# Jeśli używasz X11 zamiast Waylanda, zamień wayvnc na: x11vnc -display :0 -rfbport 5901 -forever -shared',
    '# Skonfiguruj uwierzytelnianie hasłem po stronie serwera VNC przed udostępnieniem tunelu.',
    '# Uruchamiaj poniższe polecenia osobno, w terminalach kontrolowanych przez operatora (bez daemonizacji):',
    'wayvnc 127.0.0.1 5901',
    'websockify 127.0.0.1:6080 127.0.0.1:5901',
    '# Ostatni proces uruchom dopiero po skonfigurowaniu TLS i ochrony endpointu WSS:',
    'cloudflared tunnel --url http://127.0.0.1:6080',
  ].join('\n');
}

export function buildDefaultVmLiveStreamState(nowIso: string = new Date().toISOString()): VmLiveStreamConfigState {
  return {
    missionActive: false,
    configuredEndpointUrl: null,
    targetNodeLabel: 'vm://linux_jedi (Debian · Wayland/VNC)',
    protocol: 'RFB_NOVNC_WSS',
    scaleToViewport: true,
    viewOnly: false,
    qualityLevel: 6,
    compressionLevel: 2,
    lastUpdatedIso: nowIso,
  };
}

export function isVmLiveScreenMissionPrompt(raw: string): boolean {
  const lower = (raw || '').trim().toLowerCase();
  if (!lower) return false;

  const hasScreenOrTransmission =
    /(?:live\s+transs?mis(?:s?ion|j\w*)|transs?misj\w*\s+(?:ekranu|obrazu|pulpitu|wideo|live)|live\s+(?:ekran\w*|screen|stream\w*)|strumie[nń]\s+(?:ekranu|obrazu|pulpitu)|novnc|wayvnc|websockify)/i.test(
      lower
    );
  const hasVmOrTarget =
    /(?:\bvm\b|maszyn\w*\s+wirtualn\w*|omega[_\-\s]?1|linux[_\-\s]?jedi|zdaln\w*\s+pulpit)/i.test(lower);

  return hasScreenOrTransmission && hasVmOrTarget;
}
