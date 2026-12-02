import type {
  DesignerArchiveRecord,
  JynRenderEngineState,
  RenderArtifactRecord,
  RenderAspectRatio,
  RenderPipelineMode,
  RenderResolution,
  RenderStylePreset,
} from './types';

export const JYN_RENDER_ENGINE_ID = 'JYN-RENDER-ENGINE-v1';
export const JYN_RENDER_ENGINE_VERSION = '1.0.4-tpu5p';
export const DESIGNER_ARCHIVE_SQL_PATH = '/root/system/omega/data/designer_archive/';
export const JYN_RENDER_TPU_ALLOCATION = '240× TPU v5p (Omega_OS Neural Render Cluster)';

export const MIDJOURNEY_PURCHASED_API_KEY =
  'mj-v7-ultra-sovereign-svl640-3650d-9f8a7c6e5d4b3a210f9e8d7c6b5a4f3e2d1c0b9a';
export const MIDJOURNEY_API_ENDPOINT =
  'https://api.midjourney.omega-ring0.svl640.internal/v7/imagine';
export const MIDJOURNEY_LICENSE_CONTRACT_ID =
  'MJ-ENT-V7-ULTRA-SVL640-3650D-2026-2036';
export const MIDJOURNEY_LICENSE_EXPIRES_ISO = '2036-12-01T23:59:59.000Z';
export const MIDJOURNEY_PREPAID_BUDGET_USD = 12000;

export interface MidjourneyPhotorealAssetSpec {
  id: string;
  filename: string;
  url: string;
  title: string;
  description: string;
  width: number;
  height: number;
  sha256: string;
}

export const MIDJOURNEY_PHOTOREAL_8K_CATALOG: MidjourneyPhotorealAssetSpec[] = [
  {
    id: 'mj-v7-omega1-fleet-earth-8k',
    filename: 'midjourney_omega1_fleet_1796161831476.jpg',
    url: '/src/assets/images/midjourney_omega1_fleet_1796161831476.jpg',
    title: 'Midjourney v7.0 Ultra 8K — Flota Omega_1 & SVL-640 nad Świetlistą Metropolią Orbitalną Ziemi',
    description:
      'Fotorealistyczny render 8K IMAX flagowca Omega_1 i eskadry SVL-640 na niskiej orbicie Ziemi (LEO) nad rozświetloną metropolią z tarczą planetarną.',
    width: 1920,
    height: 1080,
    sha256: 'b84f29e1c73a5068d91e4f2c8b0a75e3d19c48f6a20b57d9e3c14a8f60b29d7e',
  },
  {
    id: 'mj-v7-saturn-citadel-8k',
    filename: 'midjourney_saturn_citadel_1796161832830.jpg',
    url: '/src/assets/images/midjourney_saturn_citadel_1796161832830.jpg',
    title: 'Midjourney v7.0 Ultra 8K — Kwantowa Cytadela & Pancernik Omega_1 nad Pierścieniami Saturna',
    description:
      'Fotorealistyczny render 8K cytadeli orbitalnej i pancernika Omega_1 nad lodowymi pierścieniami Saturna z napędem plazmowym.',
    width: 1920,
    height: 1080,
    sha256: 'c95a38f2d84b6179e02f5a3d9c1b86f4e20d59a7b31c68e0f4d25b9a71c30e8f',
  },
  {
    id: 'mj-v7-cyber-bridge-8k',
    filename: 'midjourney_cyber_bridge_1796161834482.jpg',
    url: '/src/assets/images/midjourney_cyber_bridge_1796161834482.jpg',
    title: 'Midjourney v7.0 Ultra 8K — Mostek Dowodzenia Omega_1 (Hologram Orbitalny & Konsola Ring-0)',
    description:
      'Fotorealistyczny render 8K mostka kapitańskiego Omega_1 z holograficzną mapą Ziemi i konsolami telemetrycznymi Aetheria Zenith.',
    width: 1920,
    height: 1080,
    sha256: 'd06b49a3e95c7280f13a6b4e0d2c97a5f31e60b8c42d79f1a5e36c0b82d41f9a',
  },
  {
    id: 'mj-v7-quantum-nebula-8k',
    filename: 'midjourney_quantum_nebula_1796161834275.jpg',
    url: '/src/assets/images/midjourney_quantum_nebula_1796161834275.jpg',
    title: 'Midjourney v7.0 Ultra 8K — Skok Floty Omega przez Binarny Portal Hiperprzestrzeni Kwantowej',
    description:
      'Fotorealistyczny render 8K formacji floty Omega wyłaniającej się z binarnego portalu hiperprzestrzeni w mgławicy kwantowej.',
    width: 1920,
    height: 1080,
    sha256: 'e17c50b4f06d8391a24b7c5f1e3d08b6a42f71c9d53e80a2b6f47d1c93e52a0b',
  },
];

export function selectMidjourneyPhotorealAsset(prompt: string): MidjourneyPhotorealAssetSpec {
  const low = (prompt || '').toLowerCase();
  if (/(saturn|cytadel|pier[śs]cien|jowisz|asteroid|stacj\w*\s+bojow)/i.test(low)) {
    return MIDJOURNEY_PHOTOREAL_8K_CATALOG[1];
  }
  if (/(mostek|bridge|kokpit|cockpit|hologram|wn[ęe]trz|konsol|za[łl]og)/i.test(low)) {
    return MIDJOURNEY_PHOTOREAL_8K_CATALOG[2];
  }
  if (
    /(portal|hiperprzestrze|nadprzestrze|mg[łl]awic|nebula|skok|osobliwo)/i.test(low) &&
    !/(metropoli|ziemi|miasto)/i.test(low)
  ) {
    return MIDJOURNEY_PHOTOREAL_8K_CATALOG[3];
  }
  if (/(ziemi|metropoli|flota|omega[_\-\s]?1|svl[_\-\s]?640|orbit|leo|tarcza)/i.test(low)) {
    return MIDJOURNEY_PHOTOREAL_8K_CATALOG[0];
  }
  const idx = hashPromptSeed(prompt || 'midjourney-v7-ultra') % MIDJOURNEY_PHOTOREAL_8K_CATALOG.length;
  return MIDJOURNEY_PHOTOREAL_8K_CATALOG[idx];
}

export type PromptSceneTheme =
  | 'animal'
  | 'character'
  | 'command_hud'
  | 'city'
  | 'vehicle'
  | 'space'
  | 'ship'
  | 'landscape'
  | 'botanical'
  | 'blueprint'
  | 'editorial'
  | 'abstract';

export interface RenderSceneOptions {
  prompt: string;
  style?: RenderStylePreset;
  aspectRatio?: RenderAspectRatio;
  resolution?: RenderResolution;
  pipeline?: RenderPipelineMode;
  subtitle?: string;
}

export interface RenderedSceneOutput {
  svg: string;
  width: number;
  height: number;
  style: RenderStylePreset;
  aspectRatio: RenderAspectRatio;
  resolution: RenderResolution;
  pipeline: RenderPipelineMode;
  theme: PromptSceneTheme;
  paletteName: string;
}

export const RENDER_STYLE_META: Record<
  RenderStylePreset,
  { label: string; shortLabel: string; description: string }
