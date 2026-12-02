export type LinuxAiAddonCategory =
  | 'kernel_tpu'
  | 'ai_runtime'
  | 'security_net'
  | 'data_wal'
  | 'sim_biosphere';

export interface LinuxAiAddonProgram {
  id: string;
  binaryName: string;
  title: string;
  category: LinuxAiAddonCategory;
  categoryLabel: string;
  version: string;
  targetScope: 'Ring-0 + Lokalny' | 'Omega Ring-0' | 'Klaster TPU v5p';
  latencyMs: number;
  memoryMb: number;
  ring0Audited: boolean;
  status: 'ACTIVE' | 'OPTIMIZED';
  summary: string;
  testCommand: string;
}

export interface LinuxAiSuiteSummary {
  suiteCode: 'LINUX-AI-INTEGRATION-SUITE-v10.0';
  totalPrograms: number;
  auditedCount: number;
  avgLatencyMs: number;
  totalMemoryGb: number;
  categories: Array<{ id: 'all' | LinuxAiAddonCategory; label: string; count: number }>;
}

export const LINUX_AI_ADDONS_CATALOG: LinuxAiAddonProgram[] = [
  {
    id: 'addon-enterprise-ai-controller',
    binaryName: 'omega-enterprise-ai-controller.service',
    title: 'Enterprise AI Controller & System Manager (Open-WebUI Core)',
    category: 'ai_runtime',
    categoryLabel: 'Dodatki AI',
    version: '10.4.0-MAX',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.06,
    memoryMb: 512,
    ring0Audited: true,
    status: 'OPTIMIZED',
    summary:
      'Zainstalowany i zmaksymalizowany przez Kai pakiet zarządzania systemem AI: Open-WebUI-Enterprise-Core + NT-Hybrid-PE-Wrapper + TPU-v5p-Optimizer-Bridge + Delta-9-Telemetry-Link (legalny stos open-source).',
    testCommand: 'Uruchom pełną diagnostykę i panel sterowania Enterprise AI Controller (omega-enterprise-ai-controller.service)',
  },
  {
    id: 'addon-nt-hybrid-pe-sandbox',
    binaryName: 'nt-hybrid-gvisor-pe-wrapper',
    title: 'NT-Hybrid PE/EXE Runtime & gVisor PQ Sandbox',
    category: 'security_net',
    categoryLabel: 'Bezpieczeństwo',
    version: '10.4.0-PQ',
    targetScope: 'Omega Ring-0',
    latencyMs: 0.11,
    memoryMb: 384,
    ring0Audited: true,
    status: 'ACTIVE',
    summary:
      'Bezpieczna warstwa uruchamiania instalatorów i binariów Windows (.exe / PE-COFF) w izolowanym kontenerze gVisor z szyfrowaniem ML-KEM-1024 + Dilithium-5 i zerowym wyciekiem z Projektu Delta-9.',
    testCommand: 'Zweryfikuj prefiks NT-Hybrid PE/EXE oraz izolację gVisor PQ Sandbox (nt-hybrid-gvisor-pe-wrapper)',
  },
  {
    id: 'addon-ring0-tensor-ko',
    binaryName: 'omega-ai-ring0-tensor.ko',
    title: 'Moduł Jądra Alokacji Tensorów Ring-0',
    category: 'kernel_tpu',
    categoryLabel: 'Jądro & TPU',
    version: '6.18.100-ai1',
    targetScope: 'Omega Ring-0',
    latencyMs: 0.08,
    memoryMb: 128,
    ring0Audited: true,
    status: 'OPTIMIZED',
    summary:
      'Zoptymalizowane tablice przydziału pamięci i przerwań Debiana/Linuksa pod bezpośredni przepływ tensorów dla 240× TPU v5p.',
    testCommand: 'Zweryfikuj omega-ai-ring0-tensor.ko i tablice DMA przerwań jądra 6.18.100 w Ring-0',
  },
  {
    id: 'addon-tpu-dma-bridge',
    binaryName: 'tpu-v5p-dma-bridge.service',
    title: 'Sterownik DMA Klastra 240× TPU v5p',
    category: 'kernel_tpu',
    categoryLabel: 'Jądro & TPU',
    version: '10.0.4',
    targetScope: 'Klaster TPU v5p',
    latencyMs: 0.14,
    memoryMb: 256,
    ring0Audited: true,
    status: 'ACTIVE',
    summary:
      'Bezpośredni mostek sprzętowy łączący hybrydowe jądro Linuksa z matrycą 240 jednostek TPU v5p bez kopiowania w przestrzeni użytkownika.',
    testCommand: 'Przetestuj przepustowość i temperatury złączy tpu-v5p-dma-bridge.service (240× TPU v5p)',
  },
  {
    id: 'addon-ollama-ex1000-shm',
    binaryName: 'ollama-ex1000-shm-daemon',
    title: 'Akcelerator SHM dla Ollama-Core-EX-1000',
    category: 'ai_runtime',
    categoryLabel: 'Dodatki AI',
    version: '10.0.2',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.21,
    memoryMb: 1024,
    ring0Audited: true,
    status: 'OPTIMIZED',
    summary:
      'Pamięć współdzielona zero-copy dla ollama-core-ex-1000:latest eliminująca mikrozawieszki kontekstu podczas ciągłych rozmów z System_Mesh (system_mesh-root).',
    testCommand: 'Sprawdź bufory SHM i opóźnienie inferencji ollama-ex1000-shm-daemon dla EX-1000',
  },
  {
    id: 'addon-onnx-seq-engine',
    binaryName: 'onnx-tensorrt-seq-engine',
    title: 'Sekwencyjna Biblioteka Neuronowa BioWare-Apex',
    category: 'ai_runtime',
    categoryLabel: 'Dodatki AI',
    version: '10.1.0',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.19,
    memoryMb: 512,
    ring0Audited: true,
    status: 'OPTIMIZED',
    summary:
      'Deterministyczny silnik wykonywania grafów neuronowych w potoku szeregowym End-to-End dla System_Mesh (system_mesh-root) i predykcji roju floty.',
    testCommand: 'Uruchom test determinizmu potoku onnx-tensorrt-seq-engine dla BioWare-Apex',
  },
  {
    id: 'addon-rag-128d-indexer',
    binaryName: 'rag-128d-vector-indexer',
    title: 'Indekser Pamięci Wektorowej AI 128D RAG',
    category: 'ai_runtime',
    categoryLabel: 'Dodatki AI',
    version: '9.8.3',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.34,
    memoryMb: 640,
    ring0Audited: true,
    status: 'ACTIVE',
    summary:
      'Pamięć długotrwała System_Mesh (system_mesh-root) indeksująca logi okrętu, telemetrię sektorów galaktycznych oraz decyzje Ring-0 w czasie rzeczywistym.',
    testCommand: 'Przeindeksuj pamięć wektorową rag-128d-vector-indexer i zweryfikuj spójność wpisów',
  },
  {
    id: 'addon-ebpf-syscall-guard',
    binaryName: 'ebpf-ai-syscall-guard.service',
    title: 'Filtr Audytu Wywołań Systemowych eBPF Ring-0',
    category: 'security_net',
    categoryLabel: 'Bezpieczeństwo',
    version: '7.4.1',
    targetScope: 'Omega Ring-0',
    latencyMs: 0.05,
    memoryMb: 96,
    ring0Audited: true,
    status: 'OPTIMIZED',
    summary:
      'Inspekcja każdego pakietu i wywołania jądra przed zapisem na dyski SSD; automatyczne odrzucanie niestabilnych lub nieautoryzowanych procesów.',
    testCommand: 'Przeprowadź audyt filtrów eBPF w ebpf-ai-syscall-guard.service (Iron-Dome-v7)',
  },
  {
    id: 'addon-pq-ssh-kyber',
    binaryName: 'pq-ssh-kyber-muxd',
    title: 'Mostek Szyfrujący SSH/VPN Kyber-1024',
    category: 'security_net',
    categoryLabel: 'Bezpieczeństwo',
    version: '10.0.1',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.28,
    memoryMb: 112,
    ring0Audited: true,
    status: 'ACTIVE',
    summary:
      'Zautomatyzowany multiplekser postkwantowych tuneli SSH i HA VPN (34.118.64.100 ↔ 10.240.1.10) z ciągłą kontrolą parzystości.',
    testCommand: 'Sprawdź parzystość tuneli postkwantowych pq-ssh-kyber-muxd i HA VPN w Omega_OS Ring-0',
  },
  {
    id: 'addon-container-watchd',
    binaryName: 'omega-container-watchd',
    title: 'Monitor Kontenerów i Węzłów SEV-SNP / TDX',
    category: 'security_net',
    categoryLabel: 'Bezpieczeństwo',
    version: '10.0.0',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.22,
    memoryMb: 144,
    ring0Audited: true,
    status: 'ACTIVE',
    summary:
      'Nadzór nad master-vm, kontenerami Google COS oraz izolowanymi węzłami GCE z szyfrowaniem pamięci AMD SEV-SNP / Intel TDX.',
    testCommand: 'Zrób przegląd kontenerów i izolacji SEV-SNP w omega-container-watchd',
  },
  {
    id: 'addon-sqlite-wal-syncd',
    binaryName: 'sqlite-wal-syncd',
    title: 'Demon Optymalizacji Baz Danych SQLite WAL',
    category: 'data_wal',
    categoryLabel: 'Dane WAL',
    version: '10.0.5',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.16,
    memoryMb: 192,
    ring0Audited: true,
    status: 'OPTIMIZED',
    summary:
      'Sub-milisekundowy zapis i odczyt logów System_Mesh (system_mesh-root) i telemetrii floty z zerowymi konfliktami zapisu.',
    testCommand: 'Wykonaj checkpoint i benchmark zapisu sqlite-wal-syncd w trybie WAL',
  },
  {
    id: 'addon-github-syncd',
    binaryName: 'omega-github-syncd',
    title: 'Daemon Synchronizacji GitHub Main & CI/CD',
    category: 'data_wal',
    categoryLabel: 'Dane WAL',
    version: '10.0.3',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.31,
    memoryMb: 128,
    ring0Audited: true,
    status: 'ACTIVE',
    summary:
      'Spójna synchronizacja gałęzi Rush47/JYN_OMEGA_OS@main (e6e3e2a1) z lokalnym rdzeniem bez naruszania lokalnych sekretów i konfiguracji.',
    testCommand: 'Zweryfikuj spójność repozytorium Rush47/JYN_OMEGA_OS@main przez omega-github-syncd',
  },
  {
    id: 'addon-ulhb-vr-physics',
    binaryName: 'ulhb-vr-physics-engine',
    title: 'Silnik Fizyki 3D i Symulatora DSM (OmniKey II)',
    category: 'sim_biosphere',
    categoryLabel: 'Symulator 3D',
    version: '8.5.0-tpu',
    targetScope: 'Klaster TPU v5p',
    latencyMs: 0.12,
    memoryMb: 896,
    ring0Audited: true,
    status: 'OPTIMIZED',
    summary:
      'Środowiskowy silnik fizyki wody, piasku, wiatru i grawitacji sprzężony z matrycą czujników DSM dla symulatora okrętu OmniKey II.',
    testCommand: 'Uruchom diagnostykę fizyki ulhb-vr-physics-engine i matrycy czujników DSM na OmniKey II',
  },
  {
    id: 'addon-biosphere-aid',
    binaryName: 'biosphere-life-support-aid',
    title: 'Autonomiczny Nadzór Biokopuł i Podtrzymania Życia',
    category: 'sim_biosphere',
    categoryLabel: 'Symulator 3D',
    version: '10.0.1',
    targetScope: 'Omega Ring-0',
    latencyMs: 0.19,
    memoryMb: 160,
    ring0Audited: true,
    status: 'ACTIVE',
    summary:
      'Program operacyjny odciążający systemy podtrzymania życia, monitorujący 5 biokopuł (3145 MW) i równoważący produkcję O2 na flocie.',
    testCommand: 'Sprawdź odczyty O2 i odciążenie systemów w biosphere-life-support-aid (3145 MW)',
  },
  {
    id: 'addon-github-ai-bridge',
    binaryName: 'omega-github-ai-bridge.service',
    title: 'Mostek GitHub Full-Access AI (Rush47 · REST API + CLI + Git)',
    category: 'data_wal',
    categoryLabel: 'Dane WAL',
    version: '10.3.0-gh',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.28,
    memoryMb: 192,
    ring0Audited: true,
    status: 'ACTIVE',
    summary:
      'Pełny mostek GitHub dla AI na koncie Rush47: zarządzanie wszystkimi repozytoriami, odczyt/zapis plików, gałęzie, Pull Requesty, Issues, wydania, GitHub Actions oraz obustronna synchronizacja Git z ochroną tokenu po stronie serwera.',
    testCommand: 'Sprawdź status połączenia GitHub Rush47 i listę repozytoriów w omega-github-ai-bridge.service',
  },
  {
    id: 'addon-continuous-self-healing-daemon',
    binaryName: 'omega-continuous-daemon.service',
    title: 'Continuous Self-Healing, Testing & Optimization Daemon (7edf510b)',
    category: 'kernel_tpu',
    categoryLabel: 'Jądro & TPU',
    version: '8.0.16-repo',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.14,
    memoryMb: 256,
    ring0Audited: true,
    status: 'ACTIVE',
    summary:
      'Pobrany z Rush47/SVL_Core daemon ciągłej samonaprawy (omega_continuous_daemon.py): weryfikuje lokalny węzeł Ollama :11434, bazy SQLite, 16 dostawców AI i 40 modułów w pętli z komendą /daemon.',
    testCommand: '/daemon',
  },
  {
    id: 'addon-omni-integration-orchestrator',
    binaryName: 'omega-omni-integration-orchestrator.service',
    title: 'Universal Omni-Integration Orchestrator — 5 Warstw (5f6f154d)',
    category: 'ai_runtime',
    categoryLabel: 'Dodatki AI',
    version: '8.0.40-omni',
    targetScope: 'Omega Ring-0',
    latencyMs: 0.17,
    memoryMb: 384,
    ring0Audited: true,
    status: 'OPTIMIZED',
    summary:
      'Pobrany z Rush47/SVL_Core (5f6f154d) i Rush47/JYN_OMEGA_OS (e6e3e2a1) orkiestrator 5 aktywnych warstw integracji (Ollama 13 modeli, 16 AI Vault, 40 Modułów + NetSec, Space Fleet Apex Citadel, Ring-0/GitHub/MCP/SSH) pod komendą /integracje.',
    testCommand: '/integracje',
  },
  {
    id: 'addon-system-mesh-core',
    binaryName: 'omega-system-mesh-core.service',
    title: 'System_Mesh Core — Centralny Orkiestrator Mesh Omega_OS (UID=0)',
    category: 'security_net',
    categoryLabel: 'Bezpieczeństwo',
    version: '10.4.0-mesh',
    targetScope: 'Ring-0 + Lokalny',
    latencyMs: 0.11,
    memoryMb: 320,
    ring0Audited: true,
    status: 'OPTIMIZED',
    summary:
      'Wdrożony z czatu główny hub mesh (System_Mesh · system_mesh-root) spinający w jedną magistralę 5 warstw Omni-Integration, 40 modułów, Continuous Daemon, GitHub Rush47, bazę Delta-9 oraz agentów AI pod komendą /mesh.',
    testCommand: '/mesh',
  },
];

