import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARIA_CHAT_REPO_INFO,
  ARIA_SLASH_COMMANDS,
  buildContextualQuickPrompts,
  filterSlashCommands,
  parseMarkdownBlocks,
  tokenizeInlineMarkdown,
} from './ariaInteractiveChat';

test('ARIA_CHAT_REPO_INFO references assistant-ui/assistant-ui repository', () => {
  assert.equal(ARIA_CHAT_REPO_INFO.repo, 'assistant-ui/assistant-ui');
  assert.equal(ARIA_CHAT_REPO_INFO.url, 'https://github.com/assistant-ui/assistant-ui');
});

test('filterSlashCommands returns all commands on "/" and narrows on prefix', () => {
  assert.equal(filterSlashCommands('hello').length, 0);
  assert.equal(filterSlashCommands('/').length, ARIA_SLASH_COMMANDS.length);
  const filtered = filterSlashCommands('/akt');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].command, '/aktywuj');
  const mcpFiltered = filterSlashCommands('/mcp');
  assert.equal(mcpFiltered[0].command, '/mcp');
});

test('buildContextualQuickPrompts skips the just-displayed chart kind and rotates across turns', () => {
  const first = buildContextualQuickPrompts({
    agentCount: 2,
    subagentEnabled: true,
    lastChartKind: 'system_resources',
    turnCount: 1,
  });
  assert.equal(first.length, 4);
  assert.equal(first.some((q) => q.id === 'qp-ctx-res'), false);

  const second = buildContextualQuickPrompts({
    agentCount: 2,
    subagentEnabled: true,
    lastChartKind: 'ai_agents',
    turnCount: 2,
  });
  assert.equal(second.length, 4);
  assert.equal(second.some((q) => q.id === 'qp-ctx-agents'), false);
  assert.notDeepEqual(
    first.map((q) => q.id),
    second.map((q) => q.id)
  );
});

test('parseMarkdownBlocks parses headings, lists, quotes, paragraphs, and fenced code safely', () => {
  const sample = [
    '## Raport Floty',
    'Status: **Aktywny** na węźle `OMEGA-1`.',
    '- Statek OMEGA-1 online',
    '- Misja aktywna',
    '> Uwaga operacyjna',
    '```ts',
    'const ships = 9;',
    '```',
  ].join('\n');

  const blocks = parseMarkdownBlocks(sample);
  assert.equal(blocks.length, 5);
  assert.deepEqual(blocks[0], { type: 'heading', level: 2, text: 'Raport Floty' });
  assert.equal(blocks[1].type, 'paragraph');
  assert.deepEqual(blocks[2], {
    type: 'list',
    items: ['Statek OMEGA-1 online', 'Misja aktywna'],
  });
  assert.deepEqual(blocks[3], { type: 'quote', text: 'Uwaga operacyjna' });
  assert.deepEqual(blocks[4], {
    type: 'code',
    language: 'ts',
    code: 'const ships = 9;',
  });

  const inline = tokenizeInlineMarkdown('Status: **Aktywny** na `OMEGA-1`.');
  assert.deepEqual(inline, [
    { type: 'text', value: 'Status: ' },
    { type: 'bold', value: 'Aktywny' },
    { type: 'text', value: ' na ' },
    { type: 'code', value: 'OMEGA-1' },
    { type: 'text', value: '.' },
  ]);
});