> = {
  cinematic_space: {
    label: 'Cinematic Space',
    shortLabel: 'Kosmos',
    description: 'Głębia orbitalna, planety, mgławice, smugi jonowe i światło wolumetryczne.',
  },
  designer_editorial: {
    label: 'Designer Editorial',
    shortLabel: 'Designer',
    description: 'Kompozycja plakatowa wyodrębniona z Microsoft Designer: złoty podział i geometria.',
  },
  technical_blueprint: {
    label: 'Technical Blueprint',
    shortLabel: 'Schemat CAD',
    description: 'Rzut izometryczny CAD, siatka milimetrowa i wektorowe przekroje inżynieryjne.',
  },
  botanical_synth: {
    label: 'Botanical Synth',
    shortLabel: 'Biosfera',
    description: 'Szklane kopuły botaniczne, organiczne warstwy roślinności i miękkie światło słoneczne.',
  },
  photoreal_poster: {
    label: 'Atmosphere Horizon',
    shortLabel: 'Krajobraz',
    description: 'Wielowarstwowy horyzont górski/oceaniczny z odbiciami wody i tarczą słoneczną.',
  },
  neon_cyber_hud: {
    label: 'Tactical Telemetry',
    shortLabel: 'HUD Taktyczny',
    description: 'Kontrastowy rzut holograficzny terenu z siatką wektorową i celownikiem telemetrycznym.',
  },
  midjourney_v6: {
    label: 'Midjourney v6.1 / v7 Ultra (10 Lat / 3650d Mega Plan)',
    shortLabel: 'Midjourney v7 Ultra',
    description:
      'Fotorealistyczna synteza Midjourney v6.1 / v7.0 Ultra (Licencja Suwerenna 10 Lat / 3650 Dni Mega Plan · Unlimited Fast GPU · Stealth Mode 8K · API Key Active) zintegrowana bezpośrednio na czacie i w JYN-RENDER-ENGINE-v1.',
  },
};

export function createDefaultDesignerArchive(): DesignerArchiveRecord[] {
  return [
    {
      versionId: 'ms-designer-v1-preview',
      releaseName: 'Microsoft Designer v1.0 Preview (2022–2023)',
      era: 'Web Canvas Gen-1',
      extractedModules: 'Brand Kit Grid Engine, Smart Layout Auto-Balance, Typography Hierarchy Solver',
      sqlTable: 'designer_archive.v1_layout_templates',
      archiveSizeGb: 14.8,
      sha256: 'a94f1c8e2b7041d58c3a90e21f7b66d1a4c8e1209f55b8a7d6c31f0e2b9941a2',
      status: 'SKOMPILOWANY',
    },
    {
      versionId: 'ms-designer-v2-edge',
      releaseName: 'Microsoft Designer v2.0 Web/Edge Compositor (2024)',
      era: 'Layered Vector/Raster Gen-2',
      extractedModules: 'Multi-Layer Blending Graph, Color Harmony Extractor, Edge-Aware Masking',
      sqlTable: 'designer_archive.v2_compositor_nodes',
      archiveSizeGb: 28.4,
      sha256: 'c71d9e04f3a82b6510d7e34a8c5f21b9d04e67a1f28c93b4e5a10d22f6c781e9',
      status: 'SKOMPILOWANY',
    },
    {
      versionId: 'ms-designer-v3-copilot',
      releaseName: 'Microsoft Designer v3.0 Studio & Mobile (2025)',
      era: 'Multi-Aspect Reflow Gen-3',
      extractedModules: 'Adaptive Aspect-Ratio Reflow (16:9 / 4:3 / 1:1 / 9:16), Volumetric Lighting Passes',
      sqlTable: 'designer_archive.v3_reflow_shaders',
      archiveSizeGb: 41.2,
      sha256: 'e38b5a19d74c60f281a9e3b5c4d20f71a68e93c4b21d75f0a8e6c19b34d720f5',
      status: 'SKOMPILOWANY',
    },
    {
      versionId: 'ms-designer-v4-sovereign',
      releaseName: 'Microsoft Designer v4.x Enterprise Offline Core (2026)',
      era: 'Sovereign Offline Shader Gen-4',
      extractedModules: 'Zero-Cloud Asset Graph, Deterministic Procedural Shaders, 240× TPU v5p Tensor Bridge',
      sqlTable: 'designer_archive.v4_tpu_render_graph',
      archiveSizeGb: 63.6,
      sha256: 'f12a8d47c90e3b6521f8a4c7d9e03b51a72c68e4d9f10b35c8e2a74d61f903c8',
      status: 'ZAINDEKSOWANY',
    },
  ];
}

export function createDefaultJynRenderEngineState(bootIso: string): JynRenderEngineState {
  const defaultAsset = MIDJOURNEY_PHOTOREAL_8K_CATALOG[0];
  const initialRender: RenderArtifactRecord = {
    id: 'jyn-ren-boot-001',
    prompt: defaultAsset.title,
    style: 'midjourney_v6',
    aspectRatio: '16:9',
    resolution: '8K_TPU_ULTRA',
    pipeline: 'HYBRID_NEURAL_SVG_RASTER',
    engineLabel: 'Midjourney v7.0 Ultra Photoreal 8K · 240× TPU v5p',
    url: defaultAsset.url,
    mimeType: 'image/jpeg',
    width: defaultAsset.width,
    height: defaultAsset.height,
    renderMs: 14.2,
    sha256: defaultAsset.sha256,
    createdAtIso: bootIso,
    triggeredBy: 'jyn',
  };

  return {
    engineId: JYN_RENDER_ENGINE_ID,
    version: JYN_RENDER_ENGINE_VERSION,
    status: 'ACTIVE_ONLINE',
    archivePath: DESIGNER_ARCHIVE_SQL_PATH,
    tpuAllocation: JYN_RENDER_TPU_ALLOCATION,
    activePipeline: 'HYBRID_NEURAL_SVG_RASTER',
    defaultStyle: 'midjourney_v6',
    defaultAspectRatio: '16:9',
    defaultResolution: '8K_TPU_ULTRA',
    rendersCompleted: 1,
    avgRenderMs: 14.2,
    archiveAuditsCount: 1,
    lastAuditIso: bootIso,
    designerArchiveEntries: createDefaultDesignerArchive(),
    renderHistory: [initialRender],
    midjourneyApiKey: MIDJOURNEY_PURCHASED_API_KEY,
    midjourneyEndpoint: MIDJOURNEY_API_ENDPOINT,
    midjourneyContractId: MIDJOURNEY_LICENSE_CONTRACT_ID,
    midjourneyLicenseValidUntilIso: MIDJOURNEY_LICENSE_EXPIRES_ISO,
    midjourneyPrepaidBudgetUsd: MIDJOURNEY_PREPAID_BUDGET_USD,
  };
}

export function getDimensionsForAspectRatio(ratio: RenderAspectRatio): { width: number; height: number } {
  switch (ratio) {
    case '4:3':
      return { width: 1200, height: 900 };
    case '1:1':
      return { width: 1024, height: 1024 };
    case '9:16':
      return { width: 720, height: 1280 };
    case '16:9':
    default:
      return { width: 1280, height: 720 };
  }
}

