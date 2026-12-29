# Repairing a case collision without losing content

Two tracked paths such as `Src.txt` and `src.txt` can contain different data.
A case-insensitive filesystem may not be able to check both out. Use a clean
working tree on a **case-sensitive filesystem** (for example Linux) to repair
this. Do not delete a file or change `core.ignorecase` to hide the collision.

## Reproduce in a disposable repository

From a trusted Checkout Guard checkout, set `GUARD` to the absolute path of
`guard.mjs`. Then run the following in a POSIX shell on a case-sensitive
filesystem. The repository is synthetic and contains no real data.

```sh
GUARD="$PWD/guard.mjs"
repo=$(mktemp -d)
cd "$repo"
git init -q
printf 'uppercase content\n' > Src.txt
printf 'lowercase content\n' > src.txt
git add Src.txt src.txt
git -c user.name=Fixture -c user.email=fixture@example.invalid commit -qm 'Create collision'
node "$GUARD" --head
# Expected: a case-collision warning and exit code 1.
```

Inspect both versions before changing anything:

```sh
git ls-tree -r --name-only HEAD
git show HEAD:Src.txt
git show HEAD:src.txt
```

The outputs are distinct (`uppercase content` and `lowercase content`). Choose
an unused name that differs by more than letter case. `git mv` preserves the
file contents and stages both sides of the rename:

```sh
git mv Src.txt source-upper.txt
git diff --cached --summary
git show :source-upper.txt
git show :src.txt
node "$GUARD"
# Expected: clean index, exit code 0.
node "$GUARD" --head
# Expected: old committed collision still reported, exit code 1.
```

Review the staged change, then commit and verify the new HEAD:

```sh
git -c user.name=Fixture -c user.email=fixture@example.invalid commit -qm 'Rename uppercase file'
git ls-tree -r --name-only HEAD
git show HEAD:source-upper.txt
git show HEAD:src.txt
node "$GUARD" --head
# Expected: both contents preserved, clean HEAD, exit code 0.
```

In a real repository, use your normal identity and open a pull request. Ask
teammates on case-insensitive systems to update only after the fix lands. If
you cannot check out both paths, ask someone on a case-sensitive filesystem to
make the repair instead of risking the loss of one file.
