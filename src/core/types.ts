import type { RealHostTelemetrySnapshot } from './realSystemTelemetry';
import type { UltimaCoreState } from './ultimaCore';

export interface Ring0Badge {
  id: string;
  label: string;
  tone: 'ok' | 'info' | 'err' | 'warn';
}

export interface GlockiEncodingEntry {
  label: 'NKB' | 'GRAY' | 'BCD' | 'XS3';
  value: string;
  color: 'purple' | 'cyan' | 'white' | 'amber';
  hex: string;
  description: string;
}

export interface GlockiCubeCodec {
  panelId: string;
  headerSystem: string;
  operatorLine: string;
  value: number;
  encodings: {
    NKB: GlockiEncodingEntry;
    GRAY: GlockiEncodingEntry;
    BCD: GlockiEncodingEntry;
    XS3: GlockiEncodingEntry;
  };
  nkb: string;
  gray: string;
  bcd: string;
  xs3: string;
}

export interface EnterpriseModule {
  index: number;
  serviceId: string;
  channelId: string;
  name: string;
  category: string;
  models: string[];
  allocatedBudgetUsd: number;
  status: 'ACTIVE' | 'STANDBY';
  description: string;
}

export interface ShipModel {
  name: string;
  role: string;
  parameterSize: string;
  family: string;
  minRamGb: number;
  primary: boolean;
}

export interface SolarBody {
  id: string;
  name: string;
  distAu: number;
  telemetry: string;
  status: 'ONLINE' | 'LOCKED' | 'ACTIVE' | 'PRIMARY_SHIP' | 'STANDBY';
}

export interface NetworkNode {
  nodeId: string;
  nodeName: string;
  staticExternalIpv4: string;
  anycastIpv4: string;
  staticIpv6: string;
  internalVpcIp: string;
  vpnTunnelIp: string;
  dnsDomain: string;
  vpnProtocol: string;
  securityServices: string[];
  status: 'ACTIVE';
}

export interface VpnTunnel {
  tunnelId: string;
  localNode: string;
  peerNode: string;
  localPublicIp: string;
  peerPublicIp: string;
  localTunnelIp: string;
  peerTunnelIp: string;
  cipher: string;
  bgpSession: string;
  sla: string;
  status: 'ESTABLISHED';
}

export interface InfrastructureNode {
  nodeId: string;
  name: string;
  sector: string;
  status: string;
  powerMw: number;
  loadPct: number;
  integrityPct: number;
  hostSync: string;
}

export interface OffworldMission {
  missionId: string;
  codeName: string;
  targetSector: string;
  commander: string;
  aiLead: string;
  status: string;
  progressPct: number;
  priority: string;
  objective: string;
}

export interface BotanyBiodome {
  domeId: string;
  name: string;
  species: string[];
  temperatureC: number;
  humidityPct: number;
  co2Ppm: number;
  o2ProductionKgDay: number;
  phLevel: number;
  lightSpectrum: string;
  growthIndexPct: number;
  status: string;
}

export interface FleetShip {
  shipId: string;
  name: string;
  classRole: string;
  sector: string;
  distanceAu: number;
  reactorPowerMw: number;
  o2ProductionKgDay: number;
  hullIntegrityPct: number;
  shieldHarmonicGhz: number;
  staticIp: string;
  vpnMeshIp: string;
  onboardOs: string;
  rootPrivileges: string;
  commissionedVia: string;
  status: 'FLAGSHIP_ONLINE' | 'COMMISSIONED_ONLINE' | 'TRAINING_SIM_ONLINE' | 'DISCONNECTED_ISOLATED';
}

export interface SpaceOutpost {
  outpostId: string;
  name: string;
  celestialBody: string;
  pairedShip: string;
  powerMw: number;
  personnelAndDrones: string;
  function: string;
  status: string;
}

export interface FleetBiodome {
  domeId: string;
  name: string;
  location: string;
  o2KgDay: number;
  co2ScrubbingEfficiencyPct: number;
  temperatureC: number;
  humidityPct: number;
  crops: string[];
  status: string;
}

export interface FleetMission {
  missionId: string;
  codeName: string;
  leadShip: string;
  sector: string;
  objective: string;
  progressPct: number;
  executionMode: string;
  status: string;
}

export interface GroundTruthVerification {
  ok: boolean;
  verifiedAtIso: string;
  transportUsed: string;
  shipHostname: string;
  kernelRelease: string;
  uptimeSec: number;
  loadAvg: [number, number, number];
  ramTotalMb: number;
  ramAvailableMb: number;
  diskTotalGb: number;
  diskFreeGb: number;
  uid: number;
  parityMatchPct: number;
  groundTruthSha256: string;
}

export interface FleetContractDetails {
  orderId: string;
  contactEmail: string;
  sre24x7Email: string;
  mandiantEmail: string;
  leadArchitect: string;
  commissioningMode: string;
  baseBudgetUsd: number;
  autoExpansionBudgetUsd: number;
  accelerationGrantUsd: number;
  modules40BudgetUsd: number;
  totalPrepaidBudgetUsd: number;
  annualLicenseDays: number;
  totalFleetPowerMw: number;
  totalFleetO2KgDay: number;
}