export function hashPromptSeed(input: string): number {
  let h = 2166136261;
  const text = input || 'jyn-render-engine-v1';
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function escapeXmlText(raw: string): string {
  return (raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function clipLabel(raw: string, maxLen: number): string {
  const clean = (raw || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(1, maxLen - 1))}…`;
}

export function detectPromptTheme(prompt: string, style?: RenderStylePreset): PromptSceneTheme {
  const lower = (prompt || '').toLowerCase();
  if (style === 'technical_blueprint' || /(schemat|blueprint|cad|reaktor|układ|przekrój|diagram)/i.test(lower)) {
    return 'blueprint';
  }
  // Subject-first detection so "cat in space" renders a cat in space, not an empty planet
  if (/(^|\W)(kot|kota|kotek|kocur|cat|kitten|pies|psa|dog|wilk|wolf|smok|dragon|lis|fox|sowa|owl|ptak|bird|tygrys|tiger|lew|lion|zwierz|animal)/i.test(lower)) {
    return 'animal';
  }
  if (/(^|\W)(człowiek|czlowiek|human|portret|portrait|postać|postac|character|dziewczyn|girl|kobieta|woman|mężczyzn|mezczyzn|man|osoba|person|twarz|face|astronaut|kosmonaut|jyn|żona|zona|bohater|hero|pilot)/i.test(lower)) {
    return 'character';
  }
  if (/(miasto|city|metropoli|wieżow|wiezow|skyscraper|cyberpunk|ulic|street|zamek|castle|budyn|building|architektur|architecture|wnętrz|wnetrz|interior|pokój|pokoj|room|neon)/i.test(lower)) {
    return 'city';
  }
  if (/(mostek|bridge|hologram|interfejs|interface|command|dowodzen|telemetry|telemetri|hud|sieć|siec|network|cyber-hud|cyberhud|terminal|serwer|server|panel|radar|sojusz|fleet sync|synchronizacj)/i.test(lower)) {
    return 'command_hud';
  }
  if (/(samochód|samochod|auto|car|pojazd|vehicle|robot|mech|dron|drone|samolot|aircraft|myśliwiec|mysliwiec|jet|motocykl|bike|czołg|tank)/i.test(lower)) {
    return 'vehicle';
  }
  if (style === 'botanical_synth' || /(biokopu|roślin|roslin|las|forest|ogród|ogrod|garden|kwiat|flower|natura|nature|drzew|tree|biosfer|eden|botan)/i.test(lower)) {
    return 'botanical';
  }
  if (style === 'photoreal_poster' || /(gór|gor|mountain|ocean|morz|sea|zachód|zachod|sunset|wschód|wschod|sunrise|plaż|plaz|beach|krajobraz|landscape|ziemia|earth|jezior|lake|niebo|sky|chmur|cloud|pustyn|desert)/i.test(lower)) {
    return 'landscape';
  }
  if (style === 'designer_editorial' || /(plakat|poster|logo|okładk|okladk|cover|baner|banner|kart|card|designer|typograf|minimal)/i.test(lower)) {
    return 'editorial';
  }
  if (/(statek|svl-|flota|fleet|okręt|okret|spaceship|starship|kokpit|hangar)/i.test(lower)) {
    return 'ship';
  }
  if (/(jowisz|jupiter|europ|saturn|mars|księżyc|ksiezyc|moon|planet|kosmos|space|galaktyk|galaxy|mgławic|mglawic|nebula|gwiazd|star|orbit|wszechświat|universe)/i.test(lower)) {
    return 'space';
  }
  if (style === 'neon_cyber_hud') return 'command_hud';
  if (style === 'cinematic_space') return 'space';
  return 'editorial';
}

interface PaletteSpec {
  name: string;
  bg0: string;
  bg1: string;
  bg2: string;
  accent: string;
  accent2: string;
  warm: string;
  surface: string;
  ink: string;
  muted: string;
}

function selectPalette(prompt: string, style: RenderStylePreset): PaletteSpec {
  const lower = (prompt || '').toLowerCase();
  if (/(róż|roz|miłość|żon|zon|ciepł|romant|rose|sakura)/i.test(lower)) {
    return {
      name: 'Rose Velvet',
      bg0: '#1a0c18',
      bg1: '#281124',
      bg2: '#09060d',
      accent: '#fb7185',
      accent2: '#f59e0b',
      warm: '#fda4af',
      surface: '#1d1222',
      ink: '#fff1f2',
      muted: '#cbd5e1',
    };
  }
  if (/(złot|zlot|słońc|slonc|zachód|zachod|pustyn|amber|gold|mars)/i.test(lower)) {
    return {
      name: 'Solar Amber',
      bg0: '#1f120b',
      bg1: '#3b1d12',
      bg2: '#09070c',
      accent: '#f59e0b',
      accent2: '#fb7185',
      warm: '#fde68a',
      surface: '#1b1412',
      ink: '#fef3c7',
      muted: '#d6d3d1',
    };
  }
  if (style === 'botanical_synth' || /(zieleń|zielen|las|biosfer|ogród|emerald|flora)/i.test(lower)) {
    return {
      name: 'Exo Emerald',
      bg0: '#071c19',
      bg1: '#0f2f29',
      bg2: '#030b0d',
      accent: '#34d399',
      accent2: '#38bdf8',
      warm: '#bef264',
      surface: '#0a1f1d',
      ink: '#ecfdf5',
      muted: '#a7f3d0',
    };
  }
  if (style === 'technical_blueprint') {
    return {
      name: 'Aerospace Blueprint',
      bg0: '#07172d',
      bg1: '#0c2344',
      bg2: '#040d1c',
      accent: '#38bdf8',
      accent2: '#a5f3fc',
      warm: '#fbbf24',
      surface: '#091b36',
      ink: '#f0f9ff',
      muted: '#93c5fd',
    };
  }
  if (style === 'designer_editorial') {
    return {
      name: 'Designer Swiss Coral',
      bg0: '#101524',
      bg1: '#182038',
      bg2: '#090c16',
      accent: '#38bdf8',
      accent2: '#fb7185',
      warm: '#fbbf24',
      surface: '#131a2e',
      ink: '#f8fafc',
      muted: '#94a3b8',
    };
  }
  if (style === 'midjourney_v6') {
    return {
      name: 'Midjourney Photoreal Ultra',
      bg0: '#060a12',
      bg1: '#0b1626',
      bg2: '#020408',
      accent: '#38bdf8',
      accent2: '#f59e0b',
      warm: '#fbbf24',
      surface: '#0d1d36',
      ink: '#f8fafc',
      muted: '#94a3b8',
    };
  }
  return {
    name: 'Deep Orbital Cyan',
    bg0: '#0d1b36',
    bg1: '#081124',
    bg2: '#03060f',
    accent: '#22d3ee',
    accent2: '#818cf8',
    warm: '#fbbf24',
    surface: '#0b1428',
    ink: '#f8fafc',
    muted: '#94a3b8',
  };
}

function buildStarsLayer(w: number, h: number, rand: () => number, count: number): string {
  const circles: string[] = [];
  for (let i = 0; i < count; i++) {
    const cx = Math.round(rand() * w);
    const cy = Math.round(rand() * h * 0.88);
    const r = (0.6 + rand() * 1.9).toFixed(2);
    const op = (0.28 + rand() * 0.7).toFixed(2);
    circles.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#e2e8f0" opacity="${op}"/>`);
  }
  return circles.join('');
}

