import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assessGhCommand,
  createRepoBranch,
  createRepoWithFolderScaffold,
  destructiveReason,
  GITHUB_OWNER,
  isAllowedApiPath,
  isOwnerRepo,
  listOwnerRepos,
  readRepoFile,
  resolveTargetRepo,
  setAuthenticatedGitHubLogin,
  upsertRepoFile,
} from './githubAdmin';

test('githubAdmin path allowlist permits all Rush47 repos and blocks path traversal / foreign writes', () => {
  assert.equal(isAllowedApiPath('GET', '/user'), true);
  assert.equal(isAllowedApiPath('GET', '/user/repos?per_page=50'), true);
  assert.equal(isAllowedApiPath('POST', '/user/repos'), true);
  assert.equal(isAllowedApiPath('PUT', `/repos/${GITHUB_OWNER}/SVL_Core/contents/README.md`), true);
  assert.equal(isAllowedApiPath('POST', `/repos/${GITHUB_OWNER}/JYN_OMEGA_OS/issues`), true);
  assert.equal(isAllowedApiPath('GET', '/repos/octocat/Hello-World'), true);

  // Foreign writes and path traversal must be blocked
  assert.equal(isAllowedApiPath('POST', '/repos/octocat/Hello-World/issues'), false);
  assert.equal(isAllowedApiPath('DELETE', '/repos/octocat/Hello-World'), false);
  assert.equal(isAllowedApiPath('GET', `/repos/${GITHUB_OWNER}/SVL_Core/contents/../../etc/passwd`), false);
  assert.equal(isAllowedApiPath('GET', '//evil.example/steal'), false);
});

test('resolveTargetRepo and isOwnerRepo validate repo identifiers safely', () => {
  assert.equal(resolveTargetRepo('JYN_OMEGA_OS'), `${GITHUB_OWNER}/JYN_OMEGA_OS`);
  assert.equal(resolveTargetRepo(`${GITHUB_OWNER}/SVL_Core`), `${GITHUB_OWNER}/SVL_Core`);
  assert.equal(isOwnerRepo(`${GITHUB_OWNER}/MyRepo`), true);
  assert.equal(isOwnerRepo('OtherUser/MyRepo'), false);
  assert.throws(() => resolveTargetRepo('../bad'));
  assert.throws(() => resolveTargetRepo('a/b/c'));
});

test('destructiveReason flags repo deletion, force push, PR merge, and Actions secrets', () => {
  assert.ok(destructiveReason('DELETE', `/repos/${GITHUB_OWNER}/SVL_Core`));
  assert.ok(destructiveReason('PUT', `/repos/${GITHUB_OWNER}/SVL_Core/pulls/12/merge`));
  assert.ok(destructiveReason('PATCH', `/repos/${GITHUB_OWNER}/SVL_Core/git/refs/heads/main`, { force: true }));
  assert.ok(destructiveReason('PUT', `/repos/${GITHUB_OWNER}/SVL_Core/actions/secrets/API_KEY`));
  assert.equal(destructiveReason('GET', `/repos/${GITHUB_OWNER}/SVL_Core/pulls`), null);
  assert.equal(destructiveReason('POST', `/repos/${GITHUB_OWNER}/SVL_Core/issues`), null);
});

test('assessGhCommand allows Rush47 repos and blocks foreign repos', () => {
  assert.equal(assessGhCommand(['repo', 'list']).allowed, true);
  assert.equal(assessGhCommand(['pr', 'list', '-R', `${GITHUB_OWNER}/JYN_OMEGA_OS`]).allowed, true);
  assert.equal(assessGhCommand(['pr', 'list', '-R', 'foreign/repo']).allowed, false);
  assert.ok(assessGhCommand(['repo', 'delete', `${GITHUB_OWNER}/SVL_Core`]).destructive);
});

