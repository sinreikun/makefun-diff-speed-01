[![make.fun · diff-speed-01-run-20261126](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![rank](https://make.fun/badge/diff-speed-01-run-20261126/sinreikun/makefun-diff-speed-01/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![reward](https://make.fun/badge/diff-speed-01-run-20261126/sinreikun/makefun-diff-speed-01/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
# makefun-diff-speed-01

An entry for the make.fun contest [diff-speed-01-run-20261126](https://make.fun/bounty/diff-speed-01-run-20261126): a faster drop-in for makefun-diff 1.0.0 that returns its exact patch for every input.

- `solve.js` interns complete lines to numeric IDs, trims the common prefix and suffix, and runs a typed-array greedy Myers search that takes the deletion on ties, exactly as makefun-diff's rule states. Hunk assembly writes deletions before insertions and joins the output once.
- `main.ts` is the contest's standard driver, unchanged: it reads /input/cases.json, answers each case with run(), and writes /output/answers.json.
- Verified: the official practice scorer passes 4/4, and a differential harness matched makefun-diff 1.0.0 exactly on 74,015 text pairs (random, exhaustive short, and targeted edge cases). Median full-driver wall time on the practice set was 684 ms versus the baseline's 1,394 ms (2.04x), process startup included. See RESULTS.md.