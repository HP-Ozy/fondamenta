// Fondamenta — interprete C.
// Legge il sorgente, controlla i tipi e trasforma ogni pezzo in una funzione JavaScript
// che lavora su una memoria finta fatta di byte, come farebbe una macchina vera.
// Per ogni byte tiene anche uno "stato" (M = contenuto, S = stato), così gli errori
// che in C vero sarebbero silenziosi qui vengono spiegati.
'use strict';
const C = (() => {

const enc = new TextEncoder(), dec8 = new TextDecoder();
const hx = n => '0x' + n.toString(16);

class CErr extends Error {
  constructor(msg, line, fase) { super(msg); this.line = line; this.fase = fase; }
}
class Exit { constructor(n) { this.n = n; } }

/* ───────── Tipi ───────── */
const I = (nome, size, uns, bool) => ({ k: 'int', nome, size, al: size, uns: !!uns, bool: !!bool });
const T = {
  void: { k: 'void', nome: 'void', size: 1, al: 1 },
  _Bool: I('bool', 1, 1, 1),
  char: I('char', 1), uchar: I('unsigned char', 1, 1),
  short: I('short', 2), ushort: I('unsigned short', 2, 1),
  int: I('int', 4), uint: I('unsigned int', 4, 1),
  long: I('long', 8), ulong: I('unsigned long', 8, 1),
  float: { k: 'flt', nome: 'float', size: 4, al: 4 },
  double: { k: 'flt', nome: 'double', size: 8, al: 8 },
};
const ptr = to => ({ k: 'ptr', to, size: 8, al: 8 });
const arr = (of, n) => ({ k: 'arr', of, n, size: n === null ? null : n * of.size, al: of.al });
// Il tipo "const" eredita dall'originale: così una struct completata dopo resta la stessa.
const con = t => t.const ? t : { __proto__: t, const: true };
const big = t => t.k === 'int' && t.size === 8;
const num = t => t.k === 'int' || t.k === 'flt';

function nome(t) {
  if (t.k === 'ptr') return t.to.k === 'fn' ? 'puntatore a funzione' : nome(t.to) + (t.to.k === 'ptr' ? '*' : ' *');
  if (t.k === 'arr') return `${nome(t.of)}[${t.n === null ? '' : t.n}]`;
  if (t.k === 'st') return (t.union ? 'union ' : 'struct ') + t.tag;
  if (t.k === 'fn') return 'funzione';
  return t.nome;
}
function same(a, b) {
  if (a.k !== b.k) return false;
  switch (a.k) {
    case 'int': return a.size === b.size && a.uns === b.uns;
    case 'flt': return a.size === b.size;
    case 'ptr': return same(a.to, b.to);
    case 'arr': return same(a.of, b.of) && (a.n === b.n || a.n === null || b.n === null);
    case 'st': return a.id === b.id;
    case 'fn': return same(a.ret, b.ret) && a.ps.length === b.ps.length && a.ps.every((p, i) => same(p.t, b.ps[i].t));
  }
  return true;
}
const prom = t => t.k === 'int' && t.size < 4 ? T.int : t;
function arit(a, b) {
  if (a.k === 'flt' || b.k === 'flt') return a.k === 'flt' && b.k === 'flt' && a.size === 4 && b.size === 4 ? T.float
    : (a.size === 4 && a.k === 'flt' && b.k === 'int') || (b.size === 4 && b.k === 'flt' && a.k === 'int') ? T.float : T.double;
  a = prom(a); b = prom(b);
  if (big(a) || big(b)) return (big(a) && a.uns) || (big(b) && b.uns) ? T.ulong : T.long;
  return a.uns || b.uns ? T.uint : T.int;
}

// Convertitore di valori da un tipo a un altro; null = non serve toccare niente.
// I numeri a 64 bit viaggiano come BigInt, tutti gli altri come number.
function cv(f, t) {
  if (t.k === 'void' || t.k === 'st') return null;
  if (t.bool) return f.bool ? null : x => x ? 1 : 0;
  if (t.k === 'flt') {
    const n = big(f) ? Number : null;
    if (t.size === 4) return f.k === 'flt' && f.size === 4 ? null : x => Math.fround(Number(x));
    return n;
  }
  if (t.k === 'ptr') return f.k === 'ptr' ? null : x => Number(BigInt.asUintN(32, BigInt(x)));
  if (t.size === 8) {
    const w = t.uns ? x => BigInt.asUintN(64, x) : x => BigInt.asIntN(64, x);
    if (big(f)) return f.uns === t.uns ? null : w;
    if (f.k === 'flt') return x => Number.isFinite(x) ? w(BigInt(Math.trunc(x))) : 0n;
    return x => w(BigInt(x));
  }
  if (big(f)) { const g = cv(T.int, t); return x => { const y = Number(BigInt.asIntN(32, x)); return g ? g(y) : y; }; }
  if (t.size === 4) {
    if (t.uns) return f.k === 'int' && f.uns ? null : x => x >>> 0;
    return f.k === 'int' && (f.size < 4 || !f.uns) ? null : x => x | 0;
  }
  if (f.k === 'int' && f.size === t.size && f.uns === t.uns && !f.bool) return null;
  const s = 32 - t.size * 8;
  return t.uns ? x => x << s >>> s : x => x << s >> s;
}

/* ───────── Libreria standard: prototipi in C, corpo in JavaScript più sotto ───────── */
const SZ = 'typedef unsigned long size_t;', NUL = { NULL: '((void*)0)' };
const LIB = {
  'stdio.h': { m: { ...NUL, EOF: '(-1)', stdin: '((FILE*)16)', stdout: '((FILE*)32)', stderr: '((FILE*)48)' }, p: SZ + `typedef struct FILE FILE;
    int printf(const char *f, ...); int fprintf(FILE *o, const char *f, ...); int sprintf(char *s, const char *f, ...);
    int snprintf(char *s, size_t n, const char *f, ...); int scanf(const char *f, ...); int sscanf(const char *s, const char *f, ...);
    int putchar(int c); int getchar(void); int puts(const char *s); char *fgets(char *s, int n, FILE *f); int fflush(FILE *f);` },
  'stdlib.h': { m: { ...NUL, EXIT_SUCCESS: '0', EXIT_FAILURE: '1', RAND_MAX: '32767' }, p: SZ + `
    void *malloc(size_t n); void *calloc(size_t n, size_t m); void *realloc(void *p, size_t n); void free(void *p);
    int abs(int x); int atoi(const char *s); double atof(const char *s); void exit(int n); int rand(void); void srand(unsigned s);
    void qsort(void *v, size_t n, size_t dim, int (*cmp)(const void *, const void *));` },
  'string.h': { m: NUL, p: SZ + `size_t strlen(const char *s); char *strcpy(char *d, const char *s); char *strncpy(char *d, const char *s, size_t n);
    char *strcat(char *d, const char *s); int strcmp(const char *a, const char *b); int strncmp(const char *a, const char *b, size_t n);
    char *strchr(const char *s, int c); char *strstr(const char *s, const char *t);
    void *memset(void *p, int c, size_t n); void *memcpy(void *d, const void *s, size_t n); int memcmp(const void *a, const void *b, size_t n);` },
  'ctype.h': { m: {}, p: 'isdigit isalpha isalnum isupper islower isspace ispunct toupper tolower'.split(' ').map(n => `int ${n}(int c);`).join('') },
  'math.h': { m: { M_PI: '3.14159265358979323846' }, p: 'sqrt fabs floor ceil round sin cos tan exp log log10'.split(' ').map(n => `double ${n}(double x);`).join('') + 'double pow(double x, double y);' },
  'stdbool.h': { m: { true: '1', false: '0' }, p: 'typedef _Bool bool;' },
  'limits.h': { m: { INT_MAX: '2147483647', INT_MIN: '(-2147483647-1)', UINT_MAX: '4294967295U', CHAR_MAX: '127', CHAR_MIN: '(-128)', UCHAR_MAX: '255', CHAR_BIT: '8', LLONG_MAX: '9223372036854775807LL' }, p: '' },
  'stdint.h': { m: { UINT8_MAX: '255', UINT32_MAX: '4294967295U' }, p: 'typedef signed char int8_t; typedef unsigned char uint8_t; typedef short int16_t; typedef unsigned short uint16_t; typedef int int32_t; typedef unsigned int uint32_t; typedef long long int64_t; typedef unsigned long long uint64_t;' },
  'stddef.h': { m: NUL, p: SZ },
  'time.h': { m: NUL, p: 'typedef long time_t; time_t time(time_t *t);' },
  'assert.h': { m: {}, p: 'void assert(int vero);' },
};

/* ───────── Dal testo ai simboli ───────── */
const KW = new Set('auto break case char const continue default do double else enum extern float for goto if inline int long register return short signed sizeof static struct switch typedef union unsigned void volatile while _Bool'.split(' '));
const TIPI = new Set('auto char const double enum extern float inline int long register short signed static struct typedef union unsigned void volatile _Bool'.split(' '));
const OP = /<<=|>>=|\.\.\.|->|\+\+|--|<<|>>|<=|>=|==|!=|&&|\|\||[-+*\/%&|^]=|[-+*\/%=<>!&|^~?:;,.(){}\[\]]/y;
const NUM = /(0[xX][0-9a-fA-F]+|0[bB][01]+|(?:\d+\.\d*|\.\d+)(?:[eE][-+]?\d+)?|\d+[eE][-+]?\d+|\d+)([uUlLfF]*)/y;
const ESC = { n: 10, t: 9, r: 13, a: 7, b: 8, f: 12, v: 11, '\\': 92, "'": 39, '"': 34, '?': 63 };

function lex(src, macro, riga) {
  const out = [];
  let i = 0, line = riga || 1, inizio = true;
  const err = (m, l) => { throw new CErr(m, l || line, 'lettura'); };
  const put = (k, v, x) => {
    if (k === 'id' && macro.has(v) && !macro.get(v).attiva) {
      const m = macro.get(v); m.attiva = true;
      for (const t of lex(m.testo, macro, line)) if (t.k !== 'eof') out.push({ ...t, line });
      m.attiva = false;
    } else out.push({ k, v, line, ...x });
  };
  // Legge i byte fino alla virgoletta o all'apice di chiusura.
  const testo = q => {
    const b = [], l0 = line; i++;
    for (;;) {
      const c = src[i];
      if (c === undefined || c === '\n') err(q === '"' ? 'Questo testo inizia con le virgolette " ma non finisce: manca la " di chiusura.' : "Manca l'apice ' di chiusura.", l0);
      if (c === q) { i++; return b; }
      if (c === '\\') {
        const r = /\\(?:x([0-9a-fA-F]+)|([0-7]{1,3})|(.))/y; r.lastIndex = i;
        const m = r.exec(src);
        if (!m) err('Dopo la barra rovesciata \\ manca qualcosa.');
        i = r.lastIndex;
        if (m[1]) b.push(parseInt(m[1], 16) & 255);
        else if (m[2]) b.push(parseInt(m[2], 8) & 255);
        else if (m[3] in ESC) b.push(ESC[m[3]]);
        else err(`La sequenza \\${m[3]} non esiste. Le più usate sono \\n (a capo), \\t (tabulazione), \\\\ (barra) e \\" (virgolette).`);
      } else { const ch = String.fromCodePoint(src.codePointAt(i)); b.push(...enc.encode(ch)); i += ch.length; }
    }
  };
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') { line++; i++; inizio = true; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (src.startsWith('/*', i)) {
      const e = src.indexOf('*/', i + 2);
      if (e < 0) err('Questo commento inizia con /* ma non finisce: manca */.');
      line += src.slice(i, e).split('\n').length - 1; i = e + 2; continue;
    }
    if (c === '#') {
      if (!inizio) err('Il simbolo # può stare solo all’inizio di una riga.');
      let e = src.indexOf('\n', i); if (e < 0) e = src.length;
      const r = src.slice(i, e).replace(/\/\/.*|\/\*.*?\*\//g, '').trim(); i = e;
      let m;
      if (m = /^#\s*include\s*[<"]\s*([\w.]+)\s*[>"]$/.exec(r)) {
        const h = LIB[m[1]];
        if (!h) err(`Non conosco il file «${m[1]}». Qui puoi includere: ${Object.keys(LIB).join(', ')}.`);
        for (const k in h.m) macro.set(k, { testo: h.m[k] });
        for (const t of lex(h.p, new Map(), line)) if (t.k !== 'eof') out.push({ ...t, line });
      } else if (m = /^#\s*define\s+([A-Za-z_]\w*)(\(?)(.*)$/.exec(r)) {
        if (m[2]) err('Le macro con parametri (#define NOME(x) …) qui non ci sono: scrivi una funzione.');
        macro.set(m[1], { testo: m[3].trim() });
      } else if (/^#\s*include/.test(r)) err('La riga #include si scrive così: #include <stdio.h>');
      else err(`Non capisco «${r}». Qui funzionano #include <file.h> e #define NOME valore.`);
      continue;
    }
    inizio = false;
    if (/[A-Za-z_]/.test(c)) {
      const w = /\w+/y; w.lastIndex = i; const s = w.exec(src)[0]; i += s.length;
      put(KW.has(s) ? 'kw' : 'id', s); continue;
    }
    if (/\d/.test(c) || c === '.' && /\d/.test(src[i + 1] || '')) {
      NUM.lastIndex = i; const m = NUM.exec(src); i = NUM.lastIndex;
      if (/\w/.test(src[i] || '')) err(`«${m[0]}${src[i]}…» non va bene: un nome non può cominciare con una cifra.`);
      put('num', m[1], { suf: m[2].toLowerCase() }); continue;
    }
    if (c === '"') { const b = testo('"'); put('str', b); continue; }
    if (c === "'") {
      const b = testo("'");
      if (b.length !== 1) err(b.length ? `Tra apici singoli ci sta un solo byte, qui ce ne sono ${b.length}. Per un testo usa le virgolette doppie "…".` : "Tra gli apici '' non c'è nessun carattere.");
      put('chr', b[0] << 24 >> 24); continue;
    }
    if (/[“”‘’«»]/.test(c)) err(`Le virgolette ${c} sono tipografiche: in C servono quelle dritte, " oppure '.`);
    OP.lastIndex = i; const m = OP.exec(src);
    if (!m) err(`Il carattere «${String.fromCodePoint(src.codePointAt(i))}» non ha significato in C in questo punto.`);
    i = OP.lastIndex; put('op', m[0]);
  }
  out.push({ k: 'eof', v: 'la fine del programma', line });
  return out;
}

function distanza(a, b) {
  let r = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const n = [i];
    for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, r[j] + 1, r[j - 1] + (a[i - 1] !== b[j - 1]));
    r = n;
  }
  return r[b.length];
}
function simile(x, nomi) {
  let best = null, d = Math.max(2, x.length / 3 + 1 | 0);
  for (const n of nomi) { const k = n.toLowerCase() === x.toLowerCase() ? 0 : distanza(x, n); if (k < d) { d = k; best = n; } }
  return best;
}

