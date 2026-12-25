import test from 'node:test'
import assert from 'node:assert/strict'
import {inspect} from './guard.mjs'
const rules = (...paths) => inspect(paths).map(i => i.rule)
test('ordinary names',()=>assert.deepEqual(rules('src/console.js','src/COM10.txt','auxiliary','docs/a b.md'),[]))
test('reserved devices',()=> {
  for (const name of ['NUL.txt','aux/a','Com1','LPT².log','prn .txt']) assert.deepEqual(rules(name),['reserved-device'])
})
test('nested directory conflicts',()=>assert.equal(inspect(['Src/a','src/b'])[0].other,'Src'))
test('unicode normalization',()=>assert.deepEqual(rules('é','e\u0301'),['case-or-unicode-conflict']))
test('invalid characters',()=> {
  for (const c of ['?',':','\\','\n','*','|','"','<','>']) assert.deepEqual(rules('name'+c),['invalid-character'])
})
test('suffix',()=>assert.deepEqual(rules('x./y '),['trailing-dot-or-space','trailing-dot-or-space']))
test('length',()=>assert.deepEqual(rules('a'.repeat(256)),['long-component']))