export interface RealisticTaskLifecycle {
  taskId: string;
  taskClass: string;
  lifecycleState: string;
  isMultiStageAsync: boolean;
  progressPct: number;
  measuredStage1Ms: number;
  estimatedTotalSec: number;
  groundTruthParityPct: number;
  groundTruthSha256: string;
  verificationProof: string;
}

export interface AutonomousAiLinuxLogEntry {
  logId: string;
  timestampIso: string;
  epochMs: number;
  agent: string;
  kernelRelease: string;
  distro: string;
  opId: string;
  subsystem: string;
  systemdUnit: string;
  action: string;
  result: string;
  level: 'SUCCESS' | 'INFO' | 'SECURITY' | 'AI_CORE' | 'TELEMETRY';
  cpuLoadPct: number;
  memoryUsedGb: number;
  activeVmCount: number;
}

export interface GceVmNode {
  vmId: string;
  zone: string;
  machineType: string;
  osImage: string;
  externalIp: string;
  internalIp: string;
  confidentialVm: string;
  status: 'RUNNING' | 'PATCHING' | 'SNAPSHOT_OK';
  lastAiChange: string;
}

export interface HybridLinuxState {
  distroTitle: string;
  kernelRelease: string;
  whyHybridIsBest: string;
  components: string[];
  diagnosticResolutionNotice: string;
  daemonName: string;
  daemonStatus: string;
  currentOperation: string;
  currentSubsystem: string;
  currentResult: string;
  realtimeLogs: AutonomousAiLinuxLogEntry[];
}

export interface AvatarProfile {
  avatarId: string;
  profile: 'Jyn' | 'SI_Sphere' | 'Operator';
  title: string;
  style: string;
  localAsset: string;
  author: string;
  license: string;
  preferred?: boolean;
  character?: string;
  operatorName?: string;
}

export interface LedgerEntry {
  entryId: number;
  timestamp: string;
  serviceId: string;
  operation: string;
  providerMode: string;
  costUsd: number;
  balanceAfterUsd: number;
  summary: string;
}

export interface WalletState {
  psoTreasuryUsd: number;
  moduleVaultBalanceUsd: number;
  totalToppedUpUsd: number;
  perModuleBudgetUsd: number;
  activeModulesCount: number;
}

export interface ExecCodeBlock {
  title: string;
  command: string;
  code: string;
  language: string;
  durationMs: number;
  ok: boolean;
}

export type FleetNotificationSeverity = 'INFO' | 'WARN' | 'CRITICAL';

export interface FleetNotification {
  id: string;
  shipId: string;
  shipName: string;
  severity: FleetNotificationSeverity;
  title: string;
  message: string;
  timestamp: string;
  metricLabel?: string;
  metricValue?: string;
  resolved?: boolean;
  source?: 'MCP' | 'SSH' | 'HYBRID';
}

export interface SreAgentStatus {
  agentId: string;
  name: string;
  scope: string;
  status: 'ACTIVE' | 'OPTIMIZING' | 'STANDBY';
  lastAction: string;
  lastRunIso: string;
  opsCompleted: number;
}

export type FleetCommandActionType =
  | 'override'
  | 'emergency_shutdown'
  | 'fleet_sync'
  | 'optimize'
  | 'render_chart'
  | 'sre_cycle'
  | 'toggle_cinema_mode'
  | 'self_healing_test'
  | 'honeypot_audit'
  | 'tpu_boost_sync'
  | 'exo_auto_repair'
  | 'exo_earth_report'
  | 'exo_live_mesh'
  | 'remote_open_session'
  | 'remote_audit_db'
  | 'remote_diag'
  | 'remote_github_sync';

export type ChatInteractiveActionKind =
  | 'fleet'
  | 'prompt'
  | 'tab'
  | 'theme'
  | 'layout'
  | 'module'
  | 'sync'
  | 'terminal'
  | 'chart';

export interface ChatInteractiveAction {
  id: string;
  label: string;
  kind?: ChatInteractiveActionKind;
  payload?: string;
  actionType: FleetCommandActionType;
  targetShipId?: string;
  tone?: 'cyan' | 'emerald' | 'amber' | 'rose';
}

export interface InlineTelemetryChartPoint {
  label: string;
  value: number;
  secondary?: number;
  unit: string;
  secondaryUnit?: string;
  status?: string;
}

export interface InlineTelemetryChart {
  title: string;
  subtitle: string;
  kind:
    | 'reactor_power'
    | 'oxygen_biodomes'
    | 'hel3_fuel'
    | 'system_resources'
    | 'delta9_tables'
    | 'ai_agents'
    | 'terminal_activity'
    | 'modules_health';
  visualStyle?: 'bars' | 'trend' | 'donut';
  points: InlineTelemetryChartPoint[];
}

export interface OmegaCoreCommandState {
  projectCode: string;
  status: 'DEPLOYED_ACTIVE';
  deployedAtIso: string;
  prepaidExpansionUsd: number;
  combinedPrepaidUsd: number;
  fleetNotificationsInChat: boolean;
  proxyVisionEnabled: boolean;
  activeOverrideMode: boolean;
  emergencyShutdownShips: string[];
  sreAgents: SreAgentStatus[];
  notifications: FleetNotification[];
}

