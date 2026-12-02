import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractImageRequestsFromReply,
  isImageGenerationRequest,
  isSafeImageUrl,
  parseMessageSegments,
  sanitizeSvgMarkup,
} from './chatMedia';

test('parseMessageSegments converts valid markdown images and isolates bare ![alt] descriptions', () => {
  const bare = 'Oto widok:\n![Widok na Jowisza i Europę z artystyczną interpretacją smug śladów jonowych statku klasy Apex]';
  const bareSegs = parseMessageSegments(bare);
  assert.equal(bareSegs.length, 2);
  assert.deepEqual(bareSegs[0], { type: 'text', content: 'Oto widok:' });
  assert.deepEqual(bareSegs[1], {
    type: 'unresolved_image',
    alt: 'Widok na Jowisza i Europę z artystyczną interpretacją smug śladów jonowych statku klasy Apex',
  });

  const valid = 'Telemetria optyczna:\n![Sektor Jowisza](/api/omega/media/abc.svg)';
  const validSegs = parseMessageSegments(valid);
  assert.equal(validSegs.length, 2);
  assert.equal(validSegs[1].type, 'image');
  if (validSegs[1].type === 'image') {
    assert.equal(validSegs[1].src, '/api/omega/media/abc.svg');
    assert.equal(validSegs[1].alt, 'Sektor Jowisza');
  }
});

test('isSafeImageUrl allows local assets, api routes, http/https, and image data URIs while blocking XSS', () => {
  assert.equal(isSafeImageUrl('/assets/aistudio/12963.1_99b70078.jpg'), true);
  assert.equal(isSafeImageUrl('/api/omega/media/frame-1.svg'), true);
  assert.equal(isSafeImageUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='), true);
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('data:text/html,<script>alert(1)</script>'), false);
});

test('sanitizeSvgMarkup removes script/foreignObject/event handlers and ensures xmlns + viewBox', () => {
  const dirty = '```svg\n<svg onclick="alert(1)"><script>evil()</script><foreignObject>bad</foreignObject><circle cx="50" cy="50" r="20" onload="xss()" fill="#22d3ee"/></svg>\n```';
  const clean = sanitizeSvgMarkup(dirty);
  assert.ok(clean);
  assert.equal(clean.includes('<script'), false);
  assert.equal(clean.includes('foreignObject'), false);
  assert.equal(clean.includes('onclick'), false);
  assert.equal(clean.includes('onload'), false);
  assert.equal(clean.includes('xmlns="http://www.w3.org/2000/svg"'), true);
  assert.equal(clean.includes('viewBox="0 0 960 540"'), true);

  const square = sanitizeSvgMarkup('<svg><circle cx="512" cy="512" r="200"/></svg>', 1024, 1024);
  assert.ok(square && square.includes('viewBox="0 0 1024 1024"'));
});

test('extractImageRequestsFromReply extracts fenced SVGs, generate:// tags, and bare ![description]', () => {
  const reply = [
    'Oto zamówiony widok:',
    '![Widok na Jowisza i Europę z artystyczną interpretacją smug śladów jonowych statku klasy Apex]',
    '```svg\n<svg viewBox="0 0 960 540"><rect width="960" height="540" fill="#050914"/></svg>\n```',
  ].join('\n\n');

  const extracted = extractImageRequestsFromReply(reply);
  assert.equal(extracted.cleanedText, 'Oto zamówiony widok:');
  assert.equal(extracted.inlineSvgs.length, 1);
  assert.equal(extracted.imageRequests.length, 1);
  assert.equal(
    extracted.imageRequests[0].prompt,
    'Widok na Jowisza i Europę z artystyczną interpretacją smug śladów jonowych statku klasy Apex'
  );
});

test('isImageGenerationRequest matches Polish & English drawing prompts without matching bug reports', () => {
  assert.equal(
    isImageGenerationRequest('Wygeneruj widok na Jowisza i Europę ze smugami jonowymi statku klasy Apex'),
    true
  );
  assert.equal(isImageGenerationRequest('Narysuj obrazek statku kosmicznego'), true);
  assert.equal(isImageGenerationRequest('A wyrenderuj człowieka'), true);
  assert.equal(isImageGenerationRequest('Podeślij obrazek kota w kosmosie'), true);
  assert.equal(isImageGenerationRequest('Napraw silnik nie renderuje wszystkiego'), false);
  assert.equal(
    isImageGenerationRequest('Napraw obrazki na czacie. Zamiast obrazka pokazuje się napis ![Widok]'),
    false
  );
});
