export const LINUX_JEDI_VERSION = 'v16.0 OMNI-SPHERE';

export const LINUX_JEDI_DIAGNOSTICS = {
  uname: { command: 'uname', args: ['-a'], label: 'Kernel i system' },
  uptime: { command: 'uptime', args: [], label: 'Czas pracy i obciążenie' },
  disk: { command: 'df', args: ['-h'], label: 'Przestrzeń dyskowa' },
  memory: { command: 'free', args: ['-h'], label: 'Pamięć' },
  failedServices: {
    command: 'systemctl',
    args: ['--failed', '--no-legend'],
    label: 'Usługi z błędem',
  },
} as const;

export type LinuxJediDiagnosticId = keyof typeof LINUX_JEDI_DIAGNOSTICS;

export function isLinuxJediDiagnosticId(value: unknown): value is LinuxJediDiagnosticId {
  return typeof value === 'string' && Object.hasOwn(LINUX_JEDI_DIAGNOSTICS, value);
}

export function buildLinuxJediReply(message: string): string {
  const prompt = message.trim().toLocaleLowerCase('pl-PL');
  if (!prompt) return 'Wpisz pytanie. Ten czat działa deterministycznie i nie uruchamia AI.';
  if (/\b(status|stan|wersj|version)\b/u.test(prompt)) {
    return `Linux_Jedi ${LINUX_JEDI_VERSION} działa w trybie 0 AI. Usługi w tle są wyłączone.`;
  }
  if (/\b(pomoc|help|komendy)\b/u.test(prompt)) {
    return 'Dostępne są tylko autoryzowane diagnostyki systemu. Nie wykonuję poleceń powłoki ani zapytań AI.';
  }
  return 'Czat nie korzysta z AI ani z usług zewnętrznych. Użyj panelu diagnostycznego lub sprawdź status systemu.';
}