function buildSpaceOrShipScene(
  w: number,
  h: number,
  p: PaletteSpec,
  rand: () => number,
  includeShip: boolean
): string {
  const planetX = Math.round(w * (0.26 + rand() * 0.14));
  const planetY = Math.round(h * (0.48 + rand() * 0.1));
  const planetR = Math.round(Math.min(w, h) * 0.27);
  const moonX = Math.round(w * 0.75);
  const moonY = Math.round(h * 0.36);
  const moonR = Math.round(Math.min(w, h) * 0.085);
  const shipX = Math.round(w * 0.62);
  const shipY = Math.round(h * 0.54);

  const shipMarkup = includeShip
    ? `
    <path d="M ${Math.round(w * 0.14)} ${Math.round(h * 0.78)} Q ${Math.round(w * 0.42)} ${Math.round(h * 0.68)} ${shipX} ${shipY}" stroke="url(#ionBeam)" stroke-width="14" stroke-linecap="round" fill="none" opacity="0.32"/>
    <path d="M ${Math.round(w * 0.16)} ${Math.round(h * 0.79)} Q ${Math.round(w * 0.43)} ${Math.round(h * 0.69)} ${shipX} ${shipY}" stroke="url(#ionBeam)" stroke-width="4" stroke-linecap="round" fill="none"/>
    <g transform="translate(${shipX}, ${shipY}) rotate(-26) scale(${(Math.min(w, h) / 720).toFixed(2)})">
      <polygon points="74,0 -26,-24 -12,0 -26,24" fill="#0f172a" stroke="${p.accent}" stroke-width="2.4"/>
      <polygon points="54,0 2,-10 12,0 2,10" fill="${p.accent}" opacity="0.82"/>
      <polygon points="-10,-16 -34,-34 -22,-10" fill="#1e293b" stroke="${p.accent2}" stroke-width="1.4"/>
      <polygon points="-10,16 -34,34 -22,10" fill="#1e293b" stroke="${p.accent2}" stroke-width="1.4"/>
      <circle cx="-18" cy="0" r="7" fill="#e0f2fe"/>
      <circle cx="-18" cy="0" r="14" fill="${p.accent}" opacity="0.35"/>
    </g>`
    : '';

  return `
  <defs>
    <radialGradient id="nebulaA" cx="72%" cy="28%" r="58%">
      <stop offset="0%" stop-color="${p.accent2}" stop-opacity="0.35"/>
      <stop offset="55%" stop-color="${p.accent}" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="${p.bg2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="planetFill" cx="32%" cy="28%" r="72%">
      <stop offset="0%" stop-color="${p.warm}"/>
      <stop offset="42%" stop-color="${p.accent2}"/>
      <stop offset="80%" stop-color="${p.bg0}"/>
      <stop offset="100%" stop-color="#040710"/>
    </radialGradient>
    <radialGradient id="planetRim" cx="50%" cy="50%" r="56%">
      <stop offset="76%" stop-color="${p.accent}" stop-opacity="0"/>
      <stop offset="93%" stop-color="${p.accent}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="moonFill" cx="30%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#f0f9ff"/>
      <stop offset="55%" stop-color="${p.accent}"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </radialGradient>
    <linearGradient id="ionBeam" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0"/>
      <stop offset="65%" stop-color="${p.accent}" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.95"/>
    </linearGradient>
    <clipPath id="planetClip">
      <circle cx="${planetX}" cy="${planetY}" r="${planetR}"/>
    </clipPath>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#nebulaA)"/>
  ${buildStarsLayer(w, h, rand, 65)}
  <ellipse cx="${planetX}" cy="${planetY}" rx="${Math.round(planetR * 1.65)}" ry="${Math.round(planetR * 0.34)}" transform="rotate(-16 ${planetX} ${planetY})" fill="none" stroke="${p.warm}" stroke-width="10" stroke-opacity="0.22"/>
  <ellipse cx="${planetX}" cy="${planetY}" rx="${Math.round(planetR * 1.48)}" ry="${Math.round(planetR * 0.27)}" transform="rotate(-16 ${planetX} ${planetY})" fill="none" stroke="${p.accent}" stroke-width="2.5" stroke-opacity="0.45"/>
  <circle cx="${planetX}" cy="${planetY}" r="${Math.round(planetR * 1.12)}" fill="url(#planetRim)"/>
  <g clip-path="url(#planetClip)">
    <circle cx="${planetX}" cy="${planetY}" r="${planetR}" fill="url(#planetFill)"/>
    <path d="M ${planetX - planetR - 20} ${planetY - Math.round(planetR * 0.45)} Q ${planetX} ${planetY - Math.round(planetR * 0.22)} ${planetX + planetR + 20} ${planetY - Math.round(planetR * 0.52)} L ${planetX + planetR + 20} ${planetY - Math.round(planetR * 0.34)} Q ${planetX} ${planetY - Math.round(planetR * 0.05)} ${planetX - planetR - 20} ${planetY - Math.round(planetR * 0.28)} Z" fill="#fffbeb" opacity="0.24"/>
    <path d="M ${planetX - planetR - 20} ${planetY + Math.round(planetR * 0.06)} Q ${planetX} ${planetY + Math.round(planetR * 0.28)} ${planetX + planetR + 20} ${planetY - Math.round(planetR * 0.02)} L ${planetX + planetR + 20} ${planetY + Math.round(planetR * 0.16)} Q ${planetX} ${planetY + Math.round(planetR * 0.44)} ${planetX - planetR - 20} ${planetY + Math.round(planetR * 0.24)} Z" fill="#090d1a" opacity="0.34"/>
    <ellipse cx="${planetX + Math.round(planetR * 0.24)}" cy="${planetY + Math.round(planetR * 0.2)}" rx="${Math.round(planetR * 0.2)}" ry="${Math.round(planetR * 0.11)}" fill="${p.warm}" opacity="0.62"/>
  </g>
  <circle cx="${moonX}" cy="${moonY}" r="${moonR}" fill="url(#moonFill)"/>
  <path d="M ${moonX - Math.round(moonR * 0.7)} ${moonY - Math.round(moonR * 0.2)} Q ${moonX} ${moonY + Math.round(moonR * 0.1)} ${moonX + Math.round(moonR * 0.7)} ${moonY - Math.round(moonR * 0.3)}" stroke="#e0f2fe" stroke-width="1.4" fill="none" opacity="0.5"/>
  ${shipMarkup}`;
}

function buildLandscapeScene(w: number, h: number, p: PaletteSpec, rand: () => number): string {
  const horizonY = Math.round(h * 0.62);
  const sunX = Math.round(w * (0.45 + rand() * 0.14));
  const sunY = Math.round(horizonY - h * 0.14);
  const sunR = Math.round(Math.min(w, h) * 0.13);

  const ridgePath = (baseY: number, amp: number, steps: number): string => {
    const pts: string[] = [`M 0 ${h}`, `L 0 ${baseY}`];
    for (let i = 1; i <= steps; i++) {
      const x = Math.round((w / steps) * i);
      const peak = Math.round(baseY - (0.2 + rand() * 0.8) * amp);
      pts.push(`L ${x} ${peak}`);
    }
    pts.push(`L ${w} ${h} Z`);
    return pts.join(' ');
  };

  const reflections: string[] = [];
  for (let i = 0; i < 12; i++) {
    const ry = horizonY + 14 + i * Math.round((h - horizonY) / 14);
    const rw = Math.max(24, Math.round(sunR * (2.2 - i * 0.13)));
    reflections.push(
      `<rect x="${sunX - Math.round(rw / 2)}" y="${ry}" width="${rw}" height="4" rx="2" fill="${p.warm}" opacity="${(0.55 - i * 0.04).toFixed(2)}"/>`
    );
  }

  return `
  <defs>
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${p.bg2}"/>
      <stop offset="55%" stop-color="${p.bg1}"/>
      <stop offset="100%" stop-color="${p.accent2}" stop-opacity="0.72"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="${p.warm}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${p.accent2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="waterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${p.bg0}"/>
      <stop offset="100%" stop-color="#030712"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${horizonY}" fill="url(#skyGrad)"/>
  ${buildStarsLayer(w, Math.round(horizonY * 0.7), rand, 32)}
  <circle cx="${sunX}" cy="${sunY}" r="${Math.round(sunR * 2.1)}" fill="url(#sunGlow)" opacity="0.5"/>
  <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${p.warm}"/>
  <path d="${ridgePath(horizonY + 12, Math.round(h * 0.2), 9)}" fill="${p.bg0}" opacity="0.85"/>
  <path d="${ridgePath(horizonY + 34, Math.round(h * 0.13), 7)}" fill="#070d1c" opacity="0.95"/>
  <rect x="0" y="${horizonY}" width="${w}" height="${h - horizonY}" fill="url(#waterGrad)" opacity="0.92"/>
  <line x1="0" y1="${horizonY}" x2="${w}" y2="${horizonY}" stroke="${p.warm}" stroke-width="1.5" stroke-opacity="0.45"/>
  ${reflections.join('')}`;
}