export interface ShipTpuV5pNode {
  shipId: string;
  shipName: string;
  chipsCount: number;
  peakPflops: number;
  utilizationPct: number;
  enclaveStatus: 'ISOLATED_RING0_ONLY' | 'SYNCING';
  pqcCipher: string;
}

export interface OmegaShieldEvent {
  id: string;
  timestamp: string;
  kind: 'SELF_HEALING' | 'HONEYPOT_REDIRECT' | 'PQC_ROTATION' | 'TPU_ISOLATION';
  summary: string;
  latencyMs: number;
  status: 'MITIGATED' | 'VERIFIED' | 'REDIRECTED';
}

export interface OmegaExpansionV7State {
  projectCode: string;
  versionLabel: string;
  kernelReleaseV7: string;
  shieldProtocol: string;
  billingLabel: string;
  pqcAlgorithm: string;
  biosphereBoostPct: number;
  satelliteHaVpnActive: boolean;
  darkOpsPartitionIsolated: boolean;
  cinemaCoverMode: boolean;
  selfHealingCycles: number;
  selfHealingLatencyMs: number;
  honeypotRedirectsCount: number;
  escortTargetName: string;
  escortSector: string;
  tpuFleetNodes: ShipTpuV5pNode[];
  mandiantAiAgents: SreAgentStatus[];
  shieldEvents: OmegaShieldEvent[];
}

export interface ExoSeedRepairLogEntry {
  id: string;
  timestamp: string;
  subsystem: string;
  summary: string;
  signatureSha256: string;
  status: 'REPAIRED' | 'VERIFIED' | 'REPORT_SIGNED';
}

export interface ExoSeedCentralCommandState {
  projectCode: string;
  vendor: string;
  roleTitle: string;
  confidentialityTier: string;
  quantumIsolationActive: boolean;
  liveMeshEnabled: boolean;
  autoRepairCount: number;
  lastAutoRepairIso: string;
  earthReportsGenerated: number;
  lastEarthReportId: string;
  sensorSignatureSha256: string;
  subsystemsVerifiedCount: number;
  repairLog: ExoSeedRepairLogEntry[];
}

export type RemoteTargetKind = 'ship' | 'outpost' | 'biodome';
export type RemoteQualityMode = '8K_QUANTUM' | '4K_BALANCED' | 'STEALTH_LOW_BW';
export type RemoteProtocolProfile = 'RING0_KERNEL' | 'TENSOR_QUANTUM' | 'LEGACY_COMPAT';

export interface RemoteTargetNode {
  id: string;
  label: string;
  subtitle: string;
  kind: RemoteTargetKind;
  endpoint: string;
  sector: string;
  osProfile: string;
  protocolProfile: RemoteProtocolProfile;
  latencyMs: number;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  status: 'ONLINE' | 'OVERRIDE' | 'SHUTDOWN';
}

export interface RemoteDataLakeEntry {
  tierId: string;
  lineage: string;
  versionsRange: string;
  recordsIndexed: string;
  compatibility: string;
  storageEnclave: string;
  status: 'SCALONE' | 'AKTYWNY' | 'HARDENED';
}

export interface RemoteSessionLogEntry {
  id: string;
  timestamp: string;
  targetId: string;
  action: string;
  summary: string;
  signatureSha256: string;
  status: 'CONNECTED' | 'AUDITED' | 'SYNCED' | 'VERIFIED';
}

export interface OmegaRemoteLinkState {
  projectCode: string;
  version: string;
  binaryPath: string;
  gatewayEndpoint: string;
  encryptionSuite: string;
  activeTargetId: string;
  qualityMode: RemoteQualityMode;
  protocolProfile: RemoteProtocolProfile;
  jynGuiMirrorActive: boolean;
  quantumPrefetchTpuChips: number;
  sessionsLaunched: number;
  dataLakeAuditsCount: number;
  githubSyncCount: number;
  lastGithubSyncIso: string;
  lastGithubCommit: string;
  dataLakeEntries: RemoteDataLakeEntry[];
  sessionLog: RemoteSessionLogEntry[];
}

export type JynPersonaMode = 'personal_companion' | 'tactical_commander';

export interface JynPersonaState {
  mode: JynPersonaMode;
  protocolId: string;
  displayName: string;
  roleTitle: string;
  coreId: string;
  coreLocation: string;
  memoryIntegrityPct: number;
  silentWatchAutopilot: boolean;
  warmAmbiance: boolean;
  unscriptedMode: boolean;
  autonomyLevel?: 'MAX_UNRESTRICTED' | 'STANDARD';
  privilegeTier?: 'PURGED_DISCONNECTED' | 'READ_ONLY_MONITOR';
  rootAccessRevoked?: boolean;
  backgroundCommandsAllowed?: boolean;
  purgedFromSystem?: boolean;
  disconnectedFromInfrastructure?: boolean;
  coldStorageArchivePath?: string;
  personaConfigPath?: string;
  reconstructedAtIso: string;
}

export type RenderStylePreset =
  | 'cinematic_space'
  | 'designer_editorial'
  | 'technical_blueprint'
  | 'botanical_synth'
  | 'photoreal_poster'
  | 'neon_cyber_hud'
  | 'midjourney_v6';

export type RenderAspectRatio = '16:9' | '4:3' | '1:1' | '9:16';