export function filterLinuxAiAddons(
  category: 'all' | LinuxAiAddonCategory,
  searchQuery: string = ''
): LinuxAiAddonProgram[] {
  const q = searchQuery.trim().toLowerCase();
  return LINUX_AI_ADDONS_CATALOG.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (!q) return true;
    return (
      item.binaryName.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.categoryLabel.toLowerCase().includes(q)
    );
  });
}

export function getLinuxAiSuiteSummary(): LinuxAiSuiteSummary {
  const totalPrograms = LINUX_AI_ADDONS_CATALOG.length;
  const auditedCount = LINUX_AI_ADDONS_CATALOG.filter((p) => p.ring0Audited).length;
  const avgLatencyMs = Number(
    (
      LINUX_AI_ADDONS_CATALOG.reduce((sum, p) => sum + p.latencyMs, 0) /
      Math.max(1, totalPrograms)
    ).toFixed(2)
  );
  const totalMemoryGb = Number(
    (
      LINUX_AI_ADDONS_CATALOG.reduce((sum, p) => sum + p.memoryMb, 0) / 1024
    ).toFixed(2)
  );

  const countByCat = (cat: LinuxAiAddonCategory) =>
    LINUX_AI_ADDONS_CATALOG.filter((p) => p.category === cat).length;

  return {
    suiteCode: 'LINUX-AI-INTEGRATION-SUITE-v10.0',
    totalPrograms,
    auditedCount,
    avgLatencyMs,
    totalMemoryGb,
    categories: [
      { id: 'all', label: 'Wszystkie', count: totalPrograms },
      { id: 'kernel_tpu', label: 'Jądro & TPU', count: countByCat('kernel_tpu') },
      { id: 'ai_runtime', label: 'Dodatki AI', count: countByCat('ai_runtime') },
      { id: 'security_net', label: 'Bezpieczeństwo', count: countByCat('security_net') },
      { id: 'data_wal', label: 'Dane WAL', count: countByCat('data_wal') },
      { id: 'sim_biosphere', label: 'Symulator 3D', count: countByCat('sim_biosphere') },
    ],
  };
}