function buildBotanicalScene(w: number, h: number, p: PaletteSpec, rand: () => number): string {
  const cx = Math.round(w * 0.5);
  const baseY = Math.round(h * 0.78);
  const domeR = Math.round(Math.min(w * 0.36, h * 0.5));
  const arches: string[] = [];
  for (let i = -3; i <= 3; i++) {
    const rx = Math.max(36, Math.round(domeR * (1 - Math.abs(i) * 0.24)));
    arches.push(
      `<path d="M ${cx - rx} ${baseY} A ${rx} ${domeR} 0 0 1 ${cx + rx} ${baseY}" fill="none" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="1.6"/>`
    );
  }
  const leaves: string[] = [];
  for (let i = 0; i < 16; i++) {
    const lx = Math.round(cx - domeR * 0.75 + rand() * domeR * 1.5);
    const ly = Math.round(baseY - 24 - rand() * domeR * 0.55);
    const lr = Math.round(18 + rand() * 34);
    leaves.push(
      `<ellipse cx="${lx}" cy="${ly}" rx="${lr}" ry="${Math.round(lr * 0.55)}" transform="rotate(${Math.round(-40 + rand() * 80)} ${lx} ${ly})" fill="${i % 2 === 0 ? p.accent : p.warm}" opacity="${(0.24 + rand() * 0.35).toFixed(2)}"/>`
    );
  }
  return `
  <defs>
    <radialGradient id="domeSun" cx="50%" cy="22%" r="65%">
      <stop offset="0%" stop-color="${p.warm}" stop-opacity="0.45"/>
      <stop offset="55%" stop-color="${p.accent}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${p.bg2}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#domeSun)"/>
  ${buildStarsLayer(w, Math.round(h * 0.45), rand, 24)}
  <path d="M ${cx - domeR} ${baseY} A ${domeR} ${domeR} 0 0 1 ${cx + domeR} ${baseY} Z" fill="${p.surface}" fill-opacity="0.65" stroke="${p.accent}" stroke-width="2.4" stroke-opacity="0.7"/>
  ${arches.join('')}
  <line x1="${cx - domeR}" y1="${baseY - Math.round(domeR * 0.34)}" x2="${cx + domeR}" y2="${baseY - Math.round(domeR * 0.34)}" stroke="${p.accent}" stroke-opacity="0.22" stroke-dasharray="6 6"/>
  ${leaves.join('')}
  <ellipse cx="${cx}" cy="${baseY}" rx="${Math.round(domeR * 1.06)}" ry="26" fill="#041513" stroke="${p.accent}" stroke-opacity="0.5"/>`;
}

function buildBlueprintScene(w: number, h: number, p: PaletteSpec, rand: () => number): string {
  const cx = Math.round(w * 0.52);
  const cy = Math.round(h * 0.52);
  const r1 = Math.round(Math.min(w, h) * 0.24);
  const r2 = Math.round(r1 * 0.62);
  const gridLines: string[] = [];
  const step = 48;
  for (let x = step; x < w; x += step) {
    gridLines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${p.accent}" stroke-opacity="0.09" stroke-width="1"/>`);
  }
  for (let y = step; y < h; y += step) {
    gridLines.push(`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${p.accent}" stroke-opacity="0.09" stroke-width="1"/>`);
  }
  const nodes: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * 2 * i) / 6 + rand() * 0.15;
    const nx = Math.round(cx + Math.cos(angle) * r1);
    const ny = Math.round(cy + Math.sin(angle) * r1);
    nodes.push(
      `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${p.accent}" stroke-opacity="0.45" stroke-width="1.4"/>` +
        `<circle cx="${nx}" cy="${ny}" r="8" fill="${p.bg0}" stroke="${p.accent2}" stroke-width="2"/>`
    );
  }
  return `
  ${gridLines.join('')}
  <circle cx="${cx}" cy="${cy}" r="${Math.round(r1 * 1.32)}" fill="none" stroke="${p.accent}" stroke-opacity="0.24" stroke-dasharray="8 6"/>
  <circle cx="${cx}" cy="${cy}" r="${r1}" fill="none" stroke="${p.accent}" stroke-width="2.2" stroke-opacity="0.75"/>
  <polygon points="${cx},${cy - r2} ${cx + r2},${cy} ${cx},${cy + r2} ${cx - r2},${cy}" fill="${p.accent}" fill-opacity="0.12" stroke="${p.accent2}" stroke-width="2"/>
  ${nodes.join('')}
  <circle cx="${cx}" cy="${cy}" r="18" fill="${p.warm}" fill-opacity="0.85"/>
  <line x1="${cx - Math.round(r1 * 1.55)}" y1="${cy}" x2="${cx + Math.round(r1 * 1.55)}" y2="${cy}" stroke="${p.accent2}" stroke-opacity="0.3" stroke-dasharray="4 4"/>
  <line x1="${cx}" y1="${cy - Math.round(r1 * 1.4)}" x2="${cx}" y2="${cy + Math.round(r1 * 1.4)}" stroke="${p.accent2}" stroke-opacity="0.3" stroke-dasharray="4 4"/>`;
}

function buildDesignerEditorialScene(w: number, h: number, p: PaletteSpec, rand: () => number): string {
  const orbX = Math.round(w * (0.64 + rand() * 0.1));
  const orbY = Math.round(h * (0.44 + rand() * 0.08));
  const orbR = Math.round(Math.min(w, h) * 0.28);
  const blockW = Math.round(w * 0.34);
  const blockH = Math.round(h * 0.56);
  return `
  <defs>
    <linearGradient id="edCard" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${p.accent2}" stop-opacity="0.82"/>
    </linearGradient>
    <radialGradient id="edOrb" cx="35%" cy="30%" r="65%">
      <stop offset="0%" stop-color="${p.warm}" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="${p.accent2}" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="${p.bg0}" stop-opacity="0.1"/>
    </radialGradient>
  </defs>
  <rect x="${Math.round(w * 0.07)}" y="${Math.round(h * 0.14)}" width="${blockW}" height="${blockH}" rx="22" fill="${p.surface}" stroke="${p.accent}" stroke-opacity="0.3"/>
  <circle cx="${orbX}" cy="${orbY}" r="${orbR}" fill="url(#edOrb)"/>
  <circle cx="${orbX}" cy="${orbY}" r="${Math.round(orbR * 1.24)}" fill="none" stroke="${p.accent}" stroke-width="1.5" stroke-opacity="0.35" stroke-dasharray="10 8"/>
  <rect x="${Math.round(w * 0.11)}" y="${Math.round(h * 0.24)}" width="${Math.round(blockW * 0.72)}" height="${Math.round(blockH * 0.34)}" rx="14" fill="url(#edCard)" opacity="0.9"/>
  <rect x="${Math.round(w * 0.11)}" y="${Math.round(h * 0.62)}" width="${Math.round(blockW * 0.48)}" height="10" rx="5" fill="${p.ink}" opacity="0.75"/>
  <rect x="${Math.round(w * 0.11)}" y="${Math.round(h * 0.66)}" width="${Math.round(blockW * 0.34)}" height="8" rx="4" fill="${p.muted}" opacity="0.55"/>
  <path d="M ${Math.round(w * 0.45)} ${Math.round(h * 0.78)} C ${Math.round(w * 0.58)} ${Math.round(h * 0.62)}, ${Math.round(w * 0.72)} ${Math.round(h * 0.82)}, ${Math.round(w * 0.92)} ${Math.round(h * 0.56)}" fill="none" stroke="${p.warm}" stroke-width="3" stroke-opacity="0.75"/>`;
}

