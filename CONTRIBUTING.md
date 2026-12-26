# Your first Checkout Guard change

Git and Node.js 22 or 24 are enough. No package installation is needed.

1. Pick an open issue labeled **good first issue**. Check the comments and leave a short note describing your approach so others can avoid duplicate work.
2. Fork the project, clone your fork and open a terminal in its root.
3. Run the baseline checks below. Create a branch with `git switch -c my-fix`.
4. Make one focused change. Run the checks again and open a pull request against the upstream default branch. Include the example you tried and the result.

```sh
node --test
node guard.mjs --head
```

## Testing a filename safely

Pass strings to the exported function. You never need to create invalid files on disk. Try this from the project root in PowerShell or Bash.

```sh
node --input-type=module -e "import {inspect} from './guard.mjs'; console.log(inspect(['docs/AUX.md']))"
```

Expect a reserved-device warning. For a rule change, include a failing example and a similar valid name that should pass. Use a new descriptive *.test.mjs file for independent test suites. Keep the scanner dependency-free and read-only.

For CLI tests use a fresh temporary Git repository, clean it up after the test and never change the developer's Git configuration or index. Use synthetic paths in bug reports and include your OS, Git and Node versions.
