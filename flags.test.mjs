import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const guard = fileURLToPath(new URL('./guard.mjs', import.meta.url))

test('CLI flags work outside a Git repository', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'checkout-guard-'))
  t.after(() => rmSync(cwd, {recursive: true, force: true}))
  const run = flag => spawnSync(process.execPath, [guard, flag], {cwd, encoding: 'utf8'})

  const help = run('--help')
  assert.equal(help.status, 0, help.stderr)
  assert.match(help.stdout, /guard\.mjs.*--head/)

  const unknown = run('--unknown')
  assert.equal(unknown.status, 2)
  assert.match(unknown.stderr, /unknown argument.*--help/i)
})
