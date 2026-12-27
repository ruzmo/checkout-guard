import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const guard = fileURLToPath(new URL('./guard.mjs', import.meta.url));

test('human output escapes control characters and JSON preserves the original path', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'checkout-guard-output-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (args, input) => {
    const result = spawnSync('git', args, { cwd, input, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git(['init', '-q']);
  const sha = git(['hash-object', '-w', '--stdin'], 'fixture');
  const path = 'odd\nname.txt';
  const tree = git(['mktree', '-z'], Buffer.from(`100644 blob ${sha}\t${path}\0`));
  const commit = git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test',
    '-c', 'commit.gpgsign=false', 'commit-tree', tree, '-m', 'fixture']);
  git(['update-ref', 'HEAD', commit]);
  git(['-c', 'core.protectNTFS=false', 'read-tree', tree]);

  const human = spawnSync(process.execPath, [guard], { cwd, encoding: 'utf8' });
  assert.equal(human.status, 1, human.stderr);
  const lines = human.stdout.trim().split(/\r?\n/);
  assert.equal(lines.length, 2);
  assert.match(lines[0], /invalid-character/);
  assert.ok(lines[0].includes(JSON.stringify(path)));
  const json = spawnSync(process.execPath, [guard, '--json'], { cwd, encoding: 'utf8' });
  assert.equal(json.status, 1, json.stderr);
  assert.deepEqual(JSON.parse(json.stdout), { files: 1, issues: [
    { path, part: path, rule: 'invalid-character' },
  ] });
});
