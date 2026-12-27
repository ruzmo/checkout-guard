import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inspect } from './guard.mjs';

test('detects reserved device names with extensions and nested components', () => {
  for (const [path, part] of [
    ['docs/COM9.log', 'COM9.log'],
    ['sub/LPT¹.txt', 'LPT¹.txt'],
    ['deep/nUl.tar.gz/readme', 'nUl.tar.gz'],
  ]) {
    assert.deepEqual(inspect([path]), [{ path, part, rule: 'reserved-device' }]);
  }
});

test('allows filenames that only resemble reserved devices', () => {
  assert.deepEqual(inspect(['COM10', 'LPT10', 'console.txt', 'null.txt']), []);
});