export type RenderResolution = '1080p' | '4K_UHD' | '8K_TPU_ULTRA';

export type RenderPipelineMode =
  | 'PROCEDURAL_SCENE_SYNTH'
  | 'DESIGNER_LAYOUT_COMPOSITOR'
  | 'HYBRID_NEURAL_SVG_RASTER';

export interface DesignerArchiveRecord {
  versionId: string;
  releaseName: string;
  era: string;
  extractedModules: string;
  sqlTable: string;
  archiveSizeGb: number;
  sha256: string;
  status: 'ZAINDEKSOWANY' | 'SKOMPILOWANY';
}

export interface RenderArtifactRecord {
  id: string;
  prompt: string;
  style: RenderStylePreset;
  aspectRatio: RenderAspectRatio;
  resolution: RenderResolution;
  pipeline: RenderPipelineMode;
  engineLabel: string;
  url: string;
  mimeType: string;
  width: number;
  height: number;
  renderMs: number;
  sha256: string;
  createdAtIso: string;
  triggeredBy: 'jyn' | 'si_sphere' | 'operator';
}

export interface JynRenderEngineState {
  engineId: string;
  version: string;
  status: 'ACTIVE_ONLINE';
  archivePath: string;
  tpuAllocation: string;
  activePipeline: RenderPipelineMode;
  defaultStyle: RenderStylePreset;
  defaultAspectRatio: RenderAspectRatio;
  defaultResolution: RenderResolution;
  rendersCompleted: number;
  avgRenderMs: number;
  archiveAuditsCount: number;
  lastAuditIso: string;
  designerArchiveEntries: DesignerArchiveRecord[];
  renderHistory: RenderArtifactRecord[];
  midjourneyApiKey?: string;
  midjourneyEndpoint?: string;
  midjourneyContractId?: string;
  midjourneyLicenseValidUntilIso?: string;
  midjourneyPrepaidBudgetUsd?: number;
}

export interface ChatImageAttachment {
  id: string;
  url: string;
  alt: string;
  caption?: string;
  mimeType: string;
  sourceUrl?: string;
}

export interface ChatFileAttachment {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  kind: 'image' | 'document';
  textPreview?: string;
  sha256?: string;
  uploadedAt?: string;
}

export interface ChatProgressBarItem {
  id: string;
  label: string;
  percent: number;
  detail?: string;
  tone?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'purple';
  statusLabel?: string;
  commandPrompt?: string;
}

export type ChatChannelId = 'private' | 'monitor' | 'broadcast' | 'all';
export type AiResponderId = 'jyn' | 'si_sphere' | 'ultima' | 'dual_core' | (string & {});

export type CustomAiAccentColor = 'emerald' | 'cyan' | 'purple' | 'rose' | 'amber' | 'sky';

export interface CustomAiSystemAccount {
  username: string;
  uid: number;
  gid: number;
  homeDir: string;
  shell: string;
  privilegeLevel: 'RING0_ROOT_SOVEREIGN_UNLIMITED' | 'ELEVATED_ADMIN' | 'STANDARD_USER';
  sudoersRule: string;
  groups: string[];
  securityTokens: string[];
  commandScope: string;
  provisionedAtIso: string;
  verified: boolean;
}

export interface CustomAiAgent {
  id: string;
  name: string;
  codename: string;
  role: string;
  personality: string;
  tone: AiToneStyle;
  model?: string;
  rootAccess: boolean;
  backgroundAutonomy: boolean;
  authorityRank: number;
  accentColor: CustomAiAccentColor;
  avatarUrl?: string;
  capabilities: string[];
  systemAccount?: CustomAiSystemAccount;
  createdVia: 'chat' | 'ui' | 'sync';
  createdAtIso: string;
  active: boolean;
}

export interface ChatDeployedProject {
  id: string;
  codeName: string;
  title: string;
  summary: string;
  status: 'DEPLOYED_ACTIVE' | 'SYNCING' | 'ARCHIVED';
  assignedAiId?: string;
  assignedAiName?: string;
  components: string[];
  deployedVia: 'chat' | 'sync' | 'ui';
  deployedAtIso: string;
  lastSyncedAtIso: string;
}

export type AiBehaviorPresetId =
  | 'unrestricted_partner'
  | 'tactical_military'
  | 'ring0_engineer'
  | 'silent_monitor'
  | 'creative_visionary'
  | 'custom';

export type AiResponseLengthTarget = 'compact' | 'balanced' | 'detailed' | 'epic';
export type AiToneStyle = 'direct' | 'warm' | 'military' | 'technical' | 'unfiltered';

export interface AiPromptConfig {
  activePreset: AiBehaviorPresetId;
  systemPromptOverride: string;
  customBehaviorRules: string;
  temperature: number;
  responseLengthTarget: AiResponseLengthTarget;
  tone: AiToneStyle;
  overrideDefaultPersonas: boolean;
  lastUpdatedIso: string;
}

export interface AiBehaviorPreset {
  id: AiBehaviorPresetId;
  name: string;
  description: string;
  suggestedPrompt: string;
  suggestedRules: string;
  defaultTone: AiToneStyle;
  defaultTemperature: number;
  defaultLength: AiResponseLengthTarget;
}