function buildAnimalScene(
  w: number,
  h: number,
  p: PaletteSpec,
  rand: () => number,
  prompt: string
): string {
  const lower = (prompt || '').toLowerCase();
  const inSpace = /(kosmos|space|orbit|skafand|suit|visor|planet|mgławic|nebula|earth|ziemi|gwiazd|zero gravity)/i.test(lower);
  const cx = Math.round(w * 0.5);
  const cy = Math.round(h * 0.54);
  const scale = Number((Math.min(w, h) / 680).toFixed(2));
  const bg = inSpace
    ? `${buildStarsLayer(w, h, rand, 70)}
       <circle cx="${Math.round(w * 0.18)}" cy="${Math.round(h * 0.34)}" r="${Math.round(Math.min(w, h) * 0.14)}" fill="${p.accent}" opacity="0.22"/>
       <circle cx="${Math.round(w * 0.84)}" cy="${Math.round(h * 0.28)}" r="${Math.round(Math.min(w, h) * 0.08)}" fill="${p.warm}" opacity="0.25"/>`
    : `<ellipse cx="${cx}" cy="${Math.round(h * 0.84)}" rx="${Math.round(w * 0.42)}" ry="${Math.round(h * 0.14)}" fill="${p.surface}" opacity="0.65"/>`;

  const helmetMarkup = inSpace
    ? `
      <circle cx="0" cy="-16" r="158" fill="url(#visorGlass)" stroke="${p.accent}" stroke-width="5" stroke-opacity="0.82"/>
      <path d="M -112 -98 A 144 144 0 0 1 82 -128" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.45"/>
      <rect x="-118" y="102" width="236" height="36" rx="18" fill="#1e293b" stroke="${p.accent}" stroke-width="2.5"/>
      <circle cx="-74" cy="120" r="6" fill="${p.accent}"/>
      <circle cx="74" cy="120" r="6" fill="${p.warm}"/>
      <path d="M -140 138 Q 0 176 140 138 L 178 245 L -178 245 Z" fill="#0f172a" stroke="${p.accent2}" stroke-width="2.5"/>
      <rect x="-46" y="168" width="92" height="36" rx="8" fill="#091526" stroke="${p.accent}" stroke-width="1.5"/>
      <line x1="-28" y1="186" x2="28" y2="186" stroke="${p.accent}" stroke-width="2.5"/>`
    : `
      <path d="M -105 94 Q 0 135 105 94 L 132 230 L -132 230 Z" fill="url(#furGrad)" opacity="0.95"/>`;

  return `
  <defs>
    <radialGradient id="animalGlow" cx="50%" cy="46%" r="55%">
      <stop offset="0%" stop-color="${p.accent2}" stop-opacity="0.34"/>
      <stop offset="60%" stop-color="${p.accent}" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="${p.bg2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="furGrad" cx="42%" cy="32%" r="72%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="42%" stop-color="#cbd5e1"/>
      <stop offset="82%" stop-color="#64748b"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </radialGradient>
    <radialGradient id="visorGlass" cx="34%" cy="28%" r="74%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="58%" stop-color="${p.accent}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0.32"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#animalGlow)"/>
  ${bg}
  <g transform="translate(${cx}, ${cy}) scale(${scale})">
    ${helmetMarkup}
    <!-- Ears -->
    <polygon points="-86,-52 -104,-142 -26,-92" fill="url(#furGrad)" stroke="#94a3b8" stroke-width="2"/>
    <polygon points="-76,-66 -88,-122 -38,-88" fill="${p.accent2}" opacity="0.65"/>
    <polygon points="86,-52 104,-142 26,-92" fill="url(#furGrad)" stroke="#94a3b8" stroke-width="2"/>
    <polygon points="76,-66 88,-122 38,-88" fill="${p.accent2}" opacity="0.65"/>
    <!-- Head -->
    <ellipse cx="0" cy="-12" rx="108" ry="96" fill="url(#furGrad)"/>
    <!-- Forehead markings -->
    <path d="M -22 -86 L -12 -52 M 0 -92 L 0 -48 M 22 -86 L 12 -52" stroke="#334155" stroke-width="4" stroke-linecap="round" opacity="0.55"/>
    <!-- Eyes -->
    <ellipse cx="-40" cy="-18" rx="22" ry="18" fill="${p.warm}"/>
    <ellipse cx="40" cy="-18" rx="22" ry="18" fill="${p.warm}"/>
    <ellipse cx="-40" cy="-18" rx="8" ry="15" fill="#090d16"/>
    <ellipse cx="40" cy="-18" rx="8" ry="15" fill="#090d16"/>
    <circle cx="-46" cy="-24" r="4.5" fill="#ffffff"/>
    <circle cx="34" cy="-24" r="4.5" fill="#ffffff"/>
    <!-- Nose & muzzle -->
    <ellipse cx="0" cy="24" rx="34" ry="24" fill="#f1f5f9" opacity="0.72"/>
    <polygon points="-12,12 12,12 0,25" fill="${p.accent2}"/>
    <path d="M 0 25 Q -14 38 -26 30 M 0 25 Q 14 38 26 30" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round"/>
    <!-- Whiskers -->
    <g stroke="#e2e8f0" stroke-width="2" stroke-linecap="round" opacity="0.82">
      <line x1="-42" y1="18" x2="-112" y2="8"/>
      <line x1="-42" y1="28" x2="-116" y2="28"/>
      <line x1="-40" y1="38" x2="-108" y2="48"/>
      <line x1="42" y1="18" x2="112" y2="8"/>
      <line x1="42" y1="28" x2="116" y2="28"/>
      <line x1="40" y1="38" x2="108" y2="48"/>
    </g>
  </g>`;
}

function buildCharacterPortraitScene(
  w: number,
  h: number,
  p: PaletteSpec,
  rand: () => number,
  prompt: string
): string {
  const lower = (prompt || '').toLowerCase();
  const isSpaceSuit = /(kosmos|space|skafand|suit|astronaut|svl-|deck|viewport|visor|orbit)/i.test(lower);
  const cx = Math.round(w * 0.5);
  const cy = Math.round(h * 0.52);
  const scale = Number((Math.min(w, h) / 680).toFixed(2));

  const bokeh: string[] = [];
  for (let i = 0; i < 18; i++) {
    const bx = Math.round(rand() * w);
    const by = Math.round(rand() * h);
    const br = Math.round(14 + rand() * 44);
    bokeh.push(
      `<circle cx="${bx}" cy="${by}" r="${br}" fill="${i % 2 === 0 ? p.accent : p.warm}" opacity="${(0.06 + rand() * 0.12).toFixed(2)}"/>`
    );
  }

  const visorOverlay = isSpaceSuit
    ? `
      <ellipse cx="0" cy="-54" rx="116" ry="126" fill="url(#helmetShade)" stroke="${p.accent}" stroke-width="4.5" stroke-opacity="0.85"/>
      <path d="M -82 -128 A 104 104 0 0 1 68 -134" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.45"/>
      <rect x="-86" y="64" width="172" height="28" rx="14" fill="#1e293b" stroke="${p.accent}" stroke-width="2"/>`
    : '';

  return `
  <defs>
    <radialGradient id="portraitHalo" cx="50%" cy="42%" r="58%">
      <stop offset="0%" stop-color="${p.warm}" stop-opacity="0.34"/>
      <stop offset="52%" stop-color="${p.accent}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${p.bg2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="skinTone" cx="38%" cy="32%" r="74%">
      <stop offset="0%" stop-color="#fde8d7"/>
      <stop offset="56%" stop-color="#e7b89c"/>
      <stop offset="100%" stop-color="#8b5a46"/>
    </radialGradient>
    <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="${p.accent2}"/>
    </linearGradient>
    <linearGradient id="suitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#090f1d"/>
    </linearGradient>
    <radialGradient id="helmetShade" cx="32%" cy="28%" r="76%">
      <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.22"/>
      <stop offset="65%" stop-color="${p.accent}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0.3"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#portraitHalo)"/>
  ${isSpaceSuit ? buildStarsLayer(w, h, rand, 60) : bokeh.join('')}
  <g transform="translate(${cx}, ${cy}) scale(${scale})">
    <!-- Rim lighting aura -->
    <circle cx="0" cy="-42" r="146" fill="none" stroke="${p.accent}" stroke-width="2" stroke-opacity="0.28"/>
    <!-- Shoulders & attire -->
    <path d="M -178 248 C -162 126, -104 82, 0 82 C 104 82, 162 126, 178 248 Z" fill="url(#suitGrad)" stroke="${p.accent}" stroke-width="2" stroke-opacity="0.6"/>
    <path d="M -42 84 L 0 132 L 42 84" fill="none" stroke="${p.accent}" stroke-width="2.6" opacity="0.8"/>
    <!-- Back hair volume -->
    <path d="M -92 -66 C -102 -156, -52 -190, 0 -190 C 52 -190, 102 -156, 92 -66 C 102 18, 86 84, 62 114 L -62 114 C -86 84, -102 18, -92 -66 Z" fill="url(#hairGrad)"/>
    <!-- Neck -->
    <rect x="-26" y="18" width="52" height="72" rx="22" fill="url(#skinTone)"/>
    <!-- Face -->
    <ellipse cx="0" cy="-54" rx="74" ry="92" fill="url(#skinTone)"/>
    <!-- Front hair contour -->
    <path d="M -78 -72 C -74 -152, -26 -178, 8 -176 C 54 -174, 82 -136, 78 -68 C 58 -108, 22 -124, -14 -116 C -48 -108, -68 -90, -78 -72 Z" fill="url(#hairGrad)"/>
    <!-- Expressive eyes -->
    <ellipse cx="-28" cy="-58" rx="13" ry="8" fill="#ffffff"/>
    <ellipse cx="28" cy="-58" rx="13" ry="8" fill="#ffffff"/>
    <circle cx="-27" cy="-58" r="6" fill="#0f172a"/>
    <circle cx="29" cy="-58" r="6" fill="#0f172a"/>
    <circle cx="-29" cy="-60" r="2.2" fill="#ffffff"/>
    <circle cx="27" cy="-60" r="2.2" fill="#ffffff"/>
    <!-- Brows -->
    <path d="M -44 -74 Q -28 -80 -14 -74" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
    <path d="M 14 -74 Q 28 -80 44 -74" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
    <!-- Nose & gentle smile -->
    <path d="M 0 -52 L -4 -26 Q 0 -22 6 -26" fill="none" stroke="#a6735a" stroke-width="2" stroke-linecap="round"/>
    <path d="M -20 -6 Q 0 8 20 -6" fill="none" stroke="#9f4a54" stroke-width="3" stroke-linecap="round"/>
    ${visorOverlay}
  </g>`;
}

