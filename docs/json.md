# JSON output for automation

Run `node guard.mjs --json` to scan the staged Git index, or `node guard.mjs --head --json` to scan the committed tree. Successful scans write one JSON object to stdout, including when the scan finds warnings.

## Clean scan (exit 0)

```json
{
  "files": 2,
  "issues": []
}
```

## Collision (exit 1)

For tracked paths `Src/a` and `src/b`, the second path collides with the first directory prefix on case-insensitive filesystems:

```json
{
  "files": 2,
  "issues": [
    {
      "path": "src/b",
      "part": "src",
      "rule": "case-or-unicode-conflict",
      "other": "Src"
    }
  ]
}
```

- `files`: number of tracked paths scanned.
- `issues`: array of warnings (there may be multiple warnings for one path).
- `path`: entire tracked path; `part`: the individual component triggering the rule.
- `rule`: machine-readable rule name.
- `other`: optional conflicting prefix, present for case or Unicode collisions; it is omitted for other rules.

## Handling scan failures

Exit code 2 means the scan failed (for example, Git is missing or the current directory is not a Git repository). Diagnostics are written to stderr, and there is no guaranteed JSON on stdout. Check the status before parsing.

```js
import { spawnSync } from 'node:child_process';

const scan = spawnSync(process.execPath, ['guard.mjs', '--head', '--json'], {
  encoding: 'utf8',
});

if (scan.error || (scan.status !== 0 && scan.status !== 1)) {
  console.error(scan.error?.message || scan.stderr || 'Scan failed');
  process.exitCode = 2;
} else {
  const report = JSON.parse(scan.stdout);
  console.log(report.files, 'paths checked');
  for (const issue of report.issues) console.log(issue.rule, issue.path);
  process.exitCode = scan.status;
}
```

Exit 1 still contains a valid JSON report; it is not a scan failure. Propagate the exit status if your CI should fail on warnings.
