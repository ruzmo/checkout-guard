# Checkout Guard

Catch Windows filename problems before a teammate tries to clone your project. A Linux contributor can commit a file named docs/AUX.md that Windows treats as a device. Run this check on Linux CI to flag it before merging.

[![Checkout Guard flags two Windows device names in a sample Git index, assets/CON.svg and docs/AUX.md.](assets/preview-4k.png)](assets/preview-4k.png)

## Use

Requires Git and Node.js 22 or 24. Copy guard.mjs into a repository and run from its root. No npm install, network requests or file changes.

    node guard.mjs
    node guard.mjs --head --json

Default checks the Git index, including staged paths. Untracked files are skipped. Use --head to check the last commit. Exit codes are 0 for clean, 1 for warnings and 2 for scan errors.

Example warning for a hypothetical tracked file

    reserved-device "docs/AUX.md" component "AUX.md"

Rename the file on a system that can check it out, for example with git mv docs/AUX.md docs/auxiliary.md, then rerun the scan.

## Coverage

Flags common reserved device names, invalid characters, trailing dots or spaces, components over 255 UTF-16 units and case or Unicode collisions including parent directories. Lowercase and NFC comparison is approximate. Review warnings manually. Full checkout length, platform settings, symlink targets and submodule contents are outside scope. Git output must be UTF-8 and fit in 128 MiB.

## Contribute

[Start with the contributor guide](CONTRIBUTING.md) for setup and a safe way to test Windows filenames.

Run node --test. Please report a minimal example filename, OS, Git version and expected result. Avoid sharing private repository paths. For a rule change, add a regression test. The included GitHub workflow runs tests and scans HEAD on Linux. To use it in another repository with just guard.mjs, remove the test step.

## License

MIT. See LICENSE.
