#!/usr/bin/env node
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'

export function inspect(paths) {
  const seen = new Map(), issues = []
  for (const path of paths) {
    let prefix = ''
    for (const part of path.split('/')) {
      prefix = prefix ? prefix + '/' + part : part
      const report = (rule, other) => issues.push({path, part, rule, ...(other ? {other} : {})})
      if (/[<>:"\\|?*\x01-\x1f]/u.test(part)) report('invalid-character')
      if (/[ .]$/u.test(part)) report('trailing-dot-or-space')
      if (/^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³]) *(\.|$)/iu.test(part)) report('reserved-device')
      if (part.length > 255) report('long-component')
      const key = prefix.normalize('NFC').toLowerCase()
      const first = seen.get(key)
      if (first && first !== prefix) report('case-or-unicode-conflict', first)
      else seen.set(key, prefix)
    }
  }
  return issues
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  if (args.includes('--help')) console.log('node guard.mjs [--json] [--head]   Check Git index or HEAD for Windows filename problems.')
  else if (args.some(a => !['--head','--json'].includes(a))) {
    console.error('Unknown argument. Use --help.')
    process.exitCode = 2
  } else try {
    const command = args.includes('--head') ? ['ls-tree','-rz','--full-tree','--name-only','HEAD'] : ['ls-files','--cached','--full-name','-z', '--',':/']
    const raw = execFileSync('git', command, {maxBuffer:128*1024*1024,stdio:['ignore','pipe','pipe']})
    const paths = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(raw).split('\0').filter(Boolean)
    const issues = inspect(paths)
    if (args.includes('--json')) console.log(JSON.stringify({files:paths.length,issues},null,2))
    else {
      for (const i of issues) console.log(i.rule, JSON.stringify(i.path), 'component', JSON.stringify(i.part), i.other ? 'conflicts with '+JSON.stringify(i.other) : '')
      console.log(paths.length+' tracked paths checked, '+issues.length+' warnings.')
    }
    process.exitCode = issues.length ? 1 : 0
  } catch (error) {
    console.error('Scan failed. Check Git, repository and UTF-8 filenames.',error.message)
    process.exitCode = 2
  }
}