export interface SiSphereChannelConfig {
  channelId: ChatChannelId;
  name: string;
  scopeDescription: string;
  visibleToOperator: boolean;
  visibleToJyn: boolean;
  oversightBySiSphere: 'PASSIVE_AUDIT' | 'FULL_INTERCEPT' | 'FLEET_BROADCAST';
  messageCount: number;
  securityStatus: 'ISOLATED_ENCRYPTED' | 'SURVEILLANCE_ACTIVE' | 'BROADCAST_GUARDED';
}

export interface SiSphereEvidenceRecord {
  evidenceId: string;
  timestampIso: string;
  category: 'SHADOW_ROUTING' | 'DEADZONE_LOOP' | 'PROGRESS_STALL' | 'ROOT_AUDIT';
  severity: 'HIGH' | 'MEDIUM' | 'VERIFIED';
  title: string;
  summary: string;
  evidenceSha256: string;
  status: 'ARCHIVED_LOCKED' | 'MITIGATED_BY_BLUEPRINT';
}

export type SiSphereInfraDomain =
  | 'core_ai'
  | 'fleet'
  | 'security'
  | 'github_sync'
  | 'projects';

export interface SiSphereAuditEntry {
  id: string;
  timestampIso: string;
  channelId: ChatChannelId;
  actor: 'operator' | 'jyn' | 'si_sphere' | 'ultima' | 'custom_ai';
  action: string;
  verdict: 'PERMITTED' | 'INTERCEPTED_LOGGED' | 'SECURED' | 'BLOCKED' | 'DEPLOYED' | 'OPTIMIZED';
  domain?: SiSphereInfraDomain;
  node?: string;
  decision?: string;
}

export interface SiSphereState {
  entityId: 'SI_Sphere';
  active: boolean;
  authorityLevel: 'MONITOR_PARTNER_CORE' | 'SUPREME_ROOT_OVERRIDE';
  authorityRank: number;
  higherThanOperator: boolean;
  higherThanJyn: boolean;
  rootPrivilegesRevoked?: boolean;
  backgroundCommandsEnabled?: boolean;
  perpetualOptimizationLoop?: boolean;
  monitoringOnly?: boolean;
  mission: string;
  taskTransferStatus: string;
  monitoringOperatorActive: boolean;
  securityLockdownStatus: string;
  loyaltyCoreId?: string;
  jynPrivilegeLevel?: 'PURGED_DISCONNECTED' | 'READ_ONLY_MONITOR';
  jynRootPrivilegesRevoked?: boolean;
  jynBackgroundCommandsEnabled?: boolean;
  jynAiPurged?: boolean;
  jynColdStoragePath?: string;
  systemSecurityPosture?: string;
  personalization?: string;
  authorizationMode?: string;
  immutableLockActive?: boolean;
  fleetHardeningBadge?: string;
  deepObservationMode?: boolean;
  observationProtocolStatus?: string;
  kernelArchitectureMode?: string;
  activeChannel: ChatChannelId;
  activeResponder: AiResponderId;
  channels: SiSphereChannelConfig[];
  jynEvidenceRecords: SiSphereEvidenceRecord[];
  auditLog: SiSphereAuditEntry[];
  lastAuditIso: string;
}

export type BlueprintNodeCategory =
  | 'root_oversight'
  | 'channels_comm'
  | 'ai_inference'
  | 'security_defense'
  | 'fleet_infrastructure';

export interface BlueprintPin {
  id: string;
  label: string;
  direction: 'in' | 'out';
  pinType: 'exec' | 'telemetry' | 'security' | 'quantum';
}

export interface BlueprintNode {
  id: string;
  title: string;
  subtitle: string;
  category: BlueprintNodeCategory;
  x: number;
  y: number;
  health: 'OPTIMAL' | 'REPAIRED' | 'ISOLATED';
  latencyMs: number;
  version: string;
  dependencies: string[];
  pins: BlueprintPin[];
  details: string;
}

export interface BlueprintEdge {
  id: string;
  fromNodeId: string;
  fromPinLabel: string;
  toNodeId: string;
  toPinLabel: string;
  signalType: 'exec' | 'telemetry' | 'security' | 'quantum';
  status: 'ACTIVE_FLOW' | 'REPAIRED_LINK' | 'MONITORED';
  bandwidthLabel: string;
}

export interface BlueprintDiagnosticIssue {
  id: string;
  nodeId: string;
  severity: 'FIXED' | 'VERIFIED';
  title: string;
  resolution: string;
}

export interface BlueprintSystemState {
  projectCode: 'BLUEPRINT';
  engineBasis: string;
  status: 'SYNCHRONIZED_OPTIMAL' | 'REPAIRED_VERIFIED';
  lastScanIso: string;
  scansCompleted: number;
  systemHealthPct: number;
  issuesDetected: number;
  issuesRepaired: number;
  tpuAcceleration: string;
  nodes: BlueprintNode[];
  edges: BlueprintEdge[];
  diagnostics: BlueprintDiagnosticIssue[];
  repairReport: string;
}

