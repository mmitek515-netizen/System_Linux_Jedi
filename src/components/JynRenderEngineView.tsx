import {
  Cpu,
  Database,
  Download,
  Image as ImageIcon,
  Layers,
  RefreshCw,
  RotateCcw,
  Send,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { RENDER_STYLE_META } from '../core/jynRenderEngine';
import type {
  OmegaSystemState,
  RenderArtifactRecord,
  RenderAspectRatio,
  RenderPipelineMode,
  RenderResolution,
  RenderStylePreset,
} from '../core/types';

interface JynRenderEngineViewProps {
  state: OmegaSystemState;
  busy: boolean;
  onRenderImage: (params: {
    prompt: string;
    style: RenderStylePreset;
    aspectRatio: RenderAspectRatio;
    resolution: RenderResolution;
    pipeline: RenderPipelineMode;
    postToChat: boolean;
  }) => Promise<RenderArtifactRecord | null>;
  onUpdateEngineConfig: (patch: {
    activePipeline?: RenderPipelineMode;
    defaultStyle?: RenderStylePreset;
    defaultAspectRatio?: RenderAspectRatio;
    defaultResolution?: RenderResolution;
  }) => Promise<void>;
  onAuditArchive: () => Promise<void>;
  onOpenChatTab: () => void;
}

const STYLE_KEYS: RenderStylePreset[] = [
  'midjourney_v6',
  'cinematic_space',
  'designer_editorial',
  'technical_blueprint',
  'botanical_synth',
  'photoreal_poster',
  'neon_cyber_hud',
];

const ASPECT_RATIOS: RenderAspectRatio[] = ['16:9', '4:3', '1:1', '9:16'];

const RESOLUTIONS: Array<{ value: RenderResolution; label: string }> = [
  { value: '1080p', label: '1080p Full HD' },
  { value: '4K_UHD', label: '4K UHD' },
  { value: '8K_TPU_ULTRA', label: '8K TPU Ultra' },
];

const PIPELINES: Array<{ value: RenderPipelineMode; label: string }> = [
  { value: 'HYBRID_NEURAL_SVG_RASTER', label: 'Hybrid Neural AI + TPU v5p (Dowolny Obraz)' },
  { value: 'DESIGNER_LAYOUT_COMPOSITOR', label: 'Designer AI Compositor (Arch. MS)' },
  { value: 'PROCEDURAL_SCENE_SYNTH', label: 'Procedural Scene Synth (Offline / Instant)' },
];

const QUICK_PROMPTS: Array<{ label: string; prompt: string; style: RenderStylePreset }> = [
  {
    label: 'Midjourney v7 Ultra (8K)',
    prompt: 'Midjourney v7.0 Ultra Live — Flota Omega_1 & SVL-640 nad świetlistą metropolią orbitalną Ziemi w 8K Stealth Mode',
    style: 'midjourney_v6',
  },
  {
    label: 'Kot w kosmosie',
    prompt: 'Majestatyczny kot w futurystycznym skafandrze kosmicznym unoszący się w przestrzeni obok mgławicy',
    style: 'midjourney_v6',
  },
  {
    label: 'Portret Astronauty',
    prompt: 'Kinowy portret człowieka w futurystycznym skafandrze na pokładzie obserwacyjnym SVL-640',
    style: 'cinematic_space',
  },
  {
    label: 'Mostek Floty HUD',
    prompt: 'Holograficzny interfejs mostka dowodzenia z synchronizacją sieci 7 statków floty SVL',
    style: 'neon_cyber_hud',
  },
  {
    label: 'Miasto Cyberpunk',
    prompt: 'Cyberpunkowe miasto nocą z neonowymi wieżowcami, deszczem i odbiciami światła na ulicy',
    style: 'photoreal_poster',
  },
  {
    label: 'SVL-640 nad Europą',
    prompt: 'SVL-640 Sovereign Core przelatujący nad lodową powierzchnią Europy przy Jowiszu',
    style: 'cinematic_space',
  },
  {
    label: 'Schemat CAD Reaktora',
    prompt: 'Schemat CAD przekroju reaktora fuzji kwantowej Hel-3 3145 MW',
    style: 'technical_blueprint',
  },
];

export function JynRenderEngineView({
  state,
  busy,
  onRenderImage,
  onUpdateEngineConfig,
  onAuditArchive,
  onOpenChatTab,
}: JynRenderEngineViewProps) {
  const engine = state.jynRenderEngine;
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<RenderStylePreset>(engine.defaultStyle);
  const [aspectRatio, setAspectRatio] = useState<RenderAspectRatio>(engine.defaultAspectRatio);
  const [resolution, setResolution] = useState<RenderResolution>(engine.defaultResolution);
  const [pipeline, setPipeline] = useState<RenderPipelineMode>(engine.activePipeline);
  const [postToChat, setPostToChat] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(engine.renderHistory[0]?.id || '');
  const [exposure, setExposure] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(105);
  const [exportingPng, setExportingPng] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const selectedArtifact: RenderArtifactRecord | undefined =
    engine.renderHistory.find((r) => r.id === selectedId) || engine.renderHistory[0];

  useEffect(() => {
    if (!selectedId && engine.renderHistory[0]) {
      setSelectedId(engine.renderHistory[0].id);
    }
  }, [engine.renderHistory, selectedId]);

  const filterCss = `brightness(${exposure}%) contrast(${contrast}%) saturate(${saturation}%)`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = prompt.trim();
    if (!clean || busy) return;
    setStatusNotice(null);
    const created = await onRenderImage({
      prompt: clean,
      style,
      aspectRatio,
      resolution,
      pipeline,
      postToChat,
    });
    if (created) {
      setSelectedId(created.id);
      setPrompt('');
      const shortPrompt = created.prompt.length > 56 ? `${created.prompt.slice(0, 55)}…` : created.prompt;
      setStatusNotice(
        postToChat
          ? `Wyrenderowano „${shortPrompt}” [${created.engineLabel}] (${created.renderMs} ms) i wysłano na czat AI.`
          : `Wyrenderowano „${shortPrompt}” [${created.engineLabel}] (${created.renderMs} ms) w galerii silnika.`
      );
    }
  };

  const handleDownloadPng = async () => {
    if (!selectedArtifact || exportingPng) return;
    setExportingPng(true);
    try {
      const resp = await fetch(selectedArtifact.url);
      const contentType = resp.headers.get('content-type') || selectedArtifact.mimeType || 'image/svg+xml';
      const sourceBlob = contentType.includes('svg')
        ? new Blob([await resp.text()], { type: 'image/svg+xml;charset=utf-8' })
        : await resp.blob();
      const blobUrl = URL.createObjectURL(sourceBlob);

      await new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = selectedArtifact.width;
          canvas.height = selectedArtifact.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(blobUrl);
            reject(new Error('Brak kontekstu Canvas 2D.'));
            return;
          }
          ctx.filter = filterCss;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(blobUrl);
          canvas.toBlob((pngBlob) => {
            if (!pngBlob) {
              reject(new Error('Nie udało się zrasteryzować obrazu PNG.'));
              return;
            }
            const pngUrl = URL.createObjectURL(pngBlob);
            const link = document.createElement('a');
            link.href = pngUrl;
            link.download = `${selectedArtifact.id}.png`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(pngUrl), 1500);
            resolve();
          }, 'image/png');
        };
        img.onerror = () => {
          URL.revokeObjectURL(blobUrl);
          reject(new Error('Nie udało się załadować warstwy obrazu do eksportu PNG.'));
        };
        img.src = blobUrl;
      });
      setStatusNotice(`Wyeksportowano raster PNG (${selectedArtifact.width}×${selectedArtifact.height}px) z filtrami post-processingu.`);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Błąd eksportu PNG.');
    } finally {
      setExportingPng(false);
    }
  };

  const totalArchiveGb = engine.designerArchiveEntries.reduce((acc, e) => acc + e.archiveSizeGb, 0);

  return (
    <div className="space-y-5" data-testid="jyn-render-engine-view">
      {/* Engine Top Summary Header */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b101d] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono font-semibold text-cyan-300">{engine.engineId}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-emerald-400">AKTYWNY ({engine.version})</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{engine.tpuAllocation}</span>
            </div>
            <h2 className="font-display text-xl font-bold tracking-tight text-white">
              Silnik Renderowania Obrazów OMEGA-RENDER-ENGINE — Studio &amp; Archiwum Microsoft Designer
            </h2>
            <p className="max-w-3xl text-xs leading-relaxed text-slate-400">
              Skompilowany z offline’owego archiwum SQL wszystkich wersji Microsoft Designer ({engine.archivePath}) i
              przyspieszony na 240 jednostkach TPU v5p w klastrze SVL-640 pod nadzorem AI (ai-root · UID=0). Obrazy mogą być renderowane bezpośrednio z czatu lub z poniższego studia z natywnym eksportem raster PNG oraz wektor SVG.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenChatTab}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/50 hover:text-cyan-200"
          >
            <Send className="h-3.5 w-3.5 text-cyan-400" />
            Przejdź do Czatu AI
          </button>
        </div>

        {/* Clean Tabular Telemetry Row */}
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="border-r border-slate-800/80 pr-4 last:border-r-0">
            <div className="text-[11px] text-slate-400">Wyrenderowane kadry</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-white" data-testid="render-count-value">
              {engine.rendersCompleted}
            </div>
            <div className="text-[11px] text-emerald-400">Zsynchronizowane z kokpitem</div>
          </div>
          <div className="border-r border-slate-800/80 pr-4 last:border-r-0">
            <div className="text-[11px] text-slate-400">Średni czas syntezy</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-cyan-300">
              {engine.avgRenderMs.toFixed(1)} ms
            </div>
            <div className="text-[11px] text-slate-400">240× TPU v5p Pipeline</div>
          </div>
          <div className="border-r border-slate-800/80 pr-4 last:border-r-0">
            <div className="text-[11px] text-slate-400">Archiwum Microsoft Designer</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-white">
              {engine.designerArchiveEntries.length} wersje · {totalArchiveGb.toFixed(1)} GB
            </div>
            <div className="truncate font-mono text-[11px] text-slate-400">{engine.archivePath}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Audyty spójności SQL</div>
            <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-300" data-testid="archive-audits-count">
              #{engine.archiveAuditsCount} · 100% SHA-256
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              Ostatni: {engine.lastAuditIso.slice(11, 19)} UTC
            </div>
          </div>
        </div>
      </section>

      {statusNotice && (
        <div
          role="status"
          data-testid="render-engine-notice"
          className="rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-4 py-2.5 text-xs text-emerald-200"
        >
          {statusNotice}
        </div>
      )}

      {/* Main 12-Column Render Studio Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 4 Columns: Controls Workbench */}
        <section className="min-w-0 rounded-2xl border border-slate-800 bg-[#0b101d] p-4 sm:p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              Parametry Renderowania
            </h3>
            <span className="font-mono text-[11px] text-slate-400">Offline + Neural</span>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="jyn-render-prompt" className="block text-xs font-medium text-slate-200">
                Opis sceny lub obrazu
              </label>
              <textarea
                id="jyn-render-prompt"
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Opisz dowolny obraz, widok kosmiczny, krajobraz, schemat CAD lub plakat..."
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-base text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none sm:text-xs"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp.label}
                    type="button"
                    onClick={() => {
                      setPrompt(qp.prompt);
                      setStyle(qp.style);
                    }}
                    className="rounded-md border border-slate-800 bg-slate-900/90 px-2 py-1 text-[11px] text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200"
                  >
                    {qp.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-200">Styl wizualny silnika</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {STYLE_KEYS.map((key) => {
                  const active = style === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      data-testid={`btn-style-${key}`}
                      onClick={() => {
                        setStyle(key);
                        void onUpdateEngineConfig({ defaultStyle: key });
                      }}
                      className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'border-cyan-400/70 bg-cyan-500/15 font-semibold text-cyan-100'
                          : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {RENDER_STYLE_META[key].shortLabel}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">{RENDER_STYLE_META[style].description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="block text-xs font-medium text-slate-200">Proporcje kadru</span>
                <div className="mt-1.5 grid grid-cols-2 gap-1">
                  {ASPECT_RATIOS.map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      data-testid={`btn-ratio-${ratio}`}
                      onClick={() => {
                        setAspectRatio(ratio);
                        void onUpdateEngineConfig({ defaultAspectRatio: ratio });
                      }}
                      className={`rounded-md border py-1.5 font-mono text-xs transition-colors ${
                        aspectRatio === ratio
                          ? 'border-cyan-400/70 bg-cyan-500/15 font-semibold text-cyan-100'
                          : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-white'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="jyn-render-resolution" className="block text-xs font-medium text-slate-200">
                  Rozdzielczość
                </label>
                <select
                  id="jyn-render-resolution"
                  value={resolution}
                  onChange={(e) => {
                    const nextRes = e.target.value as RenderResolution;
                    setResolution(nextRes);
                    void onUpdateEngineConfig({ defaultResolution: nextRes });
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 font-mono text-base text-slate-200 focus:border-cyan-400 focus:outline-none sm:text-xs"
                >
                  {RESOLUTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="jyn-render-pipeline" className="block text-xs font-medium text-slate-200">
                Potok obliczeniowy (TPU v5p)
              </label>
              <select
                id="jyn-render-pipeline"
                value={pipeline}
                onChange={(e) => {
                  const nextPipe = e.target.value as RenderPipelineMode;
                  setPipeline(nextPipe);
                  void onUpdateEngineConfig({ activePipeline: nextPipe });
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-base text-slate-200 focus:border-cyan-400 focus:outline-none sm:text-xs"
              >
                {PIPELINES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={postToChat}
                onChange={(e) => setPostToChat(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-slate-950 accent-cyan-400"
              />
              <span>Udostępnij wyrenderowany obraz na czacie AI</span>
            </label>

            <button
              type="submit"
              disabled={busy || !prompt.trim()}
              data-testid="btn-render-engine-submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/60 bg-cyan-500/20 px-4 py-2.5 text-sm font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/30 disabled:opacity-50"
            >
              <ImageIcon className="h-4 w-4" />
              {busy ? 'Renderowanie na TPU v5p...' : 'Renderuj Obraz'}
            </button>
          </form>
        </section>

        {/* Right 8 Columns: Live Viewport, Post-Processing & Gallery */}
        <section className="min-w-0 space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-800 bg-[#0b101d] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-sm font-semibold text-white" data-testid="active-render-title">
                  {selectedArtifact ? selectedArtifact.prompt : 'Podgląd kadru JYN-RENDER-ENGINE-v1'}
                </h3>
                {selectedArtifact && (
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400">
                    <span className="text-cyan-300">{RENDER_STYLE_META[selectedArtifact.style].label}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-300" data-testid="active-render-engine-label">
                      {selectedArtifact.engineLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {selectedArtifact.width}×{selectedArtifact.height} ({selectedArtifact.aspectRatio})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{selectedArtifact.renderMs.toFixed(1)} ms</span>
                  </div>
                )}
              </div>

              {selectedArtifact && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={exportingPng}
                    data-testid="btn-download-png"
                    onClick={handleDownloadPng}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {exportingPng ? 'Rasteryzacja...' : 'Pobierz PNG'}
                  </button>
                  <a
                    href={selectedArtifact.url}
                    download={`${selectedArtifact.id}.svg`}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400"
                  >
                    <Layers className="h-3.5 w-3.5 text-cyan-400" />
                    Pobierz SVG
                  </a>
                </div>
              )}
            </div>

            {/* Live Rendered Canvas Stage */}
            <div className="mt-4 flex min-h-[340px] items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-[#040710] p-3">
              {selectedArtifact ? (
                <img
                  src={selectedArtifact.url}
                  alt={selectedArtifact.prompt}
                  data-testid="active-render-image"
                  style={{ filter: filterCss }}
                  className="max-h-[430px] w-full rounded-lg object-contain transition-[filter] duration-150"
                />
              ) : (
                <div className="py-16 text-center text-xs text-slate-500">
                  Wpisz opis po lewej stronie i kliknij „Renderuj Obraz”, aby wygenerować pierwszy kadr.
                </div>
              )}
            </div>

            {/* Post-Processing Live Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <Sliders className="h-3.5 w-3.5 text-cyan-400" />
                Post-Processing (Eksport PNG)
              </div>
              <div className="flex flex-1 flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span>Ekspozycja</span>
                  <input
                    type="range"
                    min={65}
                    max={140}
                    value={exposure}
                    onChange={(e) => setExposure(Number(e.target.value))}
                    className="w-24 accent-cyan-400"
                  />
                  <span className="w-9 font-mono tabular-nums text-slate-200">{exposure}%</span>
                </label>
                <label className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span>Kontrast</span>
                  <input
                    type="range"
                    min={70}
                    max={150}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-24 accent-cyan-400"
                  />
                  <span className="w-9 font-mono tabular-nums text-slate-200">{contrast}%</span>
                </label>
                <label className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span>Saturacja</span>
                  <input
                    type="range"
                    min={40}
                    max={160}
                    value={saturation}
                    onChange={(e) => setSaturation(Number(e.target.value))}
                    className="w-24 accent-cyan-400"
                  />
                  <span className="w-9 font-mono tabular-nums text-slate-200">{saturation}%</span>
                </label>
              </div>
              <button
                type="button"
                onClick={() => {
                  setExposure(100);
                  setContrast(100);
                  setSaturation(105);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:border-slate-500 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>

          {/* Persisted Render Gallery */}
          <div className="rounded-2xl border border-slate-800 bg-[#0b101d] p-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
                <Cpu className="h-4 w-4 text-cyan-400" />
                Galeria Kadru JYN-RENDER-ENGINE-v1 ({engine.renderHistory.length})
              </h3>
              <span className="font-mono text-[11px] text-slate-400">Pamięć SVL-640 · Kliknij, aby podglądać</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4" data-testid="render-gallery-grid">
              {engine.renderHistory.map((item) => {
                const isSelected = selectedArtifact?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`group overflow-hidden rounded-xl border text-left transition-colors ${
                      isSelected
                        ? 'border-cyan-400 bg-slate-900'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                    }`}
                  >
                    <div className="aspect-video w-full overflow-hidden bg-[#040710]">
                      <img
                        src={item.url}
                        alt={item.prompt}
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-2">
                      <div className="truncate text-[11px] font-medium text-slate-100">{item.prompt}</div>
                      <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                        <span>{RENDER_STYLE_META[item.style].shortLabel}</span>
                        <span>{item.aspectRatio}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Table: Microsoft Designer SQL Archive Index */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b101d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
              <Database className="h-4 w-4 text-emerald-400" />
              Archiwum SQL Microsoft Designer — {engine.archivePath}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Wszystkie archiwalne i bieżące generacje Microsoft Designer zindeksowane offline w klastrze SVL-640 i wyodrębnione do rdzenia JYN-RENDER-ENGINE-v1.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            data-testid="btn-audit-designer-archive"
            onClick={onAuditArchive}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Audytuj Archiwum SQL
          </button>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 font-mono text-[11px] text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">Wersja Microsoft Designer</th>
                <th className="py-2.5 pr-4">Wyodrębnione moduły silnika</th>
                <th className="py-2.5 pr-4">Tabela SQL</th>
                <th className="py-2.5 pr-4 text-right">Rozmiar</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {engine.designerArchiveEntries.map((entry) => (
                <tr key={entry.versionId} className="hover:bg-slate-900/50">
                  <td className="py-2.5 pr-4">
                    <div className="font-medium text-white">{entry.releaseName}</div>
                    <div className="font-mono text-[10px] text-slate-400">
                      {entry.era} · SHA256:{entry.sha256.slice(0, 12)}
                    </div>
                  </td>
                  <td className="py-2.5 pr-4 text-slate-300">{entry.extractedModules}</td>
                  <td className="py-2.5 pr-4 font-mono text-[11px] text-cyan-300">{entry.sqlTable}</td>
                  <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-200">
                    {entry.archiveSizeGb.toFixed(1)} GB
                  </td>
                  <td className="py-2.5 text-right font-mono text-[11px] font-semibold text-emerald-400">
                    {entry.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
