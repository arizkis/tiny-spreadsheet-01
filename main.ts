import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input', O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const ER = (c) => ({ e: c });
const isE = (v) => v !== null && typeof v === 'object' && typeof v.e === 'string';
const fin = (x) => (Number.isFinite(x) ? x : ER('#NUM!'));
const NT = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toNum = (v) => {
  if (typeof v === 'number') return v;
  if (v === null) return 0;
  if (isE(v)) return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  const m = NT.exec(v);
  return m === null ? ER('#VALUE!') : m[2] ? Number(m[1]) / 100 : Number(m[1]);
};
const numT = (n) => (n === 0 ? '0' : String(Number(n.toPrecision(15))));
const toText = (v) => {
  if (typeof v === 'string') return v;
  if (v === null) return '';
  if (isE(v)) return v;
  return typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : numT(v);
};
const toBool = (v) => {
  if (typeof v === 'boolean') return v;
  if (isE(v)) return v;
  if (v === null) return false;
  if (typeof v === 'number') return v !== 0;
  const u = v.toUpperCase();
  return u === 'TRUE' ? true : u === 'FALSE' ? false : ER('#VALUE!');
};
const rank = (v) => (typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2);
const cmp = (a, b) => {
  if (a === null || b === null) {
    if (a === null && b === null) return 0;
    if (a === null) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
    else b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
  }
  const x = rank(a), y = rank(b);
  if (x !== y) return x < y ? -1 : 1;
  if (x === 1) {
    const p = a.toLowerCase(), q = b.toLowerCase();
    return p < q ? -1 : p > q ? 1 : 0;
  }
  const p = Number(a), q = Number(b);
  return p < q ? -1 : p > q ? 1 : 0;
};
const dfc = (y, m, d) => {
  y -= m <= 2 ? 1 : 0;
  const e = Math.floor(y / 400), o = y - e * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  return e * 146097 + o * 365 + Math.floor(o / 4) - Math.floor(o / 100) + doy - 719468;
};
const cfd = (z) => {
  z += 719468;
  const e = Math.floor(z / 146097), doe = z - e * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  return [yoe + e * 400 + (m <= 2 ? 1 : 0), m, d];
};
const EP = dfc(1899, 12, 30);
const TK = [
  [/^\d+(?:\.\d+)?/, 'n'],
  [/^"(?:[^"]|"")*"/, 's'],
  [/^\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?(?![A-Za-z0-9_.(])/, 'r'],
  [/^[A-Za-z_][A-Za-z0-9_.]*/, 'w'],
  [/^(?:<>|<=|>=|[-+*/^&=<>%(),])/, 'o'],
];
const lex = (src) => {
  const out = [];
  let i = 0;
  while (i < src.length) {
    if (/\s/.test(src[i])) { i++; continue; }
    let ok = false;
    for (const [re, k] of TK) {
      const m = re.exec(src.slice(i));
      if (m) { out.push([k, m[0]]); i += m[0].length; ok = true; break; }
    }
    if (!ok) throw new Error('tok');
  }
  return out;
};
const parse = (src) => {
  const ts = lex(src);
  let i = 0;
  const isO = (v) => ts[i] !== undefined && ts[i][0] === 'o' && ts[i][1] === v;
  const eat = (v) => { if (!isO(v)) throw new Error('exp'); i++; };
  const bin = (nx, ops) => () => {
    let a = nx();
    while (ts[i] !== undefined && ts[i][0] === 'o' && ops.includes(ts[i][1])) {
      const op = ts[i++][1];
      a = ['b', op, a, nx()];
    }
    return a;
  };
  const prim = () => {
    const t = ts[i++];
    if (t === undefined) throw new Error('end');
    if (t[0] === 'n') return Number(t[1]);
    if (t[0] === 's') return t[1].slice(1, -1).replaceAll('""', '"');
    if (t[0] === 'r') {
      const p = t[1].replaceAll('$', '').split(':');
      const cv = (s) => [s.charCodeAt(0) - 64, Number(s.slice(1))];
      if (p.length === 1) { const [c, r] = cv(p[0]); return ['r', c, r]; }
      const [a, b] = cv(p[0]), [c, d] = cv(p[1]);
      return ['g', Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)];
    }
    if (t[0] === 'w') {
      const w = t[1].toUpperCase();
      if (isO('(')) {
        i++;
        const a = [];
        if (!isO(')')) {
          a.push(comp());
          while (isO(',')) { i++; a.push(comp()); }
        }
        eat(')');
        return ['f', w, a];
      }
      if (w === 'TRUE') return true;
      if (w === 'FALSE') return false;
      return ['N'];
    }
    if (t[1] === '(') { const e = comp(); eat(')'); return e; }
    throw new Error('unexp');
  };
  const un = () => {
    if (isO('-') || isO('+')) { const op = ts[i++][1]; return ['u', op, un()]; }
    return prim();
  };
  const pc = () => { let a = un(); while (isO('%')) { i++; a = ['p', a]; } return a; };
  const pw = bin(pc, ['^']);
  const pr = bin(pw, ['*', '/']);
  const sm = bin(pr, ['+', '-']);
  const cc = bin(sm, ['&']);
  const comp = bin(cc, ['=', '<>', '<', '>', '<=', '>=']);
  const t = comp();
  if (i < ts.length) throw new Error('trail');
  return t;
};
const names = (n, s, g) => {
  if (n === null || typeof n !== 'object') return;
  if (n[0] === 'r') s.push(n);
  else if (n[0] === 'g') g.push(n);
  else if (n[0] === 'b') { names(n[2], s, g); names(n[3], s, g); }
  else if (n[0] === 'u') names(n[2], s, g);
  else if (n[0] === 'p') names(n[1], s, g);
  else if (n[0] === 'f') for (const a of n[2]) names(a, s, g);
};
const constOf = (x) => (x[0] === "'" ? x.slice(1) : x === 'TRUE' ? true : x === 'FALSE' ? false : /^-?\d+(\.\d+)?$/.test(x) ? Number(x) : x);
const fmt = (v) => (isE(v) ? v.e : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'string' ? JSON.stringify(v) : v === null ? '0' : String(v === 0 ? 0 : v));
const sheet = (cells) => {
  const at = new Map();
  for (const c of cells) {
    const f = c.x[0] === '=';
    at.set(c.r * 32 + c.c, { ...c, f, a: f ? parse(c.x.slice(1)) : null, v: f ? undefined : constOf(c.x) });
  }
  const forms = [...at.values()].filter((x) => x.f);
  const deps = new Map();
  for (const f of forms) {
    const s = [], g = [];
    names(f.a, s, g);
    const d = new Set();
    for (const n of s) { const t = at.get(n[2] * 32 + n[1]); if (t !== undefined && t.f) d.add(t); }
    for (const q of g) for (const t of forms) if (t.c >= q[1] && t.c <= q[3] && t.r >= q[2] && t.r <= q[4]) d.add(t);
    deps.set(f, [...d]);
  }
  const circ = new Set();
  for (const f of forms) {
    const seen = new Set(), st = [...deps.get(f)];
    while (st.length) {
      const w = st.pop();
      if (w === f) { circ.add(f); break; }
      if (seen.has(w)) continue;
      seen.add(w);
      for (const x of deps.get(w)) st.push(x);
    }
  }
  const res = (v) => (v === null ? 0 : v === undefined ? ER('#VALUE!') : v);
  const val = (c, r) => {
    const x = at.get(r * 32 + c);
    if (x === undefined) return null;
    if (!x.f) return x.v;
    if (circ.has(x)) return ER('#CIRC!');
    if (x.v === undefined) x.v = res(ev(x.a));
    return x.v;
  };
  const rect = (n) => (n !== null && typeof n === 'object' ? (n[0] === 'g' ? n : n[0] === 'r' ? ['g', n[1], n[2], n[1], n[2]] : null) : null);
  const cellsOf = (q) => {
    const o = [];
    for (let r = q[2]; r <= q[4]; r++) for (let c = q[1]; c <= q[3]; c++) o.push(val(c, r));
    return o;
  };
  const nums = (args) => {
    const o = [];
    for (const a of args) {
      const q = rect(a);
      if (q !== null) {
        for (const v of cellsOf(q)) { if (isE(v)) return v; if (typeof v === 'number') o.push(v); }
      } else {
        const v = toNum(ev(a));
        if (isE(v)) return v;
        o.push(v);
      }
    }
    return o;
  };
  const cnt = (a, lo, hi) => a.length >= lo && a.length <= hi;
  const whole = (v) => (isE(v) ? v : Math.trunc(v));
  const lk = (v, list, t) => {
    let f = -1;
    for (let k = 0; k < list.length; k++) {
      const x = list[k];
      if (x === null || isE(x) || rank(x) !== rank(v)) continue;
      const o = cmp(x, v);
      if (t === 0) { if (o === 0) return k; }
      else if (t === 1 ? o <= 0 : o >= 0) f = k;
      else break;
    }
    return f;
  };
  const side = (a, l) => {
    if (!cnt(a, 1, 2)) return ER('#VALUE!');
    const t = toText(ev(a[0]));
    if (isE(t)) return t;
    const n = a.length === 2 ? whole(toNum(ev(a[1]))) : 1;
    if (isE(n)) return n;
    if (n < 0) return ER('#VALUE!');
    return l ? t.slice(0, n) : n === 0 ? '' : t.slice(-n);
  };
  const part = (a, k) => {
    if (!cnt(a, 1, 1)) return ER('#VALUE!');
    let n = toNum(ev(a[0]));
    if (isE(n)) return n;
    n = Math.floor(n);
    if (n < 61 || n > 2958465) return ER('#NUM!');
    return cfd(n + EP)[k];
  };
  const F = {
    SUM(a) { const x = nums(a); if (isE(x)) return x; let s = 0; for (const v of x) s += v; return fin(s); },
    AVERAGE(a) { const x = nums(a); if (isE(x)) return x; if (x.length === 0) return ER('#DIV/0!'); let s = 0; for (const v of x) s += v; return fin(s / x.length); },
    MIN(a) { const x = nums(a); if (isE(x)) return x; let m = x.length === 0 ? 0 : x[0]; for (const v of x) if (v < m) m = v; return m; },
    MAX(a) { const x = nums(a); if (isE(x)) return x; let m = x.length === 0 ? 0 : x[0]; for (const v of x) if (v > m) m = v; return m; },
    COUNT(a) {
      let n = 0;
      for (const x of a) {
        const q = rect(x);
        if (q !== null) { for (const v of cellsOf(q)) if (typeof v === 'number') n++; continue; }
        const v = ev(x);
        if (typeof v === 'number') n++;
        else if (typeof v === 'boolean' || (typeof v === 'string' && !isE(toNum(v)))) n++;
      }
      return n;
    },
    IF(a) {
      if (!cnt(a, 2, 3)) return ER('#VALUE!');
      const c = toBool(ev(a[0]));
      if (isE(c)) return c;
      return c ? ev(a[1]) : a.length === 3 ? ev(a[2]) : false;
    },
    VLOOKUP(a) {
      if (!cnt(a, 3, 4)) return ER('#VALUE!');
      const v = ev(a[0]);
      if (isE(v)) return v;
      if (v === null) return ER('#N/A');
      const q = rect(a[1]);
      if (q === null) return ER('#VALUE!');
      const col = whole(toNum(ev(a[2])));
      if (isE(col)) return col;
      const ap = a.length === 4 ? toBool(ev(a[3])) : true;
      if (isE(ap)) return ap;
      if (col < 1) return ER('#VALUE!');
      if (col > q[3] - q[1] + 1) return ER('#REF!');
      const k = lk(v, cellsOf(['g', q[1], q[2], q[1], q[4]]), ap ? 1 : 0);
      if (k < 0) return ER('#N/A');
      return val(q[1] + col - 1, q[2] + k);
    },
    INDEX(a) {
      if (!cnt(a, 2, 3)) return ER('#VALUE!');
      const q = rect(a[0]);
      if (q === null) return ER('#VALUE!');
      let row = whole(toNum(ev(a[1])));
      if (isE(row)) return row;
      let col = 1;
      if (a.length === 3) {
        col = whole(toNum(ev(a[2])));
        if (isE(col)) return col;
      } else if (q[2] === q[4] && q[3] > q[1]) { col = row; row = 1; }
      if (row < 1 || col < 1) return ER('#VALUE!');
      if (row > q[4] - q[2] + 1 || col > q[3] - q[1] + 1) return ER('#REF!');
      return val(q[1] + col - 1, q[2] + row - 1);
    },
    MATCH(a) {
      if (!cnt(a, 2, 3)) return ER('#VALUE!');
      const v = ev(a[0]);
      if (isE(v)) return v;
      if (v === null) return ER('#N/A');
      const q = rect(a[1]);
      if (q === null) return ER('#VALUE!');
      let t = 1;
      if (a.length === 3) {
        t = whole(toNum(ev(a[2])));
        if (isE(t)) return t;
        t = Math.sign(t);
      }
      if (q[2] !== q[4] && q[1] !== q[3]) return ER('#N/A');
      const k = lk(v, cellsOf(q), t);
      return k < 0 ? ER('#N/A') : k + 1;
    },
    CONCAT(a) {
      let s = '';
      for (const x of a) {
        const q = rect(x);
        for (const v of q !== null ? cellsOf(q) : [ev(x)]) {
          const t = toText(v);
          if (isE(t)) return t;
          s += t;
        }
      }
      return s;
    },
    LEFT(a) { return side(a, true); },
    RIGHT(a) { return side(a, false); },
    LEN(a) {
      if (!cnt(a, 1, 1)) return ER('#VALUE!');
      const t = toText(ev(a[0]));
      return isE(t) ? t : t.length;
    },
    DATE(a) {
      if (!cnt(a, 3, 3)) return ER('#VALUE!');
      const p = [];
      for (const x of a) {
        const v = whole(toNum(ev(x)));
        if (isE(v)) return v;
        p.push(v);
      }
      const [y, m, d] = p;
      if (y < 1900 || y > 9999) return ER('#NUM!');
      const mo = y * 12 + (m - 1), yy = Math.floor(mo / 12);
      const s = dfc(yy, mo - yy * 12 + 1, 1) + (d - 1) - EP;
      return s < 61 || s > 2958465 ? ER('#NUM!') : s;
    },
    YEAR(a) { return part(a, 0); },
    MONTH(a) { return part(a, 1); },
    DAY(a) { return part(a, 2); },
  };
  const bi = (op, A, B) => {
    const a = ev(A);
    if (op === '&') {
      const s = toText(a);
      if (isE(s)) return s;
      const t = toText(ev(B));
      return isE(t) ? t : s + t;
    }
    if (op === '=' || op === '<>' || op === '<' || op === '>' || op === '<=' || op === '>=') {
      if (isE(a)) return a;
      const b = ev(B);
      if (isE(b)) return b;
      const o = cmp(a, b);
      return op === '=' ? o === 0 : op === '<>' ? o !== 0 : op === '<' ? o < 0 : op === '>' ? o > 0 : op === '<=' ? o <= 0 : o >= 0;
    }
    const x = toNum(a);
    if (isE(x)) return x;
    const y = toNum(ev(B));
    if (isE(y)) return y;
    if (op === '+') return fin(x + y);
    if (op === '-') return fin(x - y);
    if (op === '*') return fin(x * y);
    if (op === '/') return y === 0 ? ER('#DIV/0!') : fin(x / y);
    if (x === 0 && y === 0) return ER('#NUM!');
    if (x === 0 && y < 0) return ER('#DIV/0!');
    const p = Math.pow(x, y);
    return Number.isNaN(p) ? ER('#NUM!') : fin(p);
  };
  const ev = (n) => {
    if (n === null || typeof n !== 'object') return n;
    switch (n[0]) {
      case 'r': return val(n[1], n[2]);
      case 'g': return ER('#VALUE!');
      case 'N': return ER('#NAME?');
      case 'u': {
        const v = ev(n[2]);
        if (n[1] === '+') return v;
        const x = toNum(v);
        return isE(x) ? x : x === 0 ? 0 : -x;
      }
      case 'p': {
        const x = toNum(ev(n[1]));
        return isE(x) ? x : x / 100;
      }
      case 'f': {
        const fn = F[n[1]];
        return fn === undefined ? ER('#NAME?') : fn(n[2]);
      }
      case 'b': return bi(n[1], n[2], n[3]);
    }
  };
  return (c, r) => val(c, r);
};
for (const id of readdirSync(I).sort()) {
  const cells = [];
  for (const line of readFileSync(join(I, id, 'workbook.txt'), 'utf8').split('\n')) {
    if (line === '') continue;
    const t = line.indexOf('\t');
    const ref = line.slice(0, t);
    cells.push({ ref, c: ref.charCodeAt(0) - 64, r: Number(ref.slice(1)), x: line.slice(t + 1) });
  }
  const v = sheet(cells);
  const out = [];
  for (const c of cells) if (c.x[0] === '=') out.push(c.ref + '\t' + fmt(v(c.c, c.r)) + '\n');
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'values.txt'), out.join(''));
}
