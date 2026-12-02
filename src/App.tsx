import { useEffect, useState } from 'react';
import { VmLiveScreenViewport } from './components/VmLiveScreenViewport';
import type { VmLiveStreamConfigState } from './core/vmLiveStream';
import { fetchWithOperatorToken } from './utils/operatorFetch';

interface BootstrapResponse {
  ok: boolean;
  state?: { vmLiveStream?: VmLiveStreamConfigState | null };
  error?: string;
}

export default function App() {
  const [state, setState] = useState<BootstrapResponse['state'] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    void fetchWithOperatorToken('/api/omega/state', {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json()) as BootstrapResponse;
        if (!response.ok || !payload.ok || !payload.state) {
          throw new Error(payload.error || `Nie udało się pobrać stanu aplikacji (${response.status}).`);
        }
        setState(payload.state);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(cause instanceof Error ? cause.message : 'Błąd pobierania stanu aplikacji.');
      });

    return () => controller.abort();
  }, []);

  if (error) {
    return (
      <main className="flex h-[100dvh] items-center justify-center bg-[#04070d] p-6 text-slate-100">
        <p role="alert" className="max-w-xl rounded-lg border border-rose-500/40 bg-rose-950/30 p-4 text-sm">
          {error}
        </p>
      </main>
    );
  }

  if (!state) {
    return (
      <main className="flex h-[100dvh] items-center justify-center bg-[#04070d] text-sm text-slate-300">
        Ładowanie pulpitu VM Linux_Jedi v18…
      </main>
    );
  }

  return (
    <main
      className="h-[100dvh] w-full overflow-hidden bg-[#04070d] text-slate-100"
      data-testid="vm-desktop-only-app"
      aria-label="Linux_Jedi v18 — pełnoekranowy pulpit maszyny wirtualnej"
    >
      <VmLiveScreenViewport state={state} fullScreen />
    </main>
  );
}