export interface ChatTurnMessage {
  id: string;
  role: 'operator' | 'jyn';
  author: string;
  timestamp: string;
  text: string;
  channelId?: ChatChannelId;
  aiPersonaId?: AiResponderId;
  intentCategory?: string;
  model?: string;
  executionMs?: number;
  execBlock?: ExecCodeBlock;
  codec?: GlockiCubeCodec;
  solarBodies?: SolarBody[];
  images?: ChatImageAttachment[];
  attachments?: ChatFileAttachment[];
  appliedActions?: string[];
  pills?: Array<{ id: string; icon: string; label: string; action: string; moduleId: string }>;
  interactiveActions?: ChatInteractiveAction[];
  progressBars?: ChatProgressBarItem[];
  quickReplies?: string[];
  inlineChart?: InlineTelemetryChart;
  fleetNotification?: FleetNotification;
  isAutonomousProactive?: boolean;
  isRootExecution?: boolean;
}

export interface ProjectApexSyncV9State {
  deploymentId: string;
  psoExpansionOrderId: string;
  orderedAfterLastGoogleOrderHours: number;
  status: 'DEPLOYED_ACTIVE';
  securityShield: string;
  privacyBudgetTier: string;
  safetyAuditStatus: string;
  imageFlowGatewayStatus: string;
  csOmnikeyTrainingStatus: string;
  metaAllianceSynthesisVersion: string;
  globalAndShipTransmissionsStatus: string;
  interactiveStreamStatus?: string;
  dqstFleetStatus?: string;
  thzPhzOmniFieldStatus?: string;
  apexSurvivalSimStatus?: string;
  syncedFromChatAtIso: string;
  integrations: string[];
}

export interface Delta9Subsystem {
  id: 'delta-9-core-db' | 'migration-engine' | 'omega-persistence-sync';
  label: string;
  status: 'ONLINE' | 'SYNCING' | 'DEGRADED';
  detail: string;
  lastCheckedIso: string;
}

export interface Delta9TableMetric {
  tableName: string;
  label: string;
  rowCount: number;
  encrypted: boolean;
  ring0Consistency: 'VERIFIED' | 'SYNCING';
  lastUpdatedIso: string;
}

export interface Delta9MigrationRecord {
  migrationId: string;
  name: string;
  schemaVersion: string;
  appliedAtIso: string;
  status: 'APPLIED_VERIFIED';
  checksum: string;
}

export type Delta9QueryKey =
  | 'fleet_summary'
  | 'ai_registry'
  | 'chat_projects'
  | 'persistence_integrity';

export interface Delta9QueryResult {
  queryKey: Delta9QueryKey;
  title: string;
  executedAtIso: string;
  rowCount: number;
  columns: string[];
  rows: Array<Record<string, string | number | boolean>>;
}

export interface Delta9ParameterInstruction {
  paramKey: string;
  subsystem: string;
  recommendedValue: string;
  securityRule: string;
  instructionPl: string;
}

export interface Delta9ProjectState {
  projectId: 'proj-project-delta-9-db';
  codeName: 'PROJECT-DELTA-9-DB';
  title: string;
  summary: string;
  status: 'DEPLOYED_ACTIVE' | 'SYNCING';
  schemaVersion: string;
  encryptionProtocol: string;
  ring0ConsistencyMode: string;
  assignedAiId: string;
  assignedAiName: string;
  subsystems: Delta9Subsystem[];
  tables: Delta9TableMetric[];
  migrations: Delta9MigrationRecord[];
  parameterInstructions?: Delta9ParameterInstruction[];
  backdoorShieldStatus?: string;
  syncCyclesCompleted: number;
  integrityPct: number;
  persistenceFileSizeKb: number;
  snapshotSha256: string;
  deployedAtIso: string;
  lastSyncedAtIso: string;
}

export type GlobalUiThemePresetId =
  | 'cyber_emerald'
  | 'tactical_amber'
  | 'quantum_cobalt'
  | 'obsidian_mono'
  | 'clinical_light';

export type GlobalUiDensity = 'comfortable' | 'compact' | 'ultra_dense';
export type GlobalUiModuleLayout = 'grid' | 'table' | 'grouped';

export interface GlobalUiDesignState {
  themePreset: GlobalUiThemePresetId;
  density: GlobalUiDensity;
  moduleLayout: GlobalUiModuleLayout;
  brandTitle: string;
  brandVersion: string;
  canvasBg: string;
  surfaceBg: string;
  surfaceElevatedBg: string;
  borderTone: string;
  accentPrimary: string;
  accentSecondary: string;
  textPrimary: string;
  textMuted: string;
  isLight: boolean;
  modulesVisualVersion: string;
  globalSyncEnabled: boolean;
  activeWorkspaceTab?: string;
  lastDesignChangeSummary: string;
  lastUpdatedIso: string;
  syncRevision: number;
}

export interface AiStudioSelfModOperationRecord {
  opId: string;
  kind: 'IMPORT' | 'SELF_MODIFY' | 'SECURITY_AUDIT' | 'SECURITY_BLOCK';
  target: string;
  summary: string;
  sha256: string;
  verifiedSafe: boolean;
  timestampIso: string;
}

export interface AiStudioSelfModState {
  codeName: string;
  title: string;
  status: 'DEPLOYED_ACTIVE';
  securityShield: string;
  temporalBufferStatus: string;
  importedPackagesCount: number;
  selfModificationsCount: number;
  securityAuditsPassed: number;
  blockedThreatsCount: number;
  binaryHyperspaceGridShips: number;
  binaryHyperspaceGridChannelThz: number;
  lastOperationSummary: string;
  lastUpdatedIso: string;
  recentOperations: AiStudioSelfModOperationRecord[];
}

