import test from 'node:test'
import assert from 'node:assert/strict'
import {inspect} from './guard.mjs'

function checkComponent(part, units, overLimit) {
  const path = 'docs/' + part
  assert.equal(part.length, units)
  assert.deepEqual(inspect([path]), overLimit ? [{path, part, rule: 'long-component'}] : [])
}

test('255 ASCII units fit and 256 do not', () => {
  checkComponent('a'.repeat(255), 255, false)
  checkComponent('a'.repeat(256), 256, true)
})

test('supplementary Unicode characters count as two UTF-16 units', () => {
  const emoji = '\u{1f600}'
  checkComponent(emoji.repeat(127) + 'a', 255, false)
  checkComponent(emoji.repeat(128), 256, true)
})