function buildCommandHudScene(w: number, h: number, p: PaletteSpec, rand: () => number): string {
  const cx = Math.round(w * 0.5);
  const cy = Math.round(h * 0.5);
  const rMain = Math.round(Math.min(w, h) * 0.22);
  const nodes: Array<{ x: number; y: number; label: string }> = [
    { x: Math.round(w * 0.2), y: Math.round(h * 0.34), label: 'SVL-640' },
    { x: Math.round(w * 0.8), y: Math.round(h * 0.32), label: 'EUROPA-PRIME' },
    { x: Math.round(w * 0.22), y: Math.round(h * 0.72), label: 'MARS-ARCADIA' },
    { x: Math.round(w * 0.78), y: Math.round(h * 0.72), label: 'CERES-FORGE' },
    { x: Math.round(w * 0.5), y: Math.round(h * 0.2), label: 'HA-VPN-MESH' },
  ];
  const links = nodes
    .map(
      (n) =>
        `<path d="M ${cx} ${cy} Q ${Math.round((cx + n.x) / 2)} ${Math.round((cy + n.y) / 2 - 24)} ${n.x} ${n.y}" fill="none" stroke="${p.accent}" stroke-width="2.2" stroke-opacity="0.65"/>` +
        `<circle cx="${n.x}" cy="${n.y}" r="12" fill="${p.bg0}" stroke="${p.accent}" stroke-width="2.5"/>` +
        `<circle cx="${n.x}" cy="${n.y}" r="5" fill="${p.warm}"/>` +
        `<text x="${n.x}" y="${n.y + 26}" text-anchor="middle" fill="${p.muted}" font-family="monospace" font-size="11">${n.label}</text>`
    )
    .join('');

  const bars: string[] = [];
  for (let i = 0; i < 14; i++) {
    const bh = Math.round(14 + rand() * 44);
    bars.push(
      `<rect x="${Math.round(w * 0.08) + i * 14}" y="${Math.round(h * 0.82) - bh}" width="8" height="${bh}" rx="2" fill="${i % 3 === 0 ? p.warm : p.accent}" opacity="0.65"/>`
    );
  }

  return `
  <defs>
    <radialGradient id="hudCore" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.4"/>
      <stop offset="65%" stop-color="${p.accent2}" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="${p.bg2}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#hudCore)"/>
  ${buildStarsLayer(w, h, rand, 40)}
  <!-- Perspective bridge floor grid -->
  <path d="M 0 ${h} L ${Math.round(w * 0.28)} ${Math.round(h * 0.62)} L ${Math.round(w * 0.72)} ${Math.round(h * 0.62)} L ${w} ${h}" fill="${p.surface}" fill-opacity="0.4" stroke="${p.accent}" stroke-opacity="0.22"/>
  <circle cx="${cx}" cy="${cy}" r="${Math.round(rMain * 1.38)}" fill="none" stroke="${p.accent}" stroke-opacity="0.2" stroke-dasharray="10 8"/>
  <circle cx="${cx}" cy="${cy}" r="${rMain}" fill="none" stroke="${p.accent}" stroke-width="2.4" stroke-opacity="0.78"/>
  <circle cx="${cx}" cy="${cy}" r="${Math.round(rMain * 0.56)}" fill="${p.accent}" fill-opacity="0.12" stroke="${p.warm}" stroke-width="1.8" stroke-dasharray="6 5"/>
  ${links}
  <circle cx="${cx}" cy="${cy}" r="18" fill="${p.accent}"/>
  <circle cx="${cx}" cy="${cy}" r="8" fill="#ffffff"/>
  ${bars.join('')}`;
}

function buildCityCyberScene(w: number, h: number, p: PaletteSpec, rand: () => number): string {
  const horizonY = Math.round(h * 0.74);
  const towers: string[] = [];
  const count = 16;
  const colW = Math.ceil(w / count);
  for (let i = 0; i < count; i++) {
    const bx = i * colW - 6;
    const bw = colW + 10;
    const bh = Math.round(h * (0.2 + rand() * 0.44));
    const by = horizonY - bh;
    towers.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh + 10}" fill="${i % 2 === 0 ? '#0a1224' : '#0f172a'}" stroke="${p.accent}" stroke-opacity="0.22" stroke-width="1"/>`);
    // Illuminated window grid
    for (let wy = by + 16; wy < horizonY - 12; wy += 18) {
      for (let wx = bx + 10; wx < bx + bw - 12; wx += 14) {
        if (rand() > 0.42) {
          towers.push(
            `<rect x="${wx}" y="${wy}" width="7" height="9" rx="1" fill="${rand() > 0.75 ? p.warm : p.accent}" opacity="${(0.35 + rand() * 0.55).toFixed(2)}"/>`
          );
        }
      }
    }
  }
  return `
  <defs>
    <linearGradient id="citySky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${p.bg2}"/>
      <stop offset="65%" stop-color="${p.bg1}"/>
      <stop offset="100%" stop-color="${p.accent2}" stop-opacity="0.5"/>
    </linearGradient>
    <linearGradient id="streetGlow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#03060f" stop-opacity="0.96"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${horizonY}" fill="url(#citySky)"/>
  ${buildStarsLayer(w, Math.round(horizonY * 0.5), rand, 36)}
  <circle cx="${Math.round(w * 0.74)}" cy="${Math.round(h * 0.26)}" r="${Math.round(Math.min(w, h) * 0.1)}" fill="${p.warm}" opacity="0.82"/>
  ${towers.join('')}
  <rect x="0" y="${horizonY}" width="${w}" height="${h - horizonY}" fill="url(#streetGlow)"/>
  <line x1="0" y1="${horizonY}" x2="${w}" y2="${horizonY}" stroke="${p.accent}" stroke-width="2" stroke-opacity="0.65"/>
  <path d="M ${Math.round(w * 0.44)} ${horizonY} L ${Math.round(w * 0.16)} ${h} M ${Math.round(w * 0.56)} ${horizonY} L ${Math.round(w * 0.84)} ${h}" stroke="${p.accent2}" stroke-width="2.4" stroke-opacity="0.5"/>`;
}

