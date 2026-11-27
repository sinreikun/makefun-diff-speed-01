function tokenize(text, ids) {
  const lines = [];
  for (let start = 0; start < text.length;) {
    const newline = text.indexOf('\n', start);
    const end = newline < 0 ? text.length : newline + 1;
    const line = text.slice(start, end);
    let id = ids.get(line);
    if (id === undefined) {
      id = ids.size;
      ids.set(line, id);
    }
    lines.push(id);
    start = end;
  }
  return lines;
}

function findChanges(a, b, start, n, m) {
  if (n === 0 || m === 0) return [{ x: start, y: start, del: n, ins: m }];

  // An old position is a count of consumed lines. The opposite parity
  // still holds the preceding round while the current round is written.
  const offset = m + 1;
  const frontier = new Int32Array(n + m + 3).fill(-1);
  frontier[offset] = 0;
  const trace = [];
  for (let d = 1; d <= n + m; d++) {
    // A diagonal outside [-m, n] cannot contain any in-bounds point.
    const lo = -d + 2 * Math.max(0, Math.ceil((d - m) / 2));
    const hi = d - 2 * Math.max(0, Math.ceil((d - n) / 2));
    const steps = new Int32Array((hi - lo) / 2 + 1);
    trace.push(steps);
    for (let k = lo, i = 0; k <= hi; k += 2, i++) {
      const index = offset + k;
      const left = frontier[index - 1];
      const right = frontier[index + 1];
      const del = left >= 0 && left < n ? left + 1 : -1;
      const ins = right >= 0 && right - k <= m ? right : -1;
      if (del < 0 && ins < 0) {
        frontier[index] = -1;
        continue;
      }
      const deletion = del >= ins;
      const before = deletion ? del : ins;
      let x = before;
      let y = x - k;
      while (x < n && y < m && a[start + x] === b[start + y]) {
        x++;
        y++;
      }
      frontier[index] = x;
      const length = x - before + 1;
      steps[i] = deletion ? length : -length;
      if (x === n && y === m) return backtrack(trace, start, n, m);
    }
  }
  throw new Error('makefun-diff: the search ended without reaching both ends');
}

function backtrack(trace, start, n, m) {
  const changes = [];
  let x = n;
  let y = m;
  let change;
  for (let d = trace.length; d > 0; d--) {
    const lo = -d + 2 * Math.max(0, Math.ceil((d - m) / 2));
    const step = trace[d - 1][(x - y - lo) / 2];
    const kept = Math.abs(step) - 1;
    if (kept !== 0 || change === undefined) {
      x -= kept;
      y -= kept;
      change = { x: 0, y: 0, del: 0, ins: 0 };
      changes.push(change);
    }
    if (step > 0) {
      x--;
      change.del++;
    } else {
      y--;
      change.ins++;
    }
    change.x = start + x;
    change.y = start + y;
  }
  return changes.reverse();
}

function writeLines(out, op, lines, tokens, from, to) {
  for (let i = from; i < to; i++) {
    const line = lines[tokens[i]];
    out.push(op, line);
    if (line.charCodeAt(line.length - 1) !== 10) out.push('\n%\n');
  }
}

export function run(input) {
  if (input === null || typeof input !== 'object' ||
      typeof input.old !== 'string' || typeof input.new !== 'string') {
    throw new TypeError('makefun-diff: the input is { old, new }, two strings');
  }
  const old = input.old;
  const fresh = input.new;
  if (old === fresh) {
    let count = 0;
    for (let i = old.indexOf('\n'); i >= 0; i = old.indexOf('\n', i + 1)) count++;
    if (old.length !== 0 && old.charCodeAt(old.length - 1) !== 10) count++;
    return `makefun-diff/1 old=${count} new=${count} hunks=0 deleted=0 inserted=0\n`;
  }

  const ids = new Map();
  const a = tokenize(old, ids);
  const oldIdCount = ids.size;
  const b = tokenize(fresh, ids);
  const n = a.length;
  const m = b.length;
  let prefix = 0;
  while (prefix < n && prefix < m && a[prefix] === b[prefix]) prefix++;
  let oldEnd = n;
  let newEnd = m;
  while (oldEnd > prefix && newEnd > prefix && a[oldEnd - 1] === b[newEnd - 1]) {
    oldEnd--;
    newEnd--;
  }

  // Without a common line, every shortest path produces the same change run.
  const changes = b.some(id => id < oldIdCount)
    ? findChanges(a, b, prefix, oldEnd - prefix, newEnd - prefix)
    : [{ x: 0, y: 0, del: n, ins: m }];
  const lines = Array.from(ids.keys());
  const out = [''];
  let deleted = 0;
  let inserted = 0;
  let hunks = 0;
  for (let first = 0; first < changes.length;) {
    let end = first + 1;
    while (end < changes.length &&
      changes[end].x - (changes[end - 1].x + changes[end - 1].del) <= 6) end++;

    const head = changes[first];
    const tail = changes[end - 1];
    const before = Math.min(3, head.x);
    const after = Math.min(3, n - tail.x - tail.del);
    let x = head.x - before;
    const y = head.y - before;
    const stop = tail.x + tail.del + after;
    out.push(`@ ${x + 1} ${stop - x} ${y + 1} ${tail.y + tail.ins + after - y}\n`);
    for (let i = first; i < end; i++) {
      const c = changes[i];
      writeLines(out, '=', lines, a, x, c.x);
      writeLines(out, '-', lines, a, c.x, c.x + c.del);
      writeLines(out, '+', lines, b, c.y, c.y + c.ins);
      x = c.x + c.del;
      deleted += c.del;
      inserted += c.ins;
    }
    writeLines(out, '=', lines, a, x, stop);
    hunks++;
    first = end;
  }
  out[0] = `makefun-diff/1 old=${n} new=${m} hunks=${hunks} deleted=${deleted} inserted=${inserted}\n`;
  return out.join('');
}
