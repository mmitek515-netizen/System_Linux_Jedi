import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeSvgMarkup } from './chatMedia';
import {
  createDefaultJynRenderEngineState,
  detectPromptTheme,
  getDimensionsForAspectRatio,
  JYN_RENDER_ENGINE_ID,
  MIDJOURNEY_PURCHASED_API_KEY,
  renderJynEngineSceneSvg,
  selectMidjourneyPhotorealAsset,
} from './jynRenderEngine';
import type { RenderAspectRatio, RenderStylePreset } from './types';

test('default JYN-RENDER-ENGINE-v1 state initializes Midjourney v7 Ultra 10-year API key, photoreal 8K render, and TPU cluster', () => {
  const state = createDefaultJynRenderEngineState('2026-11-28T06:26:30.000Z');
  assert.equal(state.engineId, JYN_RENDER_ENGINE_ID);
  assert.equal(state.status, 'ACTIVE_ONLINE');
  assert.equal(state.defaultStyle, 'midjourney_v6');
  assert.equal(state.defaultResolution, '8K_TPU_ULTRA');
  assert.equal(state.midjourneyApiKey, MIDJOURNEY_PURCHASED_API_KEY);
  assert.equal(state.archivePath, '/root/system/omega/data/designer_archive/');
  assert.ok(state.tpuAllocation.includes('240× TPU v5p'));
  assert.equal(state.designerArchiveEntries.length, 4);
  assert.ok(state.renderHistory.length >= 1);
  assert.ok(state.renderHistory[0]?.url.endsWith('.jpg'));

  const asset = selectMidjourneyPhotorealAsset('Flota Omega_1 & SVL-640 nad świetlistą metropolią orbitalną Ziemi w 8K');
  assert.ok(asset.url.includes('midjourney_omega1_fleet'));
  assert.equal(asset.width, 1920);
  assert.equal(asset.height, 1080);
});

test('detectPromptTheme routes Polish & English visual prompts to matching scene generators', () => {
  assert.equal(detectPromptTheme('A majestic cat in a high-tech space suit floating in zero gravity', 'cinematic_space'), 'animal');
  assert.equal(detectPromptTheme('Kot w skafandrze kosmicznym', 'cinematic_space'), 'animal');
  assert.equal(detectPromptTheme('A hyper-realistic cinematic portrait of a human figure in space', 'cinematic_space'), 'character');
  assert.equal(detectPromptTheme('Portret astronauty na pokładzie SVL-640', 'photoreal_poster'), 'character');
  assert.equal(detectPromptTheme('Central command interface showing vast star fleet synchronization', 'neon_cyber_hud'), 'command_hud');
  assert.equal(detectPromptTheme('Cyberpunkowe miasto nocą z neonami', 'photoreal_poster'), 'city');
  assert.equal(detectPromptTheme('Futurystyczny samochód sportowy na autostradzie'), 'vehicle');
  assert.equal(detectPromptTheme('Schemat reaktora fuzji Hel-3'), 'blueprint');
  assert.equal(detectPromptTheme('Biokopuła botaniczna Eden-Alpha z lasem'), 'botanical');
  assert.equal(detectPromptTheme('Zachód słońca nad oceanem i górami'), 'landscape');
  assert.equal(detectPromptTheme('Plakat minimalistyczny Microsoft Designer'), 'editorial');
  assert.equal(detectPromptTheme('Statek SVL-640 Terra-Luna Gateway w locie'), 'ship');
  assert.equal(detectPromptTheme('Widok na Jowisza i Europę z orbity'), 'space');
});

test('renderJynEngineSceneSvg generates safe, valid SVG across all 7 styles (including midjourney_v6) and 4 aspect ratios', () => {
  const styles: RenderStylePreset[] = [
    'cinematic_space',
    'designer_editorial',
    'technical_blueprint',
    'botanical_synth',
    'photoreal_poster',
    'neon_cyber_hud',
    'midjourney_v6',
  ];
  const ratios: RenderAspectRatio[] = ['16:9', '4:3', '1:1', '9:16'];

  for (const style of styles) {
    for (const aspectRatio of ratios) {
      const dims = getDimensionsForAspectRatio(aspectRatio);
      const out = renderJynEngineSceneSvg({
        prompt: `Test render <script>alert(1)</script> ${style} ${aspectRatio}`,
        style,
        aspectRatio,
        resolution: '4K_UHD',
      });
      assert.equal(out.width, dims.width);
      assert.equal(out.height, dims.height);
      assert.ok(out.svg.startsWith('<svg '));
      assert.ok(out.svg.endsWith('</svg>'));
      assert.ok(out.svg.includes(`viewBox="0 0 ${dims.width} ${dims.height}"`));
      assert.ok(!out.svg.includes('<script>'));
      if (style === 'midjourney_v6') {
        assert.ok(out.svg.includes('MIDJOURNEY v6.1 / v7.0 ULTRA · LICENCJA 10 LAT'));
      }
      const sanitized = sanitizeSvgMarkup(out.svg);
      assert.ok(sanitized && sanitized.includes(JYN_RENDER_ENGINE_ID));
    }
  }
});