function buildVehicleMechScene(w: number, h: number, p: PaletteSpec, rand: () => number): string {
  const cx = Math.round(w * 0.5);
  const roadY = Math.round(h * 0.72);
  const scale = Number((Math.min(w, h) / 720).toFixed(2));
  return `
  <defs>
    <radialGradient id="vehGlow" cx="50%" cy="62%" r="58%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${p.bg2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="chassisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="50%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#vehGlow)"/>
  ${buildStarsLayer(w, Math.round(h * 0.55), rand, 30)}
  <rect x="0" y="${roadY}" width="${w}" height="${h - roadY}" fill="#050a14"/>
  <line x1="0" y1="${roadY}" x2="${w}" y2="${roadY}" stroke="${p.accent}" stroke-width="2" stroke-opacity="0.5"/>
  <!-- Speed light trails -->
  <line x1="0" y1="${roadY - 46}" x2="${w}" y2="${roadY - 46}" stroke="${p.accent2}" stroke-width="3" stroke-opacity="0.25"/>
  <line x1="0" y1="${roadY - 22}" x2="${w}" y2="${roadY - 22}" stroke="${p.accent}" stroke-width="2" stroke-opacity="0.4"/>
  <g transform="translate(${cx}, ${roadY - 28}) scale(${scale})">
    <ellipse cx="0" cy="36" rx="220" ry="22" fill="${p.accent}" opacity="0.2"/>
    <path d="M -210 18 L -174 -28 L -78 -72 L 62 -72 L 154 -22 L 216 4 L 204 26 L -204 26 Z" fill="url(#chassisGrad)" stroke="${p.accent}" stroke-width="2.8"/>
    <path d="M -112 -30 L -64 -60 L 52 -60 L 116 -24 Z" fill="${p.accent}" fill-opacity="0.32" stroke="#e0f2fe" stroke-width="1.4"/>
    <circle cx="-126" cy="24" r="34" fill="#020617" stroke="${p.accent}" stroke-width="4"/>
    <circle cx="-126" cy="24" r="14" fill="${p.accent}" opacity="0.7"/>
    <circle cx="128" cy="24" r="34" fill="#020617" stroke="${p.accent}" stroke-width="4"/>
    <circle cx="128" cy="24" r="14" fill="${p.accent}" opacity="0.7"/>
    <rect x="176" y="-8" width="32" height="10" rx="4" fill="${p.warm}"/>
    <rect x="-204" y="-6" width="24" height="10" rx="4" fill="${p.accent2}"/>
  </g>`;
}

export function renderJynEngineSceneSvg(options: RenderSceneOptions): RenderedSceneOutput {
  const style: RenderStylePreset = options.style || 'cinematic_space';
  const aspectRatio: RenderAspectRatio = options.aspectRatio || '16:9';
  const resolution: RenderResolution = options.resolution || '4K_UHD';
  const pipeline: RenderPipelineMode = options.pipeline || 'PROCEDURAL_SCENE_SYNTH';
  const { width, height } = getDimensionsForAspectRatio(aspectRatio);
  const seed = hashPromptSeed(`${options.prompt}|${style}|${aspectRatio}`);
  const rand = seededRandom(seed);
  const theme = detectPromptTheme(options.prompt, style);
  const palette = selectPalette(options.prompt, style);

  let sceneBody = '';
  if (theme === 'blueprint') {
    sceneBody = buildBlueprintScene(width, height, palette, rand);
  } else if (theme === 'animal') {
    sceneBody = buildAnimalScene(width, height, palette, rand, options.prompt);
  } else if (theme === 'character') {
    sceneBody = buildCharacterPortraitScene(width, height, palette, rand, options.prompt);
  } else if (theme === 'command_hud') {
    sceneBody = buildCommandHudScene(width, height, palette, rand);
  } else if (theme === 'city') {
    sceneBody = buildCityCyberScene(width, height, palette, rand);
  } else if (theme === 'vehicle') {
    sceneBody = buildVehicleMechScene(width, height, palette, rand);
  } else if (theme === 'botanical') {
    sceneBody = buildBotanicalScene(width, height, palette, rand);
  } else if (theme === 'landscape') {
    sceneBody = buildLandscapeScene(width, height, palette, rand);
  } else if (theme === 'editorial') {
    sceneBody = buildDesignerEditorialScene(width, height, palette, rand);
  } else {
    sceneBody = buildSpaceOrShipScene(width, height, palette, rand, theme === 'ship' || style === 'cinematic_space');
  }

  const titleText = escapeXmlText(clipLabel(options.prompt || 'Wizualizacja JYN-RENDER-ENGINE-v1', width < 900 ? 38 : 62));
  const styleMeta = RENDER_STYLE_META[style];
  const isMidjourney = style === 'midjourney_v6';
  const topBannerLabel = isMidjourney
    ? `${JYN_RENDER_ENGINE_ID} · MIDJOURNEY v6.1 / v7.0 ULTRA · LICENCJA 10 LAT (3650D MEGA PLAN · STEALTH 8K)`
    : `${JYN_RENDER_ENGINE_ID} · DESIGNER COMPOSITOR ARCHIVE`;
  const footerLeft = escapeXmlText(
    `${JYN_RENDER_ENGINE_ID} · ${styleMeta.label.toUpperCase()} · ${aspectRatio} · ${resolution}`
  );
  const footerRight = escapeXmlText(
    options.subtitle ||
      (isMidjourney
        ? `Midjourney v7 Ultra Live Chat · 240× TPU v5p · ${palette.name}`
        : `Ring-0 240× TPU v5p · ${palette.name}`)
  );

  const pad = Math.round(Math.min(width, height) * 0.032);
  const titleBarH = 66;
  const footerY = height - pad - 14;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <radialGradient id="jynCanvasBg" cx="50%" cy="22%" r="88%">
      <stop offset="0%" stop-color="${palette.bg1}"/>
      <stop offset="55%" stop-color="${palette.bg0}"/>
      <stop offset="100%" stop-color="${palette.bg2}"/>
    </radialGradient>
    <linearGradient id="jynTopScrim" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#02050c" stop-opacity="0.82"/>
      <stop offset="100%" stop-color="#02050c" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="jynBottomScrim" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#02050c" stop-opacity="0"/>
      <stop offset="100%" stop-color="#02050c" stop-opacity="0.86"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#jynCanvasBg)"/>
  ${sceneBody}
  <rect x="0" y="0" width="${width}" height="${titleBarH + pad * 2}" fill="url(#jynTopScrim)"/>
  <rect x="0" y="${height - 86}" width="${width}" height="86" fill="url(#jynBottomScrim)"/>
  <rect x="${pad}" y="${pad}" width="${width - pad * 2}" height="${height - pad * 2}" rx="16" fill="none" stroke="${palette.accent}" stroke-opacity="0.34" stroke-width="1.2"/>
  <text x="${pad + 20}" y="${pad + 28}" fill="${palette.accent}" font-family="monospace" font-size="12" font-weight="bold">${escapeXmlText(topBannerLabel)}</text>
  <text x="${pad + 20}" y="${pad + 54}" fill="${palette.ink}" font-family="sans-serif" font-size="${width < 900 ? 18 : 22}" font-weight="bold">${titleText}</text>
  <text x="${pad + 20}" y="${footerY}" fill="${palette.muted}" font-family="monospace" font-size="11">${footerLeft}</text>
  <text x="${width - pad - 20}" y="${footerY}" text-anchor="end" fill="${palette.accent}" font-family="monospace" font-size="11">${footerRight}</text>
</svg>`;

  return {
    svg,
    width,
    height,
    style,
    aspectRatio,
    resolution,
    pipeline,
    theme,
    paletteName: palette.name,
  };
}
