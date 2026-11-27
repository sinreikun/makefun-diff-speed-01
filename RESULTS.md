# diff-speed-01-run-20261126

The official practice scorer returned `{"passed":1,"cases_passed":4,"cases_total":4}`.

The differential harness matched makefun-diff 1.0.0 exactly on 74,015 pairs.
These include 10,000 seeded random pairs, 64,009 exhaustive short pairs,
and six targeted context-gap cases. Coverage includes duplicates, empty and
identical texts, disjoint texts, LF and CRLF, missing final newlines, Unicode
code units, and long common prefixes and suffixes.

## Practice benchmark

Windows, Node v22.23.4. Each round ran seven pairs of fresh processes with
alternating driver order, using the same practice input and output directory.
Wall time includes process startup, reading and parsing input, solving all
four cases, and writing answers. The benchmark also compared the drivers'
answer files byte for byte on every pair.

| Version | Entry median | Baseline median | Speedup |
| --- | ---: | ---: | ---: |
| Retained first version | 684.23 ms | 1393.65 ms | 2.04× |
| Search-bounds trial | 773.09 ms | 1584.89 ms | 2.05× |

Entry samples for the retained version in ms were 677.82, 684.23, 727.04,
657.99, 731.02, 738.24, and 663.52. Baseline samples were 1506.16, 1343.92,
1355.87, 1359.54, 1438.74, 1393.65, and 1439.26.

The CPU profile attributed 287 self samples to the Myers search and 35 to
tokenization. The one optimization trial combined the two search bounds and
tested completion on the destination diagonal. The scorer and all 74,015
comparisons passed again. Both drivers slowed in that round, and the
baseline-relative speedup was effectively unchanged, so the first version
was retained.

## Design

The solver scans LF boundaries and interns complete lines to numeric IDs.
It trims the common prefix and suffix before searching. A typed frontier holds
the furthest old-line position on each diagonal. The search rejects out-of-bounds
moves and takes the deletion when valid moves tie. Each trace entry stores the
chosen edit and the length of the matching run after it. Backtracking creates
change runs for hunk assembly, which writes deletions before insertions and
joins the output parts once. Identical texts, empty trimmed sides, and globally
disjoint line sets have direct paths. All state is local to a call.

The frontier uses linear space in the trimmed line count. Trace space can grow
quadratically in edit distance, with rows clipped to geometrically possible
diagonals.

Run `node verify.mjs <kit-directory>` for the differential checks and
`node bench.mjs <kit-directory>` for the full-driver timings.