/* ───────── Esecuzione di un programma ───────── */
const DATI = 0x1000, PILA = 0x100000, HEAP = 0x200000, FINE = 0x400000;
// Stati dei byte: 0 di nessuno, 1 riservato ma mai scritto, 2 scritto, 3 sola lettura, 4 restituito con free.

function esegui(src, opt = {}) {
  const buf = new ArrayBuffer(FINE), M = new Uint8Array(buf), V = new DataView(buf), S = new Uint8Array(FINE);
  const maxPassi = opt.maxPassi || 2e7, maxTraccia = 1500;
  const inp = Array.from(enc.encode(opt.input || ''), b => String.fromCharCode(b)).join('');
  const out = [], avvisi = [], blocchi = new Map(), F = [], frames = [];
  const traccia = opt.traccia ? [] : null;
  const res = { out: '', err: null, avvisi, uscita: null, perse: 0, fame: false, traccia, troncata: false };
  let ip = 0, fp = PILA, sp = PILA, dp = DATI, hp = HEAP, cur = 1, passi = 0, ret = 0, seme = 1;

  const rt = m => new CErr(m, cur, 'esecuzione');
  const avv = (m, tok) => { if (!avvisi.some(a => a.msg === m && a.line === tok.line)) avvisi.push({ msg: m, line: tok.line }); };

  /* — memoria — */
  function ck(a, n, w, nm) {
    if (!(a >= DATI && a + n <= FINE)) throw rt(a >= 0 && a < DATI
      ? 'Hai seguito un puntatore NULL (indirizzo zero): lì non c’è niente da leggere o scrivere.'
      : `L’indirizzo ${hx(a)} non esiste in questa macchina.`);
    for (let i = 0; i < n; i++) {
      const s = S[a + i];
      if (w ? s === 1 || s === 2 : s === 2 || s === 3) continue;
      throw rt(s === 1 ? (nm ? `La variabile «${nm}» non ha ancora un valore: contiene spazzatura. Assegnale qualcosa prima di usarla.`
          : 'Stai leggendo una cella in cui nessuno ha ancora scritto: contiene spazzatura.')
        : s === 3 ? 'I testi scritti tra virgolette sono di sola lettura: copiali in un array di char se vuoi modificarli.'
        : s === 4 ? 'Stai usando memoria che avevi già restituito con free.'
        : `${w ? 'Scrittura' : 'Lettura'} fuori dai confini: l’indirizzo ${hx(a + i)} non appartiene a nessuna variabile viva.`);
    }
  }
  function ld(t, nm) {
    const n = t.size;
    if (t.k === 'st') return a => {
      for (let i = 0; i < n; i++) if (!S[a + i] || S[a + i] === 4) ck(a + i, 1, 0);
      return { b: M.slice(a, a + n), s: S.slice(a, a + n) };
    };
    const g = t.k === 'ptr' ? 'getUint32' : t.k === 'flt' ? (n === 4 ? 'getFloat32' : 'getFloat64')
      : n === 8 ? (t.uns ? 'getBigUint64' : 'getBigInt64') : (t.uns ? 'getUint' : 'getInt') + n * 8;
    return a => { ck(a, n, 0, nm); return V[g](a, true); };
  }
  function sto(t) {
    const n = t.size;
    if (t.k === 'st') return (a, v) => {
      for (let i = 0; i < n; i++) if (S[a + i] !== 1 && S[a + i] !== 2) ck(a + i, 1, 1);
      M.set(v.b, a); S.set(v.s, a);
    };
    if (t.k === 'ptr') return (a, v) => { ck(a, 8, 1); V.setUint32(a, v, true); V.setUint32(a + 4, 0, true); S.fill(2, a, a + 8); };
    const g = t.k === 'flt' ? (n === 4 ? 'setFloat32' : 'setFloat64') : n === 8 ? (t.uns ? 'setBigUint64' : 'setBigInt64') : 'setInt' + n * 8;
    return (a, v) => { ck(a, n, 1); V[g](a, v, true); for (let i = 0; i < n; i++) S[a + i] = 2; };
  }
  const wb = (a, b) => { ck(a, 1, 1); M[a] = b; S[a] = 2; };
  const rb = a => { ck(a, 1, 0); return M[a]; };
  const cstr = a => { const r = []; for (let b; (b = rb(a++));) r.push(b); return r; };
  const lat = a => cstr(a).map(b => String.fromCharCode(b)).join('');
  const wstr = (a, s) => { for (const b of s) wb(a++, b); wb(a, 0); };
  const giu = (x, n) => Math.ceil(x / n) * n;
  function dato(size, al, stato) {
    const a = giu(dp, al); dp = a + size + 16;
    if (dp > PILA) throw new CErr('Le variabili globali occupano troppa memoria per questa macchina (massimo 1 MB).', cur, 'compilazione');
    S.fill(stato, a, a + size); return a;
  }
  function alloca(n) {
    const a = giu(hp, 16);
    // shortcut: la memoria liberata non viene riusata (così si scopre chi la usa dopo); basta per 2 MB totali di malloc
    if (a + n + 16 > FINE) return 0;
    hp = a + n + 16; S.fill(1, a, a + n); blocchi.set(a, { n, vivo: true, line: cur }); return a;
  }

  /* — analisi del testo — */
  let toks, p = 0, scope = null, fun = null, cicli = 0, scelte = 0;
  const graffe = [], tags = new Map();
  const err = (m, tok) => { throw new CErr(m, (tok || toks[p]).line, 'compilazione'); };
  const tk = () => toks[p], next = () => toks[p++];
  const is = v => (toks[p].k === 'op' || toks[p].k === 'kw') && toks[p].v === v;
  const acc = v => is(v) && !!next();
  const mostra = t => t.k === 'str' ? '"…"' : t.k === 'chr' ? `'${String.fromCharCode(t.v & 255)}'` : t.v;
  function exp(v, per) {
    if (is(v)) return next();
    const q = toks[Math.max(0, p - 1)], t = tk();
    if (v === ';') err(`Manca il punto e virgola ; in fondo a questa istruzione${t.k === 'eof' ? '' : `, prima di «${mostra(t)}»`}.`, q);
    if (v === '}' && t.k === 'eof') err(`La graffa { aperta qui non viene mai chiusa: manca una }.`, graffe[graffe.length - 1]);
    err(`Mi aspettavo «${v}»${per ? ' ' + per : ''}, invece ho trovato «${mostra(t)}».`, t.line === q.line ? t : q);
  }
  const cerca = n => { for (let s = scope; s; s = s.up) if (s.v.has(n)) return s.v.get(n); return null; };
  const apri = () => { scope = { v: new Map(), up: scope }; };
  const chiudi = () => { scope = scope.up; };
  const isTipo = t => t.k === 'kw' ? TIPI.has(t.v) : t.k === 'id' && (cerca(t.v) || {}).k === 'tipo';

  function ignoto(tok, funz) {
    const n = tok.v;
    for (const h in LIB) if (new RegExp(`[ *]${n}\\(`).test(LIB[h].p) || n in LIB[h].m || new RegExp(`typedef [\\w ]+ ${n};`).test(LIB[h].p))
      err(`Per usare «${n}» devi scrivere #include <${h}> in cima al programma.`, tok);
    const nomi = [...KW];
    for (let s = scope; s; s = s.up) nomi.push(...s.v.keys());
    for (const h in LIB) for (const m of LIB[h].p.matchAll(/(\w+)\(/g)) nomi.push(m[1]);
    const s = simile(n, nomi), forse = s ? ` Volevi scrivere «${s}»?` : '';
    err((funz ? `Non conosco nessuna funzione che si chiama «${n}».` : `Non conosco «${n}»: una variabile va creata prima di usarla, per esempio con int ${n};`) + forse, tok);
  }

  /* — tipi e dichiarazioni — */
  function spec() {
    const t0 = tk(); let s = null, cst = false, t = null, u = null, lg = 0, sh = false, b = null;
    for (;;) {
      const k = tk();
      if (k.k === 'id') {
        if (t || b || u !== null || lg || sh) break;
        const e = cerca(k.v); if (!e || e.k !== 'tipo') break;
        t = e.t; next(); continue;
      }
      if (k.k !== 'kw' || !TIPI.has(k.v)) break;
      next();
      if (k.v === 'const') cst = true;
      else if (['typedef', 'static', 'extern'].includes(k.v)) s = k.v;
      else if (k.v === 'unsigned') u = true;
      else if (k.v === 'signed') u = false;
      else if (k.v === 'long') lg++;
      else if (k.v === 'short') sh = true;
      else if (k.v === 'struct' || k.v === 'union') t = struttura(k.v === 'union');
      else if (k.v === 'enum') t = enumera();
      else if (!['volatile', 'register', 'auto', 'inline'].includes(k.v)) {
        if (b) err(`Due tipi uno dopo l’altro: «${b} ${k.v}».`, k);
        b = k.v;
      }
    }
    if (!t) {
      if (!b && u === null && !lg && !sh) err(`Qui serve un tipo, per esempio int.`, t0);
      if (b === 'char') t = u ? T.uchar : T.char;
      else if (b === 'float' || b === 'double' || b === 'void' || b === '_Bool') t = T[b];
      else t = T[(u ? 'u' : '') + (lg ? 'long' : sh ? 'short' : 'int')];
    }
    return { t: cst ? con(t) : t, sto: s };
  }
  function struttura(union) {
    const tok = tk(), tag = tok.k === 'id' ? next().v : null;
    let t = tag && tags.get(tag);
    if (!t) { t = { k: 'st', tag: tag || '(senza nome)', id: {}, union, f: null, size: null, al: 1 }; if (tag) tags.set(tag, t); }
    if (!is('{')) { if (!tag) err('Dopo struct serve un nome oppure una graffa {.'); return t; }
    if (t.f) err(`La struct «${tag}» è già stata descritta.`, tok);
    graffe.push(next());
    const f = []; let off = 0, al = 1;
    while (!is('}')) {
      if (tk().k === 'eof') exp('}');
      if (!isTipo(tk())) { if (tk().k === 'id') err(`Dentro la struct «${mostra(tk())}» non è un tipo. Ogni campo si scrive come una variabile: int eta;`); exp('}'); }
      const b = spec().t;
      do {
        const d = decl(b);
        if (!d.nm) err('Manca il nome del campo.', d.tok);
        if (d.t.size === null || d.t.k === 'void') err(d.t.k === 'st' ? `Una struct non può contenere una copia di se stessa: usa un puntatore, struct ${d.t.tag} *${d.nm};` : `Il campo «${d.nm}» ha una dimensione sconosciuta.`, d.tok);
        if (f.some(x => x.nm === d.nm)) err(`Il campo «${d.nm}» c’è già.`, d.tok);
        off = union ? 0 : giu(off, d.t.al);
        f.push({ nm: d.nm, t: d.t, off }); off += d.t.size; al = Math.max(al, d.t.al);
      } while (acc(','));
      exp(';');
    }
    next(); graffe.pop();
    t.f = f; t.al = al; t.size = giu(union ? Math.max(...f.map(x => x.t.size)) : off, al) || 1;
    return t;
  }
  function enumera() {
    if (tk().k === 'id') next();
    if (acc('{')) {
      let v = 0;
      while (!is('}')) {
        const n = next(); if (n.k !== 'id') err('In un enum ci vanno dei nomi separati da virgole.', n);
        if (acc('=')) v = costante('Il valore di un enum');
        scope.v.set(n.v, { k: 'cost', v: v++ });
        if (!acc(',')) break;
      }
      exp('}');
    }
    return T.int;
  }
  function costante(che) {
    const t = tk(), e = cond();
    if (!e.c || e.t.k !== 'int') err(`${che} deve essere un numero intero fisso, già noto prima di eseguire il programma.`, t);
    return Number(e.v());
  }
  function decl(b) {
    while (acc('*')) { b = ptr(b); while (acc('const')) b = con(b); }
    if (is('(') && !isTipo(toks[p + 1]) && toks[p + 1].v !== ')') {
      // Parentesi di raggruppamento, come in int (*f)(int): prima si guarda cosa c'è fuori, poi dentro.
      const da = ++p; decl(T.int); exp(')');
      const t = suff(b), fine = p; p = da;
      const r = decl(t); p = fine; return r;
    }
    const tok = tk(); let nm = null;
    if (tok.k === 'id') { nm = tok.v; next(); }
    return { t: suff(b), nm, tok };
  }
  function suff(t) {
    if (acc('[')) {
      let n = null;
      if (!is(']')) {
        const q = tk(), e = cond();
        if (!e.c || e.t.k !== 'int') err('La dimensione di un array deve essere un numero fisso. Se la conosci solo durante l’esecuzione, usa malloc.', q);
        n = Number(e.v()); if (n <= 0) err('Un array deve avere almeno una cella.', q);
      }
      exp(']');
      const of = suff(t);
      if (of.size === null) err('Solo la prima dimensione di un array può restare vuota.');
      return arr(of, n);
    }
    if (acc('(')) {
      const ps = []; let va = false;
      if (is('void') && toks[p + 1].v === ')') next();
      if (!acc(')')) {
        do {
          if (acc('...')) { va = true; break; }
          if (!isTipo(tk())) err(`Ogni parametro di una funzione vuole il suo tipo: scrivi per esempio int ${tk().k === 'id' ? tk().v : 'x'}.`);
          const d = decl(spec().t);
          if (d.t.k === 'arr') d.t = ptr(d.t.of); else if (d.t.k === 'fn') d.t = ptr(d.t);
          ps.push(d);
        } while (acc(','));
        exp(')');
      }
      return { k: 'fn', ret: t, ps, va, size: 1, al: 1 };
    }
    return t;
  }

  /* — espressioni: ogni nodo ha un tipo t e una funzione v che calcola il valore; se è un posto in memoria ha anche a (indirizzo) — */
  const L = (t, a, x) => { const n = { t, a, ...x }; if (t.k !== 'arr' && t.k !== 'fn' && t.k !== 'void') { const l = ld(t, n.nm); n.v = () => l(a()); } return n; };
  function dec(n) {
    if (n.t.k === 'arr') return { t: ptr(n.t.of), v: n.a, c: n.c, lit: n.lit };
    if (n.t.k === 'fn') return { t: ptr(n.t), v: n.v, c: true, fn: n.fn };
    return n;
  }
  const nullo = n => n.c && n.t.k === 'int' && Number(n.v()) === 0;
  function pieno(n, tok) {
    n = dec(n);
    if (n.t.k === 'void') err('Questa funzione non restituisce nessun valore (è void), quindi non puoi usarla come se fosse un numero.', tok);
    return n;
  }
  function verita(n, tok) {
    n = pieno(n, tok);
    if (n.t.k === 'st') err('Una struct intera non può essere vera o falsa: controlla uno dei suoi campi.', tok);
    const v = n.v; return n.t.k === 'flt' ? () => v() !== 0 : v;
  }
  function dai(r, t, tok) { // valore di r pronto da mettere in un posto di tipo t
    r = pieno(r, tok);
    if (t.k === 'st' || r.t.k === 'st') {
      if (!same(t, r.t)) err(`Qui serve un valore di tipo ${nome(t)}, non ${nome(r.t)}.`, tok);
      return r.v;
    }
    if (t.k === 'ptr') {
      if (r.t.k === 'ptr') {
        const a = t.to, b = r.t.to;
        if (a.k !== 'void' && b.k !== 'void' && !same(a, b) && !(a.k === 'int' && b.k === 'int' && a.size === b.size))
          err(`I tipi non combaciano: serve un ${nome(t)}, ma questo è un ${nome(r.t)}.`, tok);
        if (b.const && !a.const) avv('Stai perdendo la protezione const: questi dati erano promessi come di sola lettura.', tok);
        return r.v;
      }
      if (nullo(r)) return () => 0;
      err(`Qui serve un indirizzo (${nome(t)}), non un valore di tipo ${nome(r.t)}. Forse manca una & davanti alla variabile?`, tok);
    }
    if (r.t.k === 'ptr' && !t.bool) err(r.lit && t.size === 1
      ? "Le virgolette doppie creano un testo. Per un solo carattere usa gli apici singoli: 'a'."
      : `Stai mettendo un indirizzo (${nome(r.t)}) dove serve un ${nome(t)}. Forse manca un * davanti al puntatore, o un indice tra [ ]?`, tok);
    const f = cv(r.t, t), v = r.v;
    return f ? () => f(v()) : v;
  }

  const zero = () => { throw rt('Divisione per zero: non ha risultato, e la macchina si ferma.'); };
  const sh = (y, n) => { y = Number(y); if (y < 0 || y >= n) throw rt(`Non si può scorrere di ${y} posizioni un numero che ha ${n} bit.`); return y; };
  const A = {
    i: { '+': (x, y) => x + y | 0, '-': (x, y) => x - y | 0, '*': Math.imul, '/': (x, y) => y ? x / y | 0 : zero(), '%': (x, y) => y ? x % y | 0 : zero(), '&': (x, y) => x & y, '|': (x, y) => x | y, '^': (x, y) => x ^ y },
    u: { '+': (x, y) => x + y >>> 0, '-': (x, y) => x - y >>> 0, '*': (x, y) => Math.imul(x, y) >>> 0, '/': (x, y) => y ? x / y >>> 0 : zero(), '%': (x, y) => y ? x % y : zero(), '&': (x, y) => (x & y) >>> 0, '|': (x, y) => (x | y) >>> 0, '^': (x, y) => (x ^ y) >>> 0 },
    b: { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => y ? x / y : zero(), '%': (x, y) => y ? x % y : zero(), '&': (x, y) => x & y, '|': (x, y) => x | y, '^': (x, y) => x ^ y },
    d: { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => x / y },
  };
  const R = { '<': (x, y) => x < y ? 1 : 0, '>': (x, y) => x > y ? 1 : 0, '<=': (x, y) => x <= y ? 1 : 0, '>=': (x, y) => x >= y ? 1 : 0, '==': (x, y) => x === y ? 1 : 0, '!=': (x, y) => x !== y ? 1 : 0 };
  // Dato un operatore e i due tipi, restituisce il tipo del risultato e la funzione che lo calcola.
  function binf(op, l, r, tok) {
    if (l.k === 'st' || r.k === 'st') err(`Non puoi usare ${op} su una struct intera: lavora sui singoli campi.`, tok);
    const lp = l.k === 'ptr', rp = r.k === 'ptr';
    if (lp || rp) {
      if (op in R) return { t: T.int, f: R[op] };
      if (op === '-' && lp && rp) { if (!same(l.to, r.to)) err('Puoi sottrarre solo puntatori dello stesso tipo.', tok); const s = l.to.size; return { t: T.long, f: (x, y) => BigInt(Math.trunc((x - y) / s)) }; }
      const q = lp ? l : r, s = q.to.size;
      if (op === '+' && (lp ? r : l).k === 'int' || op === '-' && lp && r.k === 'int') {
        if (s === null) err(`Non conosco la dimensione di ${nome(q.to)}.`, tok);
        return { t: q, f: op === '-' ? (x, y) => x - Number(y) * s >>> 0 : lp ? (x, y) => x + Number(y) * s >>> 0 : (x, y) => y + Number(x) * s >>> 0 };
      }
      err(`Con un puntatore non si può usare ${op}. Se volevi il valore a cui punta, metti un * davanti.`, tok);
    }
    if (op === '<<' || op === '>>') {
      if (l.k === 'flt' || r.k === 'flt') err(`${op} funziona solo con numeri interi.`, tok);
      const t = prom(l), n = t.size * 8;
      if (big(t)) { const w = t.uns ? BigInt.asUintN : BigInt.asIntN; return { t, f: op === '<<' ? (x, y) => w(64, x << BigInt(sh(y, n))) : (x, y) => x >> BigInt(sh(y, n)) }; }
      return { t, f: op === '<<' ? (t.uns ? (x, y) => x << sh(y, n) >>> 0 : (x, y) => x << sh(y, n)) : t.uns ? (x, y) => x >>> sh(y, n) : (x, y) => x >> sh(y, n) };
    }
    const t = arit(l, r), cl = cv(l, t), cr = cv(r, t);
    let g;
    if (op in R) g = R[op];
    else {
      g = A[t.k === 'flt' ? 'd' : big(t) ? 'b' : t.uns ? 'u' : 'i'][op];
      if (!g) err(`L’operatore ${op} funziona solo con numeri interi, non con ${nome(t)}.`, tok);
      if (big(t)) { const h = g, w = t.uns ? BigInt.asUintN : BigInt.asIntN; g = (x, y) => w(64, h(x, y)); }
      else if (t === T.float) { const h = g; g = (x, y) => Math.fround(h(x, y)); }
    }
    return { t: op in R ? T.int : t, f: cl ? cr ? (x, y) => g(cl(x), cr(y)) : (x, y) => g(cl(x), y) : cr ? (x, y) => g(x, cr(y)) : g };
  }

  function expr() {
    let n = asn();
    while (is(',')) { next(); const l = n, r = dec(asn()); n = { t: r.t, v: () => { l.v && l.v(); return r.v(); }, eff: true }; }
    return n;
  }
  function posto(n, tok, cosa) {
    if (!n.a || n.t.k === 'arr' || n.t.k === 'fn') err(n.t.k === 'arr' ? `${n.nm ? `«${n.nm}»` : 'Questo'} è un array intero: ${cosa} una cella alla volta, per esempio ${n.nm || 'a'}[0]. I testi si copiano con strcpy.`
      : `Puoi ${cosa === 'si assegna' ? 'assegnare un valore' : 'usare questo operatore'} solo a qualcosa che sta in memoria, come una variabile.`, tok);
    if (n.t.const) err(`${n.nm ? `«${n.nm}»` : 'Questo valore'} è const: hai promesso di non modificarlo.`, tok);
  }
  function asn() {
    const l = cond(), tok = tk();
    if (tok.k !== 'op' || !/^(=|[-+*\/%&|^]=|<<=|>>=)$/.test(tok.v)) return l;
    next(); posto(l, tok, 'si assegna');
    const r = asn(), s = sto(l.t), a = l.a;
    if (tok.v === '=') {
      const v = dai(r, l.t, tok);
      return { t: l.t, v: () => { const x = v(), q = a(); s(q, x); return x; }, eff: true, asg: true };
    }
    const q = pieno(r, tok), b = binf(tok.v.slice(0, -1), l.t, q.t, tok), g = cv(b.t, l.t), rv = q.v, lo = ld(l.t, l.nm), f = b.f;
    return { t: l.t, v: () => { const y = rv(), z = a(); let x = f(lo(z), y); if (g) x = g(x); s(z, x); return x; }, eff: true };
  }
  function cond() {
    const c = bin(1), tok = tk();
    if (!acc('?')) return c;
    const w = verita(c, tok), a = pieno(expr(), tok); exp(':', 'per completare la scelta condizione ? a : b');
    const b = pieno(cond(), tok);
    let t = num(a.t) && num(b.t) ? arit(a.t, b.t) : a.t.k === 'ptr' && a.t.to.k !== 'void' ? a.t : b.t.k === 'ptr' ? b.t : a.t;
    const x = dai(a, t, tok), y = dai(b, t, tok);
    return { t, v: () => w() ? x() : y(), c: c.c && a.c && b.c, eff: a.eff || b.eff };
  }
  const PREC = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
  function bin(min) {
    let l = una();
    for (;;) {
      const tok = tk(), pr = tok.k === 'op' && PREC[tok.v];
      if (!pr || pr < min) return l;
      next();
      const op = tok.v;
      if (is('=') && (op === '<' || op === '>')) err(`«${op} =» va scritto attaccato: ${op}=`, tok);
      const r = bin(pr + 1), c = l.c && r.c;
      if (op === '&&' || op === '||') {
        const a = verita(l, tok), b = verita(r, tok);
        l = { t: T.int, v: op === '&&' ? () => a() && b() ? 1 : 0 : () => a() || b() ? 1 : 0, c, eff: r.eff };
        continue;
      }
      const a = pieno(l, tok), b = pieno(r, tok);
      if (op in R && (a.t.k === 'ptr') !== (b.t.k === 'ptr')) {
        if (!nullo(a) && !nullo(b)) err(a.lit || b.lit ? "Stai confrontando un carattere con un testo: per un solo carattere usa gli apici singoli, 'a'." : 'Stai confrontando un indirizzo con un numero. Forse manca un * davanti al puntatore, o un indice tra [ ]?', tok);
      } else if ((a.lit || b.lit) && op in R) avv('Con i testi == confronta gli indirizzi, non le lettere: usa strcmp(a, b) == 0.', tok);
      if (op in R && l.rel) avv(`«a < b < c» in C non funziona come in matematica: scrivi a < b && b < c.`, tok);
      const f = binf(op, a.t, b.t, tok), g = f.f, x = a.v, y = b.v;
      l = { t: f.t, v: () => { const u = x(); return g(u, y()); }, c, cmp: op in R, rel: pr === 7 };
    }
  }
  function incr(n, op, dopo, tok) {
    posto(n, tok, 'si modifica');
    const b = binf(op, n.t, T.int, tok), g = cv(b.t, n.t), s = sto(n.t), l = ld(n.t, n.nm), a = n.a, f = b.f;
    return { t: n.t, v: () => { const z = a(), x = l(z); let y = f(x, 1); if (g) y = g(y); s(z, y); return dopo ? x : y; }, eff: true };
  }
  function una() {
    const tok = tk();
    if (tok.k === 'kw' && tok.v === 'sizeof') {
      next(); let t;
      if (is('(') && isTipo(toks[p + 1])) { next(); t = decl(spec().t).t; exp(')'); } else t = una().t;
      if (t.size === null || t.k === 'void') err('Non conosco la dimensione di questo tipo.', tok);
      const n = BigInt(t.size); return { t: T.ulong, v: () => n, c: true };
    }
    if (tok.k !== 'op') return post();
    if (tok.v === '(' && isTipo(toks[p + 1])) {
      next(); const t = decl(spec().t).t; exp(')');
      const n = dec(una());
      if (t.k === 'void') return { t, v: n.v, eff: true };
      if (n.t.k === 'void' || n.t.k === 'st' || t.k === 'st' || t.k === 'arr' || n.t.k === 'ptr' && t.k === 'flt' || n.t.k === 'flt' && t.k === 'ptr') err(`Non si può convertire ${nome(n.t)} in ${nome(t)}.`, tok);
      const f = cv(n.t, t), v = n.v;
      return { t, v: f ? () => f(v()) : v, c: n.c };
    }
    switch (tok.v) {
      case '++': case '--': next(); return incr(una(), tok.v[0], false, tok);
      case '-': case '+': case '~': {
        next(); const n = pieno(una(), tok);
        if (!num(n.t) || tok.v === '~' && n.t.k !== 'int') err(`Non puoi usare ${tok.v} su un valore di tipo ${nome(n.t)}.`, tok);
        const t = prom(n.t), v = n.v;
        if (tok.v === '+') return { t, v, c: n.c };
        if (tok.v === '-' && t.k === 'flt') return { t, v: () => -v(), c: n.c };
        if (tok.v === '-') { const f = binf('-', t, t, tok).f, z = big(t) ? 0n : 0; return { t, v: () => f(z, v()), c: n.c }; }
        const f = binf('^', t, t, tok).f, u = big(t) ? (t.uns ? 0xffffffffffffffffn : -1n) : t.uns ? 0xffffffff : -1;
        return { t, v: () => f(v(), u), c: n.c };
      }
      case '!': { next(); const n = una(), v = verita(n, tok); return { t: T.int, v: () => v() ? 0 : 1, c: n.c }; }
      case '*': {
        next(); const n = pieno(una(), tok);
        if (n.t.k !== 'ptr') err(`L’asterisco * segue un indirizzo, ma questo è un ${nome(n.t)}, non un puntatore.`, tok);
        if (n.t.to.k === 'fn') return { t: n.t.to, v: n.v, fn: n.fn };
        if (n.t.to.k === 'void') err('Un void * non dice che cosa c’è a quell’indirizzo: convertilo prima in un puntatore preciso, per esempio int *.', tok);
        return L(n.t.to, n.v);
      }
      case '&': {
        next(); const n = una();
        if (n.t.k === 'fn') return dec(n);
        if (!n.a) err('Con & si prende l’indirizzo di qualcosa che sta in memoria, come una variabile: un risultato di calcolo non ha indirizzo.', tok);
        return { t: ptr(n.t), v: n.al || n.a, c: n.g };
      }
    }
    return post();
  }
  function campo(n, tok, frec) {
    const id = next(); if (id.k !== 'id') err(`Dopo ${tok.v} serve il nome di un campo.`, id);
    let t = n.t, a = n.a;
    if (frec) {
      n = dec(n);
      if (n.t.k !== 'ptr') err(n.t.k === 'st' ? `Questa è una struct, non un puntatore: usa il punto, .${id.v}` : `-> funziona solo con un puntatore a struct.`, tok);
      t = n.t.to; a = n.v;
    } else if (t.k === 'ptr' && t.to.k === 'st') err(`Questo è un puntatore a struct: usa la freccia, ->${id.v}`, tok);
    if (t.k !== 'st') err(`${nome(t)} non ha campi: solo le struct ne hanno.`, tok);
    if (!t.f) err(`La struct «${t.tag}» non è mai stata descritta.`, tok);
    const f = t.f.find(x => x.nm === id.v);
    if (!f) err(`La ${nome(t)} non ha un campo «${id.v}». I suoi campi sono: ${t.f.map(x => x.nm).join(', ')}.`, id);
    if (!a) err('Salva prima il risultato della funzione in una variabile, poi leggi il campo.', tok);
    const o = f.off;
    return L(t.const ? con(f.t) : f.t, () => a() + o, { nm: f.nm, g: n.g });
  }
  function post() {
    let n = prim();
    for (;;) {
      const tok = tk();
      if (tok.k !== 'op') return n;
      if (tok.v === '[') {
        next(); const i = pieno(expr(), tok); exp(']');
        if (i.t.k !== 'int') err('Tra parentesi quadre serve un numero intero.', tok);
        const iv = i.v;
        if (n.t.k === 'arr') {
          const { of, n: N } = n.t, s = of.size, b = n.a, nm = n.nm;
          const at = lim => () => { const k = Number(iv()); if (k < 0 || k > lim) throw rt(`${nm ? `L’array «${nm}»` : 'L’array'} ha le celle da 0 a ${N - 1}: la cella ${k} non esiste.`); return b() + k * s; };
          n = L(n.t.const ? con(of) : of, at(N - 1), { al: at(N), g: n.g && i.c });
        } else {
          if (n.t.k !== 'ptr') err(`Le parentesi quadre [ ] funzionano con array e puntatori, ma ${n.nm ? `«${n.nm}»` : 'questo'} è un ${nome(n.t)}.`, tok);
          const t = n.t.to, s = t.size, b = n.v;
          if (t.k === 'void' || s === null) err(`Non so quanto è grande una cella di ${nome(t)}.`, tok);
          n = L(t, () => b() + Number(iv()) * s >>> 0);
        }
      } else if (tok.v === '(') { next(); n = chiama(n, tok); }
      else if (tok.v === '.') { next(); n = campo(n, tok, false); }
      else if (tok.v === '->') { next(); n = campo(n, tok, true); }
      else if (tok.v === '++' || tok.v === '--') { next(); n = incr(n, tok.v[0], true, tok); }
      else return n;
    }
  }
  function chiama(n, tok) {
    const ft = n.t.k === 'fn' ? n.t : n.t.k === 'ptr' && n.t.to.k === 'fn' ? n.t.to : null;
    if (!ft) err(`${n.nm ? `«${n.nm}»` : 'Questo'} non è una funzione, quindi non si può chiamare con le parentesi. Per moltiplicare serve *.`, tok);
    const args = [], tipi = [], nm = n.nm || 'questa funzione';
    if (!is(')')) do {
      const q = tk(), e = pieno(asn(), q), i = args.length, pa = ft.ps[i];
      if (pa) { args.push(dai(e, pa.t, q)); tipi.push(pa.t); }
      else if (ft.va) { const t = e.t.k === 'flt' ? T.double : prom(e.t); args.push(dai(e, t, q)); tipi.push(t); }
      else { args.push(null); }
    } while (acc(','));
    exp(')', `per chiudere la chiamata a ${nm}`);
    if (args.length < ft.ps.length || args.length > ft.ps.length && !ft.va)
      err(`«${nm}» vuole ${ft.ps.length} ${ft.ps.length === 1 ? 'valore' : 'valori'} tra parentesi, qui ce ${args.length === 1 ? 'n’è' : 'ne sono'} ${args.length}.`, tok);
    const fo = n.fn, fv = n.v, k = args.length;
    return { t: ft.ret, eff: true, v: () => {
      const f = fo || F[(fv() - 256) / 16], vals = new Array(k);
      if (!f) throw rt('Questo puntatore non indica nessuna funzione.');
      for (let i = 0; i < k; i++) vals[i] = args[i]();
      const l = cur, r = invoca(f, vals, tipi); cur = l; return r;
    } };
  }
  function prim() {
    const tok = next();
    if (tok.k === 'num') {
      const s = tok.v;
      if (/^\d*\.|^\d+[eE]|^\d+\.?\d*[eE]/.test(s) && !/^0[xX]/.test(s)) { const f = tok.suf.includes('f'), x = f ? Math.fround(+s) : +s; return { t: f ? T.float : T.double, v: () => x, c: true }; }
      const ott = /^0\d+$/.test(s);
      if (ott && /[89]/.test(s)) err(`«${s}»: un numero che comincia con 0 è in base otto, quindi non può avere ${s.match(/[89]/)[0]}. Togli lo zero iniziale.`, tok);
      const b = BigInt(ott ? '0o' + s.slice(1) : s), u = tok.suf.includes('u'), dieci = /^[1-9]/.test(s) || s === '0';
      let t = tok.suf.includes('l') || b > 0xffffffffn || !u && dieci && b > 0x7fffffffn ? (u || b > 0x7fffffffffffffffn ? T.ulong : T.long) : u || b > 0x7fffffffn ? T.uint : T.int;
      const x = big(t) ? b : Number(b); return { t, v: () => x, c: true };
    }
    if (tok.k === 'chr') { const x = tok.v; return { t: T.int, v: () => x, c: true, chr: true }; }
    if (tok.k === 'str') {
      const b = [...tok.v]; while (tk().k === 'str') b.push(...next().v);
      b.push(0); const a = dato(b.length, 1, 3); M.set(b, a);
      return { t: arr(T.char, b.length), a: () => a, c: true, lit: true, g: true, byte: b };
    }
    if (tok.k === 'id') {
      const e = cerca(tok.v);
      if (!e) ignoto(tok, is('('));
      if (e.k === 'tipo') err(`«${tok.v}» è il nome di un tipo, non di una variabile.`, tok);
      if (e.k === 'cost') { const x = e.v; return { t: T.int, v: () => x, c: true }; }
      if (e.k === 'fn') { e.fn.usata = e.fn.usata || tok; const a = e.fn.a; return { t: e.fn.t, v: () => a, fn: e.fn, nm: tok.v, c: true }; }
      const o = e.off; return L(e.t, e.g ? () => o : () => fp + o, { nm: tok.v, g: e.g });
    }
    if (tok.v === '(' && tok.k === 'op') { const n = expr(); exp(')'); return { ...n, asg: false, rel: false }; }
    if (tok.k === 'eof') exp2(tok);
    if (tok.v === '{') err('Qui non può esserci una graffa {.', tok);
    if (tok.k === 'kw') err(`«${tok.v}» è una parola riservata del C: qui serve un valore.`, tok);
    err(`Qui serve un valore (un numero, una variabile…), invece c’è «${mostra(tok)}».`, tok);
  }
  function exp2(tok) { if (graffe.length) err('La graffa { aperta qui non viene mai chiusa: manca una }.', graffe[graffe.length - 1]); err('Il programma finisce a metà di un’istruzione.', tok); }

  /* — valori iniziali: produce un elenco di scritture [spostamento, scrittore, valore] — */
  function iniz(t, off, az) {
    const tok = tk();
    if (t.k === 'arr') {
      const gr = is('{') && toks[p + 1].k === 'str' && t.of.size === 1;
      if (t.of.size === 1 && (gr || tok.k === 'str')) {
        if (gr) next(); const b = prim().byte; if (gr) exp('}');
        if (t.n === null) { t.n = b.length; t.size = t.n; }
        if (b.length - 1 > t.n) err(`Questo testo occupa ${b.length} caselle (conta anche lo zero finale), ma l’array ne ha ${t.n}.`, tok);
        const s = sto(T.char); b.slice(0, t.n).forEach((x, i) => az.push([off + i, s, () => x])); return;
      }
      if (!is('{')) err('I valori iniziali di un array si scrivono tra graffe: { 1, 2, 3 }.', tok);
      next(); let i = 0, max = 0;
      while (!is('}')) {
        if (acc('[')) { i = costante('L’indice'); exp(']'); exp('='); }
        if (t.n !== null && i >= t.n) err(`Troppi valori: l’array ha solo ${t.n} celle.`);
        iniz(t.of, off + i * t.of.size, az); max = Math.max(max, ++i);
        if (!acc(',')) break;
      }
      exp('}', 'per chiudere i valori iniziali');
      if (t.n === null) { if (!max) err('Un array senza dimensione vuole almeno un valore iniziale.', tok); t.n = max; t.size = max * t.of.size; }
      return;
    }
    if (t.k === 'st' && is('{')) {
      next(); let i = 0;
      while (!is('}')) {
        if (acc('.')) { const n = next(); i = t.f.findIndex(f => f.nm === n.v); if (i < 0) err(`La ${nome(t)} non ha un campo «${n.v}».`, n); exp('='); }
        if (i >= t.f.length) err(`Troppi valori: la ${nome(t)} ha ${t.f.length} campi.`);
        iniz(t.f[i].t, off + t.f[i].off, az); i++;
        if (!acc(',')) break;
      }
      exp('}', 'per chiudere i valori iniziali'); return;
    }
    const gr = num(t) && acc('{');
    const e = asn(), v = dai(e, t, tok); if (gr) exp('}');
    if (!fun && !e.c) err('Fuori dalle funzioni un valore iniziale deve essere fisso: il programma non è ancora partito e non può calcolarlo.', tok);
    if (az.statico && !e.c) err('Il valore iniziale di una variabile static deve essere fisso.', tok);
    az.push([off, sto(t), v]);
  }
  const iniziali = [];
  function dichiara() { // dichiarazione di variabili, dentro o fuori dalle funzioni; restituisce cosa fare a programma in corso
    const s = spec(), fare = [];
    if (acc(';')) return fare;
    do {
      const d = decl(s.t);
      if (!d.nm) err(tk().k === 'num' ? (toks[p - 1].v === ',' ? 'In C i decimali si scrivono con il punto, non con la virgola: 3.14' : 'Dopo il tipo serve un nome, e un nome non può essere un numero.') : KW.has(tk().v) ? `«${tk().v}» è una parola riservata del C: scegli un altro nome.` : 'Dopo il tipo serve il nome della variabile.');
      if (s.sto === 'typedef') { const e = scope.v.get(d.nm); if (e && !(e.k === 'tipo' && same(e.t, d.t))) err(`Il nome «${d.nm}» è già usato.`, d.tok); scope.v.set(d.nm, { k: 'tipo', t: d.t }); continue; }
      if (d.t.k === 'fn') { funzione(d); if (!fun && is('{')) { corpo(scope.v.get(d.nm).fn, d); return fare; } continue; }
      if (d.t.k === 'void') err(`Una variabile non può essere void: «${d.nm}» non conterrebbe niente.`, d.tok);
      if (d.t.k === 'st' && d.t.size === null) err(`La struct «${d.t.tag}» non è mai stata descritta.`, d.tok);
      if (scope.v.has(d.nm)) err(`«${d.nm}» esiste già qui. Se volevi cambiarne il valore, scrivi solo ${d.nm} = …; senza ripetere il tipo.${toks[p - 2].v === ',' ? ' (Dentro un for, le tre parti si separano con ; e non con la virgola.)' : ''}`, d.tok);
      const g = !fun || s.sto === 'static', e = { k: 'var', t: d.t, g, off: 0 };
      const colloca = () => {
        if (e.t.size === null) err(`Quante celle ha «${d.nm}»? Scrivilo tra le parentesi quadre.`, d.tok);
        if (g) e.off = dato(e.t.size, e.t.al, 2);
        else { e.off = giu(fun.frame, e.t.al); fun.frame = e.off + e.t.size + 16; }
      };
      const dopo = d.t.size === null; if (!dopo) colloca();
      if (!dopo) scope.v.set(d.nm, e);
      const az = []; az.statico = g && !!fun; let ini = false;
      if (acc('=')) { ini = true; iniz(d.t, 0, az); }
      if (dopo) { colloca(); scope.v.set(d.nm, e); }
      const { off, t: { size } } = e, agg = d.t.k === 'arr' || d.t.k === 'st' && !(az.length === 1 && az[0][0] === 0 && toks[p - 1].v !== '}');
      if (g) { iniziali.push(() => { for (const [o, s, v] of az) s(off + o, v()); }); continue; }
      fare.push(() => {
        const a = fp + off, v = az.map(x => x[2]());
        S.fill(1, a, a + size);
        if (ini && agg) { M.fill(0, a, a + size); S.fill(2, a, a + size); }
        for (let i = 0; i < az.length; i++) az[i][1](a + az[i][0], v[i]);
      });
    } while (acc(','));
    if (is('[') || is('(')) err('Non capisco questa dichiarazione.');
    exp(';'); return fare;
  }
  function funzione(d) {
    const glob = (() => { let s = scope; while (s.up) s = s.up; return s; })();
    const e = glob.v.get(d.nm);
    if (e && e.k !== 'fn') err(`Il nome «${d.nm}» è già usato per un’altra cosa.`, d.tok);
    if (e && !same(e.fn.t, d.t)) err(`La funzione «${d.nm}» era stata annunciata con tipi diversi.`, d.tok);
    if (e) { e.fn.t = d.t; return; }
    const f = { nm: d.nm, t: d.t, a: 256 + F.length * 16, frame: 0, corpo: null, nat: NAT[d.nm] };
    F.push(f); glob.v.set(d.nm, { k: 'fn', fn: f });
  }
  function corpo(f, d) {
    if (f.corpo || f.nat) err(f.nat ? `«${f.nm}» esiste già nella libreria standard: scegli un altro nome.` : `La funzione «${f.nm}» è già stata scritta.`, d.tok);
    if (f.nm === 'main' && !same(f.t.ret, T.int)) err('main deve restituire un int: si scrive int main(void).', d.tok);
    fun = f; apri();
    f.ps = d.t.ps.map(q => {
      if (!q.nm) err(`Un parametro di «${f.nm}» non ha nome.`, d.tok);
      if (scope.v.has(q.nm)) err(`Due parametri si chiamano entrambi «${q.nm}».`, q.tok);
      const off = giu(f.frame, q.t.al); f.frame = off + q.t.size + 16;
      scope.v.set(q.nm, { k: 'var', t: q.t, off }); return { off, n: q.t.size, s: sto(q.t) };
    });
    f.corpo = () => { }; f.corpo = blocco(true);
    chiudi(); fun = null;
  }

  /* — istruzioni: ogni istruzione è una funzione che restituisce 0 = avanti, 1 = break, 2 = continue, 3 = return — */
  function passo(line, sc) {
    cur = line;
    if (++passi > maxPassi) throw rt('Il programma ha fatto milioni di passi senza finire. Forse un ciclo non si ferma mai: che cosa dovrebbe rendere falsa la sua condizione? Oppure rifà lo stesso lavoro troppe volte.');
    if (traccia) foto(line, sc);
  }
  const gancio = (tok, run) => { const sc = scope, l = tok.line; return () => { passo(l, sc); return run(); }; };
  function blocco(stesso) {
    graffe.push(exp('{')); if (!stesso) apri();
    const st = [];
    while (!is('}')) { if (tk().k === 'eof') exp('}'); st.push(istr()); }
    next(); graffe.pop(); if (!stesso) chiudi();
    const n = st.length;
    return () => { for (let i = 0; i < n; i++) { const r = st[i](); if (r) return r; } return 0; };
  }
  function condizione(tok) {
    exp('(', `dopo ${tok.v}`); const n = expr(); exp(')', `per chiudere la condizione di ${tok.v}`);
    if (n.asg) avv('Qui c’è un solo = : assegna un valore, non confronta. Per chiedere «è uguale?» servono due: ==', tok);
    return verita(n, tok);
  }
  const vuoto = (tok) => { if (is(';')) avv(`C’è un ; subito dopo ${tok.v} (…): il suo corpo è vuoto, e quello che segue non dipende da ${tok.v}.`, tok); };
  function istr() {
    const tok = tk();
    if (tok.k === 'op' && tok.v === '{') return blocco();
    if (tok.k === 'op' && tok.v === ';') { next(); return () => 0; }
    if (isTipo(tok) && !(tok.k === 'id' && toks[p + 1].v === ':')) { const f = dichiara(); return gancio(tok, () => { for (const x of f) x(); return 0; }); }
    if (tok.k === 'id' && toks[p + 1].k === 'id' && !cerca(tok.v)) {
      const s = simile(tok.v, [...TIPI]); err(`Non conosco «${tok.v}».${s ? ` Volevi scrivere «${s}»? In C maiuscole e minuscole contano.` : ' Se è un tipo, va descritto prima.'}`, tok);
    }
    if (tok.k === 'kw') switch (tok.v) {
      case 'if': {
        next(); const c = condizione(tok); vuoto(tok);
        const a = istr(); let b = null; if (acc('else')) b = istr();
        return gancio(tok, () => c() ? a() : b ? b() : 0);
      }
      case 'while': {
        next(); const c = condizione(tok); vuoto(tok); cicli++; const b = istr(); cicli--;
        const sc = scope, l = tok.line;
        return gancio(tok, () => { while (c()) { const r = b(); if (r === 1) break; if (r === 3) return 3; passo(l, sc); } return 0; });
      }
      case 'do': {
        next(); cicli++; const b = istr(); cicli--;
        const w = tk(); if (!acc('while')) exp('while'); const c = condizione(w); exp(';'); const sc = scope;
        return gancio(tok, () => { do { const r = b(); if (r === 1) break; if (r === 3) return 3; passo(w.line, sc); } while (c()); return 0; });
      }
      case 'for': {
        next(); exp('(', 'dopo for'); apri();
        let ini = null, c = null, inc = null;
        if (isTipo(tk())) ini = dichiara(); else if (!acc(';')) { const e = expr(); ini = [e.v]; pv(); }
        if (!is(';')) { const q = tk(), e = expr(); if (e.asg) avv('La condizione del for contiene un solo = : assegna, non confronta.', q); c = verita(e, q); } pv();
        if (!is(')')) inc = expr().v;
        exp(')', 'per chiudere il for'); vuoto(tok);
        cicli++; const b = istr(); cicli--;
        const sc = scope, l = tok.line; chiudi();
        return () => {
          passo(l, sc); if (ini) for (const x of ini) x();
          while (!c || c()) { const r = b(); if (r === 1) break; if (r === 3) return 3; passo(l, sc); if (inc) inc(); }
          return 0;
        };
      }
      case 'switch': {
        next(); exp('('); const e = pieno(expr(), tok); exp(')'); if (e.t.k !== 'int') err('switch funziona solo con numeri interi e caratteri.', tok);
        const g = exp('{'); graffe.push(g); apri(); scelte++;
        const st = [], casi = new Map(); let def = -1;
        while (!is('}')) {
          const q = tk(); if (q.k === 'eof') exp('}');
          if (acc('case')) { const v = costante('Il valore di un case'); exp(':', 'dopo il valore del case'); if (casi.has(v)) err(`Il case ${v} c’è già.`, q); casi.set(v, st.length); }
          else if (acc('default')) { exp(':', 'dopo default'); def = st.length; }
          else { if (!casi.size && def < 0) err('Dentro switch la prima cosa deve essere un case.', q); st.push(istr()); }
        }
        next(); graffe.pop(); scelte--; chiudi();
        const v = e.v;
        return gancio(tok, () => {
          const k = Number(v()); let i = casi.has(k) ? casi.get(k) : def; if (i < 0) return 0;
          for (; i < st.length; i++) { const r = st[i](); if (r === 1) return 0; if (r) return r; } return 0;
        });
      }
      case 'break': next(); if (!cicli && !scelte) err('break serve per uscire da un ciclo o da uno switch, e qui non ce n’è nessuno.', tok); exp(';'); return gancio(tok, () => 1);
      case 'continue': next(); if (!cicli) err('continue ha senso solo dentro un ciclo.', tok); exp(';'); return gancio(tok, () => 2);
      case 'return': {
        next(); const rt_ = fun.t.ret;
        if (is(';')) { next(); if (rt_.k !== 'void') err(`«${fun.nm}» ha promesso un ${nome(rt_)}: dopo return serve un valore.`, tok); return gancio(tok, () => 3); }
        const e = expr(); if (rt_.k === 'void') err(`«${fun.nm}» è void: non può restituire un valore.`, tok);
        const v = dai(e, rt_, tok); exp(';'); return gancio(tok, () => { ret = v(); return 3; });
      }
      case 'else': err('Questo else non ha un if a cui appartenere. Controlla se prima c’è un ; di troppo o se mancano le graffe { }.', tok);
      case 'case': case 'default': err(`«${tok.v}» può stare solo direttamente dentro uno switch.`, tok);
      case 'goto': err('goto esiste in C, ma qui non c’è: ogni salto si può scrivere con cicli e if.', tok);
    }
    const e = expr();
    if (!e.eff) avv(e.cmp ? 'Questa riga confronta due valori e butta via la risposta. Volevi assegnare? Allora serve un solo =' : 'Questa riga calcola qualcosa ma non ne fa niente.', tok);
    exp(';'); return gancio(tok, () => { e.v && e.v(); return 0; });
  }
  function pv() { if (!acc(';')) err('Dentro le parentesi del for ci sono tre parti separate da punto e virgola: for (inizio; condizione; passo).'); }

  /* — chiamate — */
  function invoca(f, vals, tipi) {
    if (f.nat) return f.nat(vals, tipi);
    const fpp = fp, base = sp, fine = giu(sp + f.frame, 16);
    if (fine > HEAP) throw rt(`Troppe chiamate una dentro l’altra: la pila è piena. «${f.nm}» richiama se stessa senza mai fermarsi?`);
    sp = fine; fp = base; frames.push({ f, fp, sc: null, line: 0 });
    f.ps.forEach((q, i) => { S.fill(1, fp + q.off, fp + q.off + q.n); q.s(fp + q.off, vals[i]); });
    ret = undefined;
    const r = f.corpo();
    if (r !== 3 && f.t.ret.k !== 'void') { if (f.nm === 'main') ret = 0; else throw rt(`«${f.nm}» è arrivata in fondo senza incontrare return: non sa che valore restituire.`); }
    S.fill(0, base, fine); sp = base; fp = fpp; frames.pop();
    return ret;
  }

  /* — fotografie della memoria, per l'esecuzione passo passo — */
  function descrivi(t, a, coda) {
    if (t.k === 'arr') {
      const m = Math.min(t.n, 64), c = []; for (let i = 0; i < m; i++) c.push(descrivi(t.of, a + i * t.of.size, coda));
      return { celle: c, altre: t.n - m };
    }
    if (t.k === 'st') return { campi: t.f.map(f => [f.nm, descrivi(f.t, a + f.off, coda)]) };
    for (let i = 0; i < t.size; i++) if (S[a + i] < 2 || S[a + i] > 3) return { x: '?' };
    const v = ld(t)(a);
    if (t.k === 'ptr') { if (t.to.k === 'fn') return { x: v ? (F[(v - 256) / 16] || { nm: '?' }).nm + '()' : 'NULL' }; coda.push([v, t.to]); return { p: v, x: v ? hx(v) : 'NULL' }; }
    if (t.size === 1 && !t.bool && !t.uns) return { x: v >= 32 && v < 127 ? `'${String.fromCharCode(v)}'` : v === 0 ? "'\\0'" : v === 10 ? "'\\n'" : String(v), n: v };
    return { x: t.k === 'flt' ? String(+v.toPrecision(t.size === 4 ? 7 : 12)) : String(v) };
  }
  function foto(line, sc) {
    const top = frames[frames.length - 1]; if (top) { top.sc = sc; top.line = line; }
    if (traccia.length >= maxTraccia) { res.troncata = true; return; }
    const coda = [], visti = new Set(), heap = [];
    const riga = (n, e, base) => { const a = base + e.off; return { n, a, size: e.t.size, t: nome(e.t), d: descrivi(e.t, a, coda) }; };
    const quadri = frames.map(q => {
      const vars = [], noti = new Set();
      for (let s = q.sc; s && s.up; s = s.up) {
        const qui = []; for (const [n, e] of s.v) if (e.k === 'var' && !noti.has(n) && (e.g || S[q.fp + e.off])) { noti.add(n); qui.push(riga(n, e, e.g ? 0 : q.fp)); }
        vars.unshift(...qui);
      }
      return { f: q.f.nm, line: q.line, vars };
    });
    const glob = []; for (const [n, e] of globale.v) if (e.k === 'var') glob.push(riga(n, e, 0));
    if (glob.length) quadri.unshift({ f: null, vars: glob });
    while (coda.length && heap.length < 40) {
      const [a, t] = coda.shift(), b = blocchi.get(a);
      if (!b || visti.has(a) || t.k === 'void' || !t.size) continue;
      visti.add(a); const q = Math.floor(b.n / t.size);
      heap.push({ a, size: b.n, vivo: b.vivo, d: !b.vivo ? { x: 'restituita con free' } : q > 1 ? descrivi(arr(t, q), a, coda) : q === 1 ? descrivi(t, a, coda) : { x: '?' } });
    }
    traccia.push({ line, quadri, heap, out: out.length });
  }

  /* — funzioni di libreria — */
  const scrivi = b => { for (const x of b) out.push(x); if (out.length > 2e5) throw rt('Il programma ha scritto troppo testo. Forse un ciclo non si ferma?'); };
  const by = s => Array.from(s, c => c.charCodeAt(0));
  function fisso(x, pr) {
    if (x >= 1e21) return BigInt(x).toString() + (pr ? '.' + '0'.repeat(pr) : '');
    // toFixed arrotonda i casi esattamente a metà verso l'alto, il C verso la cifra pari.
    const t = x.toFixed(Math.min(100, pr + 50)), d = t.indexOf('.'), q = t.slice(0, d + (pr ? 1 + pr : 0));
    return /^50*$/.test(t.slice(d + 1 + pr)) && '02468'.includes(q[q.length - 1]) ? q : x.toFixed(pr);
  }
  const espo = (x, pr) => x.toExponential(pr).replace(/e([-+])(\d)$/, 'e$10$2');
  function formatta(nm, v, ty, at) {
    const f = lat(v[at]), o = []; let n = at + 1, i = 0;
    const prendi = s => { if (n >= v.length) throw rt(`In ${nm} c’è «${s}» ma non gli corrisponde nessun valore: dopo il testo ne manca almeno uno.`); return n++; };
    while (i < f.length) {
      if (f[i] !== '%') { o.push(f.charCodeAt(i++)); continue; }
      const re = /%([-+ 0#]*)(\*|\d+)?(?:(\.)(\*|\d+)?)?(hh|h|ll|l|z|j|t)?([a-zA-Z%])/y; re.lastIndex = i;
      const m = re.exec(f); if (!m) throw rt(`In ${nm} c’è un % da solo. Per scrivere il simbolo di percento servono due: %%`);
      i = re.lastIndex; let [s, fl, w, pt, pr, len, c] = m;
      if (c === '%') { o.push(37); continue; }
      if (w === '*') { w = v[prendi(s)]; if (w < 0) { fl += '-'; w = -w; } } else w = +(w || 0);
      pr = pt ? pr === '*' ? v[prendi(s)] : +(pr || 0) : -1;
      const k = prendi(s), t = ty[k]; let x = v[k], seg = '', r;
      const no = giusto => { throw rt(`In ${nm} «${s}» non va bene per un valore di tipo ${nome(t)}${giusto ? `: usa ${giusto}` : ''}.`); };
      const adatto = t.k === 'flt' ? '%f' : t.k === 'ptr' ? (t.to.size === 1 && t.to.k === 'int' ? '%s' : '%p') : big(t) ? (t.uns ? '%zu' : '%ld') : '%d';
      if ('diuxXo'.includes(c)) {
        if (t.k !== 'int' || big(t) !== /^(l|ll|z|j|t)$/.test(len || '')) no(t.k === 'int' && !big(t) ? '%' + c : adatto);
        const bit = big(t) ? 64 : len === 'hh' ? 8 : len === 'h' ? 16 : 32; let b = BigInt(x);
        b = 'di'.includes(c) ? BigInt.asIntN(bit, b) : BigInt.asUintN(bit, b);
        if (b < 0n) { seg = '-'; b = -b; } else if ('di'.includes(c)) seg = fl.includes('+') ? '+' : fl.includes(' ') ? ' ' : '';
        r = b.toString('xX'.includes(c) ? 16 : c === 'o' ? 8 : 10); if (c === 'X') r = r.toUpperCase();
        if (pr >= 0) { r = r.padStart(pr, '0'); if (pr === 0 && b === 0n) r = ''; fl = fl.replace(/0/g, ''); }
        if (fl.includes('#') && b) seg = c === 'x' ? '0x' : c === 'X' ? '0X' : c === 'o' ? '0' : seg;
      } else if ('fFeEgG'.includes(c)) {
        if (t.k !== 'flt') no(adatto);
        if (x < 0 || Object.is(x, -0)) { seg = '-'; x = -x; } else seg = fl.includes('+') ? '+' : fl.includes(' ') ? ' ' : '';
        if (pr < 0) pr = 6;
        if (!Number.isFinite(x)) { r = Number.isNaN(x) ? 'nan' : 'inf'; fl = fl.replace(/0/g, ''); }
        else if ('fF'.includes(c)) r = fisso(x, pr);
        else if ('eE'.includes(c)) r = espo(x, pr);
        else { pr = pr || 1; const e = +x.toExponential(pr - 1).split('e')[1]; r = e < -4 || e >= pr ? espo(x, pr - 1) : fisso(x, pr - 1 - e); if (!fl.includes('#') && r.includes('.')) r = r.replace(/\.?0+(?=e|$)/, ''); }
        if ('EG'.includes(c)) r = r.toUpperCase();
      } else if (c === 'c') { if (t.k !== 'int' || big(t)) no(adatto); r = String.fromCharCode(x & 255); fl = fl.replace(/0/g, ''); }
      else if (c === 's') {
        if (t.k !== 'ptr' || t.to.k !== 'int' || t.to.size !== 1) no(adatto);
        if (!x) r = '(null)'; else { r = ''; for (let a = x, b; (pr < 0 || r.length < pr) && (b = rb(a++));) r += String.fromCharCode(b); } fl = fl.replace(/0/g, '');
      } else if (c === 'p') { if (t.k !== 'ptr') no(adatto); r = hx(x); }
      else throw rt(`${nm} non conosce «${s}». I più usati sono %d (intero), %f (decimale), %c (carattere), %s (testo).`);
      const manca = w - seg.length - r.length;
      if (manca > 0) { if (fl.includes('-')) r += ' '.repeat(manca); else if (fl.includes('0')) r = '0'.repeat(manca) + r; else seg = ' '.repeat(manca) + seg; }
      for (const b of by(seg + r)) o.push(b);
    }
    if (n < v.length) avv(`${nm} ha ricevuto più valori di quanti % ci sono nel testo: quelli in più vengono ignorati.`, { line: cur });
    return o;
  }
  function leggi(nm, testo, pos, v, ty, at) { // scanf: restituisce [quanti valori letti, nuova posizione]
    const f = lat(v[at]); let n = at + 1, i = 0, fatti = 0;
    const sp_ = () => { while (pos < testo.length && /\s/.test(testo[pos])) pos++; };
    while (i < f.length) {
      if (/\s/.test(f[i])) { sp_(); i++; continue; }
      if (f[i] !== '%') { if (testo[pos] !== f[i]) return [fatti || (pos >= testo.length ? -1 : 0), pos]; pos++; i++; continue; }
      const re = /%(\*)?(\d+)?(hh|h|ll|l|z)?(\[\^?\]?[^\]]*\]|[a-zA-Z%])/y; re.lastIndex = i;
      const m = re.exec(f); if (!m) throw rt(`In ${nm} c’è un % incompleto.`);
      i = re.lastIndex; const [s, salta, w, len, c] = m, max = w ? +w : 1e9;
      let t = null, a = 0;
      if (!salta) {
        if (n >= v.length) throw rt(`In ${nm} c’è «${s}» ma non hai detto in quale variabile mettere il valore.`);
        t = ty[n]; a = v[n++];
        if (t.k !== 'ptr') throw rt(`${nm} deve sapere DOVE scrivere il valore letto, cioè l’indirizzo della variabile. Metti una & davanti: &nome.`);
        t = t.to;
      }
      const no = () => { const g = t.k === 'flt' ? (t.size === 8 ? '%lf' : '%f') : t.k === 'int' ? (t.size === 1 ? '%c' : t.size === 2 ? '%hd' : t.size === 8 ? '%lld' : '%d') : null; throw rt(`In ${nm} «${s}» non va bene per riempire un ${nome(t)}${g ? `: usa ${g}` : ''}.`); };
      if (c !== 'c' && c[0] !== '[') sp_();
      if (pos >= testo.length) { if (testo === inp) res.fame = true; return [fatti || -1, pos]; }
      let r;
      if ('dixu'.includes(c)) {
        if (t && (t.k !== 'int' || t.size !== ({ hh: 1, h: 2, l: 8, ll: 8, z: 8 }[len] || 4))) no();
        r = (c === 'x' ? /[-+]?(?:0[xX])?[0-9a-fA-F]+/y : /[-+]?\d+/y); r.lastIndex = pos; r = r.exec(testo.slice(0, pos + max));
        if (!r) return [fatti, pos]; pos += r[0].length;
        if (t) { const neg = r[0][0] === '-', z = r[0].replace(/^[-+]/, ''), b = BigInt(c === 'x' ? '0x' + z.replace(/^0x/i, '') : z), g = cv(T.long, t), q = neg ? -b : b; sto(t)(a, g ? g(q) : q); }
      } else if ('feg'.includes(c)) {
        if (t && (t.k !== 'flt' || t.size !== (len === 'l' ? 8 : 4))) no();
        r = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y; r.lastIndex = pos; r = r.exec(testo.slice(0, pos + max));
        if (!r) return [fatti, pos]; pos += r[0].length; if (t) sto(t)(a, +r[0]);
      } else if (c === 's' || c[0] === '[') {
        if (t && (t.k !== 'int' || t.size !== 1)) no();
        r = c === 's' ? /\S+/y : new RegExp(c.replace(/\\/g, '\\\\') + '+', 'y'); r.lastIndex = pos; r = r.exec(testo.slice(0, pos + max));
        if (!r) return [fatti, pos]; pos += r[0].length; if (t) wstr(a, by(r[0]));
      } else if (c === 'c') {
        if (t && (t.k !== 'int' || t.size !== 1)) no(); if (t) wb(a, testo.charCodeAt(pos)); pos++;
      } else throw rt(`${nm} non conosce «${s}».`);
      if (t) fatti++;
    }
    return [fatti, pos];
  }
  const cmpb = (a, b, n, z) => { for (let i = 0; i < n; i++) { const x = rb(a + i), y = rb(b + i); if (x !== y) return x < y ? -1 : 1; if (z && !x) return 0; } return 0; };
  const libera = a => {
    if (!a) return; const b = blocchi.get(a);
    if (!b) throw rt('free accetta solo un indirizzo ottenuto da malloc, calloc o realloc, e questo non lo è.');
    if (!b.vivo) throw rt('Questa memoria era già stata restituita: free va chiamata una volta sola per ogni malloc.');
    b.vivo = false; S.fill(4, a, a + b.n);
  };
  const cls = r => ([c]) => c >= 0 && c < 128 && r.test(String.fromCharCode(c)) ? 1 : 0;
  const NAT = {
    __proto__: null,
    printf: (v, t) => { const b = formatta('printf', v, t, 0); scrivi(b); return b.length; },
    fprintf: (v, t) => { const b = formatta('fprintf', v, t, 1); scrivi(b); return b.length; },
    sprintf: (v, t) => { const b = formatta('sprintf', v, t, 1); wstr(v[0], b); return b.length; },
    snprintf: (v, t) => { const b = formatta('snprintf', v, t, 2), n = Number(v[1]); if (n) wstr(v[0], b.slice(0, n - 1)); return b.length; },
    scanf: (v, t) => { const r = leggi('scanf', inp, ip, v, t, 0); ip = r[1]; return r[0]; },
    sscanf: (v, t) => leggi('sscanf', lat(v[0]), 0, v, t, 1)[0],
    putchar: ([c]) => { scrivi([c & 255]); return c & 255; },
    getchar: () => { if (ip < inp.length) return inp.charCodeAt(ip++); res.fame = true; return -1; },
    puts: ([s]) => { scrivi([...cstr(s), 10]); return 1; },
    fgets: ([s, n]) => {
      if (ip >= inp.length) { res.fame = true; return 0; }
      let e = inp.indexOf('\n', ip); e = e < 0 ? inp.length : e + 1; e = Math.min(e, ip + n - 1);
      wstr(s, by(inp.slice(ip, e))); ip = e; return s;
    },
    fflush: () => 0,
    malloc: ([n]) => alloca(Number(n)),
    calloc: ([n, m]) => { const k = Number(n * m), a = alloca(k); if (a) { M.fill(0, a, a + k); S.fill(2, a, a + k); } return a; },
    realloc: ([q, n]) => {
      const b = q && blocchi.get(q); if (q && (!b || !b.vivo)) libera(q);
      const a = alloca(Number(n)); if (!a || !q) return a;
      const k = Math.min(b.n, Number(n)); M.copyWithin(a, q, q + k); S.copyWithin(a, q, q + k); libera(q); return a;
    },
    free: ([a]) => { libera(a); },
    abs: ([x]) => Math.abs(x) | 0,
    atoi: ([s]) => parseInt(lat(s), 10) | 0,
    atof: ([s]) => parseFloat(lat(s)) || 0,
    exit: ([n]) => { throw new Exit(n); },
    rand: () => { seme = Math.imul(seme, 1103515245) + 12345 >>> 0; return seme >>> 16 & 32767; },
    srand: ([s]) => { seme = s; },
    qsort: ([a, n, d, f]) => {
      n = Number(n); d = Number(d); const g = F[(f - 256) / 16], ty = [ptr(T.void), ptr(T.void)];
      const posti = Array.from({ length: n }, (_, i) => a + i * d).sort((x, y) => invoca(g, [x, y], ty));
      for (const z of [M, S]) { const copia = posti.map(x => z.slice(x, x + d)); copia.forEach((q, i) => z.set(q, a + i * d)); }
    },
    strlen: ([s]) => BigInt(cstr(s).length),
    strcpy: ([d, s]) => { wstr(d, cstr(s)); return d; },
    strncpy: ([d, s, n]) => { let f = false; for (let i = 0; i < Number(n); i++) { const b = f ? 0 : rb(s + i); if (!b) f = true; wb(d + i, b); } return d; },
    strcat: ([d, s]) => { wstr(d + cstr(d).length, cstr(s)); return d; },
    strcmp: ([a, b]) => cmpb(a, b, Infinity, true),
    strncmp: ([a, b, n]) => cmpb(a, b, Number(n), true),
    strchr: ([s, c]) => { for (; ; s++) { const b = rb(s); if (b === (c & 255)) return s; if (!b) return 0; } },
    strstr: ([s, t]) => { const i = lat(s).indexOf(lat(t)); return i < 0 ? 0 : s + i; },
    memset: ([a, c, n]) => { for (let i = 0; i < Number(n); i++) wb(a + i, c & 255); return a; },
    memcpy: ([d, s, n]) => { for (let i = 0; i < Number(n); i++) { ck(d + i, 1, 1); if (S[s + i] !== 1) ck(s + i, 1, 0); M[d + i] = M[s + i]; S[d + i] = S[s + i] === 1 ? 1 : 2; } return d; },
    memcmp: ([a, b, n]) => cmpb(a, b, Number(n), false),
    isdigit: cls(/[0-9]/), isalpha: cls(/[A-Za-z]/), isalnum: cls(/[A-Za-z0-9]/), isupper: cls(/[A-Z]/), islower: cls(/[a-z]/), isspace: cls(/[ \t\n\r\v\f]/), ispunct: cls(/[!-\/:-@\[-`{-~]/),
    toupper: ([c]) => c > 96 && c < 123 ? c - 32 : c, tolower: ([c]) => c > 64 && c < 91 ? c + 32 : c,
    pow: ([x, y]) => Math.pow(x, y), round: ([x]) => Math.sign(x) * Math.round(Math.abs(x)),
    time: ([a]) => { const n = BigInt(Math.floor(Date.now() / 1000)); if (a) sto(T.long)(a, n); return n; },
    assert: ([x]) => { if (!x) throw rt('assert fallita: una cosa che doveva essere sempre vera non lo è.'); },
  };
  for (const n of 'sqrt floor ceil sin cos tan exp log log10'.split(' ')) NAT[n] = ([x]) => Math[n](x);
  NAT.fabs = ([x]) => Math.abs(x);

  /* — via — */
  let globale;
  try {
    toks = lex(src, new Map());
    apri(); globale = scope;
    while (tk().k !== 'eof') {
      const t = tk(); cur = t.line;
      if (!isTipo(t)) {
        if (t.v === '}') err('C’è una graffa } di troppo: chiude qualcosa che era già chiuso.', t);
        if (t.k === 'id' && toks[p + 1].k === 'id') { const s = simile(t.v, [...TIPI]); err(`Non conosco il tipo «${t.v}».${s ? ` Volevi scrivere «${s}»? In C maiuscole e minuscole contano.` : ''}`, t); }
        if (t.v === ';') { next(); continue; }
        err(`«${mostra(t)}» è fuori da ogni funzione. Le istruzioni vanno tra le graffe { } di main o di un’altra funzione.`, t);
      }
      dichiara();
    }
    for (const f of F) if (f.usata && !f.corpo && !f.nat) err(`Hai annunciato la funzione «${f.nm}» ma non l’hai mai scritta.`, f.usata);
    const m = (globale.v.get('main') || {}).fn;
    if (!m || !m.corpo) err('Manca la funzione main: è da lì che parte ogni programma C. Si scrive int main(void) { … }', toks[0]);
    for (const f of iniziali) f();
    let args = [];
    if (m.t.ps.length) { const a = dato(10, 1, 2), v = dato(16, 8, 2); M.set(by('programma'), a); V.setUint32(v, a, true); args = [1, v]; }
    res.uscita = invoca(m, args, []);
  } catch (e) {
    if (e instanceof Exit) res.uscita = e.n;
    else if (e instanceof CErr) res.err = { msg: e.message, line: e.line, fase: e.fase };
    // shortcut: la profondità massima dipende dalla pila di JavaScript, circa mille chiamate annidate
    else if (e instanceof RangeError || e.name === 'InternalError') res.err = { msg: 'Troppe chiamate una dentro l’altra: la pila è piena. Una funzione richiama se stessa senza mai fermarsi?', line: cur, fase: 'esecuzione' };
    else throw e;
  }
  if (traccia && traccia.length) { const u = traccia[traccia.length - 1]; traccia.push({ ...u, line: res.err ? res.err.line : u.line, out: out.length, fine: true }); }
  if (!res.err) for (const b of blocchi.values()) if (b.vivo) res.perse += b.n;
  res.byte = out; res.passi = passi;
  res.out = dec8.decode(new Uint8Array(out));
  return res;
}

return { esegui, parole: KW, testo: b => dec8.decode(new Uint8Array(b)) };
})();
if (typeof module !== 'undefined') module.exports = C;
