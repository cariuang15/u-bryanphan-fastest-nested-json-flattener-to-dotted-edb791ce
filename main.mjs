import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const file = readdirSync('/input')[0];
const data = JSON.parse(readFileSync('/input/' + file, 'utf8'));

const QUOTE = /[",\n\r]/;
const esc = (s) => (QUOTE.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s);

// One walk over the parsed rows. A trie of key paths avoids rebuilding
// dotted names for every row: each distinct path is one node, created
// once, and a leaf node remembers its column index. Column identity is
// the dotted name itself, so a literal "a.b" key and a nested a.b land
// on the same column through colMap. Cells are converted and CSV-escaped
// during the walk and stored as flat [column, cell, column, cell, ...]
// pairs per row.
const root = { c: Object.create(null), i: -1, name: '' };
const colMap = Object.create(null);
const cols = [];
const rows = [];

function walk(obj, node, out) {
  for (const k in obj) {
    let ch = node.c[k];
    if (ch === undefined) {
      ch = { c: Object.create(null), i: -1, name: node.name ? node.name + '.' + k : k };
      node.c[k] = ch;
    }
    const v = obj[k];
    // Primitives skip the Array.isArray test entirely: only objects
    // need it, to tell a nested object (recurse) from an array (cell).
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, ch, out);
    } else if (v !== null && typeof v === 'object') {
      register(ch);
      out.push(ch.i, esc(JSON.stringify(v)));
    } else {
      register(ch);
      out.push(ch.i, typeof v === 'string' ? esc(v) : v === null ? '' : String(v));
    }
  }
}

function register(ch) {
  if (ch.i < 0) {
    let i = colMap[ch.name];
    if (i === undefined) {
      i = cols.length;
      colMap[ch.name] = i;
      cols.push(ch.name);
    }
    ch.i = i;
  }
}

for (const row of data) {
  const out = [];
  walk(row, root, out);
  rows.push(out);
}

const n = cols.length;
let s;
if (n === 0) {
  // No columns: empty header line, one empty line per row.
  s = '\n'.repeat(rows.length + 1);
} else {
  // Header in JavaScript's default string order; pos maps a column
  // index to its place in that order.
  const sorted = cols.slice().sort();
  const pos = new Int32Array(n);
  const head = new Array(n);
  for (let p = 0; p < n; p++) {
    pos[colMap[sorted[p]]] = p;
    head[p] = esc(sorted[p]);
  }
  s = head.join(',') + '\n';

  if (n <= 64) {
    // Few columns: filling a dense array and joining beats sorting.
    const arr = new Array(n);
    for (const out of rows) {
      arr.fill('');
      for (let j = 0; j < out.length; j += 2) arr[pos[out[j]]] = out[j + 1];
      s += arr.join(',') + '\n';
    }
  } else {
    // Many sparse columns: sort each row's touched positions with a
    // typed array (native numeric sort) and emit runs of commas for
    // the empty stretches instead of materialising every empty cell.
    const arr = new Array(n);
    for (const out of rows) {
      const m = out.length / 2;
      const ps = new Int32Array(m);
      for (let j = 0, k = 0; j < out.length; j += 2, k++) {
        const p = pos[out[j]];
        ps[k] = p;
        arr[p] = out[j + 1];
      }
      ps.sort();
      let last = 0;
      let line = '';
      for (let k = 0; k < m; k++) {
        const p = ps[k];
        line += ','.repeat(p - last) + arr[p];
        last = p;
      }
      s += line + ','.repeat(n - 1 - last) + '\n';
    }
  }
}

writeFileSync('/output/' + file.replace(/\.in$/, '.out'), s);