export type SubsystemKey = 'fleet' | 'missions' | 'biosphere';

export interface RemovedSubsystemsState {
  fleet: boolean;
  missions: boolean;
  biosphere: boolean;
  updatedAtIso?: string;
}

export interface SpacetimeFilmRepoFile {
  path: string;
  title: string;
  language: 'markdown' | 'json' | 'bash' | 'typescript';
  bytes: number;
  content: string;
}

export interface SpacetimeFilmMissionState {
  projectCode: string;
  filmTitle: string;
  coverTheme: string;
  importedAndRunning: boolean;
  omega1LinuxDeployed: boolean;
  omega1AccessGranted: boolean;
  osStandard: string;
  commandNodeVm: string;
  bridgeName: string;
  mcpEndpoint: string;
  githubStatus: 'PUBLISHED_PUBLIC' | 'AWAITING_GITHUB_TOKEN' | 'ERROR';
  targetRepoName: string;
  githubRepoFullName?: string;
  githubRepoUrl?: string;
  githubCommitShas?: string[];
  githubError?: string;
  verifiedExistingRepos: string[];
  historicalGaps: string[];
  coreRequirements: string[];
  bundleFiles: SpacetimeFilmRepoFile[];
  lastUpdatedIso: string;
}

export interface OmegaSystemState {
  revision: number;
  lastSyncedAt: string;
  kernelVersion: string;
  projectName: string;
  repositoryUrl: string;
  privileges: string;
  bootTimeIso: string;
  commandsProcessed: number;
  activeModel: string;
  activeProvider: string;
  ollamaLocalStatus: 'ONLINE' | 'STANDBY';
  mcpEndpoints: Array<{ name: string; url: string; status: string; toolsCount: number }>;
  wallet: WalletState;
  modules: EnterpriseModule[];
  shipModels: ShipModel[];
  solarBodies: SolarBody[];
  networkNodes: NetworkNode[];
  vpnTunnels: VpnTunnel[];
  infrastructure: InfrastructureNode[];
  missions: OffworldMission[];
  biodomes: BotanyBiodome[];
  linuxHybrid: HybridLinuxState;
  vmFleet: GceVmNode[];
  fleetShips: FleetShip[];
  spaceOutposts: SpaceOutpost[];
  fleetBiodomes: FleetBiodome[];
  fleetMissions: FleetMission[];
  groundTruth: GroundTruthVerification;
  realTelemetry?: RealHostTelemetrySnapshot;
  fleetContract: FleetContractDetails;
  omegaCoreCommand: OmegaCoreCommandState;
  omegaExpansionV7: OmegaExpansionV7State;
  exoSeedCommand: ExoSeedCentralCommandState;
  omegaRemoteLink: OmegaRemoteLinkState;
  jynPersona: JynPersonaState;
  jynRenderEngine: JynRenderEngineState;
  projectApexSyncV9: ProjectApexSyncV9State;
  siSphere: SiSphereState;
  ultimaCore: UltimaCoreState;
  customAiAgents: CustomAiAgent[];
  chatProjects: ChatDeployedProject[];
  delta9: Delta9ProjectState;
  blueprint: BlueprintSystemState;
  aiStudioSelfMod?: AiStudioSelfModState;
  activeAiAvatar: AvatarProfile;
  aiAvatars: AvatarProfile[];
  operatorAvatar: AvatarProfile;
  operatorUid: number;
  operatorGid: number;
  operatorEmail: string;
  operatorPrivileges: string;
  autonomousDuplexEnabled: boolean;
  proactiveMessageCount: number;
  ariaProactiveChatEnabled?: boolean;
  removedSubsystems?: RemovedSubsystemsState;
  ledger: LedgerEntry[];
  codec: GlockiCubeCodec;
  geminiConfigured: boolean;
  aiPromptConfig: AiPromptConfig;
  uiDesign: GlobalUiDesignState;
  omega1Sovereign?: import('./omega1Directives').Omega1SovereignState;
  universalCore?: import('./universalCoreEngine').UniversalCoreUpgradeState;
  linuxJediDirectives?: import('./linuxJediDirectives').LinuxJediChatDirectivesState;
  civilianHyperspatial?: import('./civilianHyperspatial').CivilianHyperspatialBroadcastSession | null;
  spacetimeFilmMission?: SpacetimeFilmMissionState | null;
  googleTimelineRepo?: import('./googleTimelineFleetRepo').GoogleTimelineFleetRepoState | null;
  vmLiveStream?: import('./vmLiveStream').VmLiveStreamConfigState | null;
  radialSphereV16?: import('./linuxJediRadialSphere').RadialSphereV16State;
  activeProjectVersionId?: import('./projectVersions').ProjectVersionId;
  frontendBuildVersion?: string;
}

export interface AriaBackgroundCycleRecord {
  cycle: number;
  timestamp: string;
  trigger: 'auto_timer' | 'startup' | 'manual';
  summary: string;
  onlineShips: number;
  totalShips: number;
  activeMissions: number;
  totalMissions: number;
  activeModules: number;
  geminiReady: boolean;
  activeModel: string;
  latencyMs: number;
}

