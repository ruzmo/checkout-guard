import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const guard = fileURLToPath(new URL('./guard.mjs', import.meta.url));

test('default scan checks the index while --head checks the committed tree', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'checkout-guard-index-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (args, input) => {
    const result = spawnSync('git', args, { cwd, input, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git(['init', '-q']);
  writeFileSync(join(cwd, 'safe.txt'), 'fixture');
  git(['add', 'safe.txt']);
  git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test',
    '-c', 'commit.gpgsign=false', 'commit', '-qm', 'fixture']);
  const sha = git(['rev-parse', 'HEAD:safe.txt']);
  git(['-c', 'core.ignoreCase=false', 'update-index', '-z', '--index-info'],
    Buffer.from(`100644 ${sha}\tSrc/a\0${'100644 ' + sha}\tsrc/b\0`));

  const index = spawnSync(process.execPath, [guard, '--json'], { cwd, encoding: 'utf8' });
  assert.equal(index.status, 1, index.stderr);
  assert.deepEqual(JSON.parse(index.stdout), { files: 3, issues: [
    { path: 'src/b', part: 'src', rule: 'case-or-unicode-conflict', other: 'Src' },
  ] });
  const head = spawnSync(process.execPath, [guard, '--head', '--json'], { cwd, encoding: 'utf8' });
  assert.equal(head.status, 0, head.stderr);
  assert.deepEqual(JSON.parse(head.stdout), { files: 1, issues: [] });
});
