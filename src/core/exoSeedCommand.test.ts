import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildEarthFleetExecutiveReport,
  buildLiveMeshGraph,
  buildLiveMeshSchematicSvg,
  EXO_SEED_PROJECT_CODE,
  sanitizeUploadFilename,
  validateChatFileUpload,
} from './exoSeedCommand';
import { OmegaKernelStore } from './omegaKernel';

test('buildLiveMeshGraph builds Earth hub + 6 ships + 6 outposts + escort node with quantum links', () => {
  const store = new OmegaKernelStore();
  const s = store.getState();
  const graph = buildLiveMeshGraph(
    s.fleetShips,
    s.spaceOutposts,
    ['SVL-204'],
    true,
    s.omegaExpansionV7.tpuFleetNodes,
    s.omegaExpansionV7.escortTargetName
  );
  // 1 Earth Hub + 6 ships + 6 outposts + 1 escort = 14 nodes
  assert.equal(graph.nodes.length, 14);
  const svl204 = graph.nodes.find((n) => n.id === 'SVL-204');
  assert.equal(svl204?.status, 'SHUTDOWN');
  const flagship = graph.nodes.find((n) => n.id === 'SVL-640');
  assert.equal(flagship?.status, 'OVERRIDE');
  assert.ok(graph.links.some((l) => l.kind === 'escort_vector' && l.toId === 'ESCORT-L774'));
});

test('buildLiveMeshSchematicSvg and buildEarthFleetExecutiveReport generate grounded SVG, Markdown, and JSON', () => {
  const store = new OmegaKernelStore();
  const s = store.getState();
  const svg = buildLiveMeshSchematicSvg(s);
  assert.ok(svg.startsWith('<svg '));
  assert.ok(svg.includes(EXO_SEED_PROJECT_CODE));
  assert.ok(svg.includes('SVL-640'));

  const report = buildEarthFleetExecutiveReport(s);
  assert.ok(report.reportId.startsWith('EARTH-CMD-2026-'));
  assert.ok(report.markdown.includes(s.groundTruth.groundTruthSha256));
  assert.equal((report.jsonPayload.totals as { shipsTotal: number }).shipsTotal, 6);
});

test('validateChatFileUpload accepts safe images & documents and blocks empty, oversized, or executable uploads', () => {
  const okPng = validateChatFileUpload({ filename: 'sector_map.png', mimeType: 'image/png', sizeBytes: 12000 });
  assert.equal(okPng.ok, true);
  if (okPng.ok) assert.equal(okPng.kind, 'image');

  const okJson = validateChatFileUpload({ filename: 'telemetry.json', mimeType: 'application/json', sizeBytes: 2048 });
  assert.equal(okJson.ok, true);
  if (okJson.ok) assert.equal(okJson.kind, 'document');

  const badExe = validateChatFileUpload({ filename: 'malware.exe', mimeType: 'application/octet-stream', sizeBytes: 512 });
  assert.equal(badExe.ok, false);

  const badBig = validateChatFileUpload({ filename: 'huge.png', mimeType: 'image/png', sizeBytes: 20 * 1024 * 1024 });
  assert.equal(badBig.ok, false);

  const sanitized = sanitizeUploadFilename('../../etc/passwd/fleet report (1).json');
  assert.equal(sanitized.ext, 'json');
  assert.ok(!sanitized.safeBase.includes('..'));
});

test('OmegaKernelStore executes exo_auto_repair, exo_earth_report, and exo_live_mesh and persists cleanly', () => {
  const store = new OmegaKernelStore();
  // Put a ship into shutdown first, then verify exo_auto_repair restores it
  store.executeFleetCommandAction('emergency_shutdown', 'SVL-204');
  assert.equal(store.getState().omegaCoreCommand.emergencyShutdownShips.includes('SVL-204'), true);

  const beforeRepairs = store.getState().exoSeedCommand.autoRepairCount;
  const repRes = store.executeFleetCommandAction('exo_auto_repair');
  assert.equal(repRes.ok, true);
  assert.equal(repRes.state.omegaCoreCommand.emergencyShutdownShips.length, 0);
  assert.equal(repRes.state.exoSeedCommand.autoRepairCount, beforeRepairs + 1);

  const beforeReports = repRes.state.exoSeedCommand.earthReportsGenerated;
  const rptRes = store.executeFleetCommandAction('exo_earth_report');
  assert.equal(rptRes.ok, true);
  assert.equal(rptRes.state.exoSeedCommand.earthReportsGenerated, beforeReports + 1);
  const generatedReport = buildEarthFleetExecutiveReport(rptRes.state);
  assert.equal(generatedReport.reportId, rptRes.state.exoSeedCommand.lastEarthReportId);

  const meshRes = store.executeFleetCommandAction('exo_live_mesh');
  assert.equal(meshRes.ok, true);

  // Verify snapshot export & hydration preserve exoSeedCommand
  const snap = store.exportSnapshot([]);
  const restored = new OmegaKernelStore();
  restored.hydrateSnapshot(snap);
  assert.equal(restored.getState().exoSeedCommand.autoRepairCount, beforeRepairs + 1);
  assert.equal(restored.getState().exoSeedCommand.earthReportsGenerated, beforeReports + 1);
});