test('listOwnerRepos, readRepoFile, upsertRepoFile, and createRepoBranch work with mocked fetch and block secrets', async () => {
  const prevToken = process.env.GITHUB_TOKEN;
  process.env.GITHUB_TOKEN = 'ghp_testtoken1234567890abcdef1234567890';
  try {
    const calls: Array<{ url: string; method: string }> = [];
    const mockFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      const method = String(init?.method || 'GET').toUpperCase();
      calls.push({ url, method });

      if (url.includes('/user/repos')) {
        return new Response(
          JSON.stringify([
            { full_name: `${GITHUB_OWNER}/SVL_Core`, name: 'SVL_Core', private: true, default_branch: 'main' },
            { full_name: `${GITHUB_OWNER}/JYN_OMEGA_OS`, name: 'JYN_OMEGA_OS', private: false, default_branch: 'main' },
          ]),
          { status: 200, headers: { 'x-oauth-scopes': 'repo, workflow', 'x-ratelimit-remaining': '4999' } },
        );
      }
      if (url.includes('/contents/docs/note.md') && method === 'GET') {
        return new Response(
          JSON.stringify({
            path: 'docs/note.md',
            sha: 'abc123sha',
            size: 11,
            encoding: 'base64',
            content: Buffer.from('hello world', 'utf8').toString('base64'),
          }),
          { status: 200 },
        );
      }
      if (url.includes('/contents/docs/note.md') && method === 'PUT') {
        return new Response(
          JSON.stringify({ commit: { sha: 'deadbeef1234' }, content: { html_url: 'https://github.com/Rush47/SVL_Core/blob/main/docs/note.md' } }),
          { status: 200 },
        );
      }
      if (url.includes('/git/ref/heads/main')) {
        return new Response(JSON.stringify({ object: { sha: '111122223333' } }), { status: 200 });
      }
      if (url.includes('/git/refs') && method === 'POST') {
        return new Response(JSON.stringify({ ref: 'refs/heads/feature-ai' }), { status: 201 });
      }
      return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
    };

    const reposRes = await listOwnerRepos({}, mockFetch);
    assert.equal(reposRes.ok, true);
    assert.equal(reposRes.repos.length, 2);

    const readRes = await readRepoFile('SVL_Core', 'docs/note.md', 'main', mockFetch);
    assert.equal(readRes.ok, true);
    assert.equal(readRes.content, 'hello world');

    // Secret guard must block committing tokens/secrets
    const blockedRes = await upsertRepoFile(
      { repo: 'SVL_Core', filePath: 'docs/note.md', content: 'GITHUB_TOKEN=ghp_123456789012345678901234567890123456', message: 'bad' },
      mockFetch,
    );
    assert.equal(blockedRes.ok, false);

    const writeRes = await upsertRepoFile(
      { repo: 'SVL_Core', filePath: 'docs/note.md', content: 'updated safe note', message: 'chore: update note', branch: 'main' },
      mockFetch,
    );
    assert.equal(writeRes.ok, true);
    assert.equal(writeRes.commitSha, 'deadbeef1234');

    const branchRes = await createRepoBranch({ repo: 'SVL_Core', newBranch: 'feature-ai', fromBranch: 'main' }, mockFetch);
    assert.equal(branchRes.ok, true);
    assert.equal(branchRes.sha, '111122223333');
    assert.ok(calls.length >= 5);
  } finally {
    if (prevToken === undefined) delete process.env.GITHUB_TOKEN;
    else process.env.GITHUB_TOKEN = prevToken;
  }
});

test('createRepoWithFolderScaffold authenticates token owner dynamically, creates repo, and scaffolds test/ folder', async () => {
  const prevToken = process.env.GITHUB_TOKEN;
  process.env.GITHUB_TOKEN = 'ghp_testtoken1234567890abcdef1234567890';
  try {
    const mockFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      const method = String(init?.method || 'GET').toUpperCase();
      if (url.endsWith('/user') && method === 'GET') {
        return new Response(JSON.stringify({ login: 'mmitek515-netizen' }), {
          status: 200,
          headers: { 'x-oauth-scopes': 'repo, user', 'x-ratelimit-remaining': '4990' },
        });
      }
      if (url.endsWith('/user/repos') && method === 'POST') {
        return new Response(
          JSON.stringify({
            full_name: 'mmitek515-netizen/DemoRepo',
            html_url: 'https://github.com/mmitek515-netizen/DemoRepo',
            default_branch: 'main',
            owner: { login: 'mmitek515-netizen' },
          }),
          { status: 201 },
        );
      }
      if (url.includes('/repos/mmitek515-netizen/DemoRepo/contents/test/README.md') && method === 'GET') {
        return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
      }
      if (url.includes('/repos/mmitek515-netizen/DemoRepo/contents/test/README.md') && method === 'PUT') {
        return new Response(
          JSON.stringify({
            commit: { sha: 'feedface1234' },
            content: { html_url: 'https://github.com/mmitek515-netizen/DemoRepo/blob/main/test/README.md' },
          }),
          { status: 201 },
        );
      }
      return new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 });
    };

    const out = await createRepoWithFolderScaffold(
      { repoName: 'DemoRepo', folderName: 'test', isPrivate: false },
      mockFetch,
    );
    assert.equal(out.ok, true);
    assert.equal(out.ownerLogin, 'mmitek515-netizen');
    assert.equal(out.repoFullName, 'mmitek515-netizen/DemoRepo');
    assert.equal(out.repoUrl, 'https://github.com/mmitek515-netizen/DemoRepo');
    assert.equal(out.folderUrl, 'https://github.com/mmitek515-netizen/DemoRepo/tree/main/test');
    assert.equal(out.commitSha, 'feedface1234');
    assert.equal(isOwnerRepo('mmitek515-netizen/DemoRepo'), true);
    assert.equal(isOwnerRepo('octocat/Hello-World'), false);
  } finally {
    setAuthenticatedGitHubLogin(null);
    if (prevToken === undefined) delete process.env.GITHUB_TOKEN;
    else process.env.GITHUB_TOKEN = prevToken;
  }
});
