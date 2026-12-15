# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/cariuang15/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/cariuang15/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty **Fastest Nested JSON Flattener to Dotted
CSV** (`u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`,
$2, 3 paid places). Least CPU time wins.

`main.ts` (a one-line shim into `main.mjs`) reads the JSON array of
objects in `/input/<id>.in` and writes `/output/<id>.out`: nested plain
objects flattened with dotted keys, arrays kept as compact JSON, null
and missing fields empty, columns sorted in JavaScript's default
string order, RFC 4180 quoting only where needed, LF line ends.

## How it is fast

- One walk over the parsed rows. A trie of key paths means each
  distinct dotted name is built once, not once per row; a leaf node
  remembers its column index, and column identity is the dotted name
  itself, so a literal `a.b` key and a nested `a.b` share a column.
- Cells are converted and CSV-escaped during that single walk and
  stored as flat `[column, cell, ...]` pairs per row.
- Output: with few columns, fill a dense array and join; with many
  sparse columns, sort each row's touched positions with a typed
  array's native numeric sort and emit runs of commas for the empty
  stretches instead of materialising every empty cell.

Verified byte-for-byte against all five public examples, including the
812 KB practice case (1,008 rows, 912 columns).

## Run

```
node main.ts   # reads /input/<id>.in, writes /output/<id>.out
```