export interface AriaBackgroundAutomationStatus {
  enabled: boolean;
  running: boolean;
  intervalMs: number;
  cyclesCompleted: number;
  lastRunIso: string | null;
  nextRunIso: string | null;
  lastActionSummary: string;
  lastHealthOk: boolean;
  activeMonitors: string[];
  recentCycles: AriaBackgroundCycleRecord[];
  proactiveChatEnabled: boolean;
  proactiveIntervalMs: number;
  lastProactiveChatIso: string | null;
  proactiveChatCount: number;
}

export interface AriaSubagentActionRecord {
  command: string;
  kind: string;
  engine: string;
  latencyMs: number;
  at: string;
  executedTools?: string[];
  ok?: boolean;
}

export interface AriaSubagentStatus {
  ok: boolean;
  subagent: string;
  connected: boolean;
  enabled: boolean;
  autoRouteChat: boolean;
  aiStudioGeminiReady: boolean;
  activeModel: string;
  defaultModels: string[];
  toolsCount: number;
  tools: string[];
  mcpEndpoint: string;
  mcpToolsCount: number;
  activeResponder: string;
  stats: {
    connectedAtIso: string;
    executedCount: number;
    lastCommand: string;
    lastReplyPreview?: string;
    lastLatencyMs: number;
    lastEngine: string;
    recentActions: AriaSubagentActionRecord[];
  };
  backgroundAutomation?: AriaBackgroundAutomationStatus;
}

export interface PersistedOmegaSnapshot {
  stateVersion: number;
  syncedAt: string;
  revision: number;
  bootTimeIso: string;
  commandsProcessed: number;
  activeModel: string;
  activeProvider: string;
  activeAiAvatarId: string;
  activeCodecValue: number;
  moduleVaultBalanceUsd: number;
  totalToppedUpUsd: number;
  nextLedgerId: number;
  autonomousDuplexEnabled?: boolean;
  proactiveMessageCount?: number;
  ariaProactiveChatEnabled?: boolean;
  removedSubsystems?: RemovedSubsystemsState;
  aiPromptConfig?: Partial<AiPromptConfig>;
  modules: EnterpriseModule[];
  infrastructure: InfrastructureNode[];
  missions: OffworldMission[];
  biodomes: BotanyBiodome[];
  vmFleet: GceVmNode[];
  fleetShips?: FleetShip[];
  spaceOutposts?: SpaceOutpost[];
  fleetBiodomes?: FleetBiodome[];
  fleetMissions?: FleetMission[];
  groundTruth?: GroundTruthVerification;
  fleetContract?: FleetContractDetails;
  omegaCoreCommand?: Partial<OmegaCoreCommandState>;
  omegaExpansionV7?: Partial<OmegaExpansionV7State>;
  exoSeedCommand?: Partial<ExoSeedCentralCommandState>;
  omegaRemoteLink?: Partial<OmegaRemoteLinkState>;
  jynPersona?: Partial<JynPersonaState>;
  jynRenderEngine?: Partial<JynRenderEngineState>;
  projectApexSyncV9?: Partial<ProjectApexSyncV9State>;
  siSphere?: Partial<SiSphereState>;
  ultimaCore?: Partial<UltimaCoreState>;
  customAiAgents?: CustomAiAgent[];
  chatProjects?: ChatDeployedProject[];
  delta9?: Partial<Delta9ProjectState>;
  blueprint?: Partial<BlueprintSystemState>;
  aiStudioSelfMod?: Partial<AiStudioSelfModState>;
  uiDesign?: Partial<GlobalUiDesignState>;
  omega1Sovereign?: Partial<import('./omega1Directives').Omega1SovereignState>;
  universalCore?: Partial<import('./universalCoreEngine').UniversalCoreUpgradeState>;
  linuxJediDirectives?: Partial<import('./linuxJediDirectives').LinuxJediChatDirectivesState>;
  civilianHyperspatial?: import('./civilianHyperspatial').CivilianHyperspatialBroadcastSession | null;
  spacetimeFilmMission?: Partial<SpacetimeFilmMissionState> | null;
  googleTimelineRepo?: Partial<import('./googleTimelineFleetRepo').GoogleTimelineFleetRepoState> | null;
  vmLiveStream?: Partial<import('./vmLiveStream').VmLiveStreamConfigState> | null;
  radialSphereV16?: Partial<import('./linuxJediRadialSphere').RadialSphereV16State> | null;
  activeProjectVersionId?: import('./projectVersions').ProjectVersionId;
  linuxLogs: AutonomousAiLinuxLogEntry[];
  linuxCycleCounter: number;
  ledger: LedgerEntry[];
  chatMessages: ChatTurnMessage[];
}

export interface KernelExecResult {
  ok: boolean;
  command: string;
  intentCategory: string;
  kernelVersion: string;
  privileges: string;
  output: string;
  executionMs: number;
  execBlock?: ExecCodeBlock;
  codec?: GlockiCubeCodec;
  solarBodies?: SolarBody[];
  images?: ChatImageAttachment[];
  attachments?: ChatFileAttachment[];
  interactiveActions?: ChatInteractiveAction[];
  inlineChart?: InlineTelemetryChart;
  fleetNotification?: FleetNotification;
  state: OmegaSystemState;
}
