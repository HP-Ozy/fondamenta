// Fondamenta — mappa, pagine e banco di lavoro.
'use strict';
const app = document.getElementById('app');

/* ───────── Progressi, salvati nel browser ───────── */
let stato = { fatti: {}, codice: {}, falliti: {}, libero: false };
try { stato = { ...stato, ...JSON.parse(localStorage.getItem('fondamenta')) }; } catch { }
function salva() {
  try { localStorage.setItem('fondamenta', JSON.stringify(stato)); } catch { document.getElementById('avviso').hidden = false; }
}
salva();

// La chiave è fatta con i nomi, non con i numeri: così aggiungere esercizi non sposta i progressi.
const TUTTI = TAPPE.flatMap((t, i) => t.es.map((e, j) => ({ t, e, i, j, id: `${t.nome}/${e.titolo}`, via: `#/${i}/${j + 1}` })));
const qui = () => TUTTI.find(x => !stato.fatti[x.id]);
const aperto = x => stato.libero || stato.fatti[x.id] || x === qui();
const entra = x => x.j ? x.via : `#/${x.i}`; // in uno strato nuovo si entra dalla sua pagina
const TENTATIVI = 3;
const TIPI_ES = {
  scrivi: ['{}', 'Scrivi un programma'], ripara: ['!', 'Ripara il programma'], ordina: ['≡', 'Rimetti in ordine le righe'],
  enigma: ['?', 'Enigma: prevedi il risultato'], sfida: ['★', 'Sfida dello strato'],
};
const tipo = e => TIPI_ES[e.sfida ? 'sfida' : e.tipo];

/* ───────── Piccoli attrezzi ───────── */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function h(tag, p, ...figli) {
  const e = document.createElement(tag);
  for (const k in p) if (p[k] != null) k in e ? e[k] = p[k] : e.setAttribute(k, p[k]);
  e.append(...figli.flat().filter(x => x != null && x !== false)); return e;
}
const riempi = (e, ...figli) => e.replaceChildren(...figli.flat().filter(x => x != null && x !== false));
const riga = s => s.split('@').map((x, i) => i % 2 ? `<code>${esc(x)}</code>` : esc(x).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')).join('');
function prosa(s) {
  return s.split('@@@').map((pezzo, i) => i % 2 ? `<pre class="riquadro">${esc(pezzo.replace(/^\n|\n$/g, ''))}</pre>`
    : pezzo.trim().split(/\n\n+/).filter(Boolean).map(b => b.startsWith('- ')
      ? `<ul>${b.split(/\n(?=- )/).map(r => `<li>${riga(r.slice(2))}</li>`).join('')}</ul>` : `<p>${riga(b)}</p>`).join('')).join('');
}
const blocco = (s, cls) => h('div', { className: cls || '', innerHTML: prosa(s) });
const colora = s => esc(s).replace(/(\/\/.*|\/\*[\s\S]*?\*\/)|(&quot;(?:\\.|(?!&quot;).)*?&quot;|'(?:\\.|[^'\\\n])+')|^([ \t]*#.*)|\b(\d[\w.]*)\b|\b([a-z_B]+)\b/gm,
  (m, c, t, p, n, k) => c ? `<span class="c">${c}</span>` : t ? `<span class="t">${t}</span>` : p ? `<span class="p">${p}</span>` : n ? `<span class="n">${n}</span>` : C.parole.has(k) ? `<span class="k">${k}</span>` : m);

/* ───────── Le trame degli strati, come nelle carte geologiche ───────── */
const tratto = (w, al, d) => [w, al, `<path d="${d}" fill="none" stroke="#17211f" stroke-width="1.3" stroke-linecap="round"/>`];
const punti = (w, al, c) => [w, al, c.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#17211f"/>`).join('')];
const TRAME = {
  prato: tratto(46, 34, 'M8 15l-3-7M8 15V5M8 15l3-7M31 31l-3-7M31 31V21M31 31l3-7'),
  humus: tratto(44, 30, 'M4 7q4-4 8 0M24 4q3 4 8 1M14 19q4 4 9 0M35 20q3-4 6 0M3 26h2M28 27h2M37 10h1'),
  sabbia: punti(26, 22, [[4, 5, 1.1], [15, 3, .8], [21, 12, 1.1], [9, 14, .8], [2, 19, .8], [16, 19, 1.1]]),
  ghiaia: tratto(54, 38, 'M5 9a6 4 0 1 0 12 0a6 4 0 1 0-12 0M30 6a4 3 0 1 0 8 0a4 3 0 1 0-8 0M20 26a7 5 0 1 0 14 0a7 5 0 1 0-14 0M43 20a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 30a3 2 0 1 0 6 0a3 2 0 1 0-6 0'),
  argilla: tratto(40, 20, 'M2 5h14M22 15h14'),
  arenaria: [36, 24, '<path d="M0 22h36" stroke="#17211f" stroke-width="1"/>' + punti(0, 0, [[5, 5, 1], [17, 9, 1], [29, 4, 1], [10, 15, 1], [24, 16, 1]])[2]],
  calcare: tratto(56, 36, 'M0 1h56M0 19h56M14 1v18M42 19v18'),
  marmo: tratto(70, 60, 'M0 12q18 10 34 2t36 6M10 60q8-20 26-26T70 22M48 0q4 8-2 16'),
  granito: tratto(48, 40, 'M8 6v8M4 10h8M31 9l5 5M36 9l-5 5M18 26v8M14 30h8M39 29l5 4M44 28l-4 6'),
  gneiss: tratto(60, 20, 'M0 6q15-8 30 0t30 0M0 15q15-8 30 0t30 0'),
  basalto: tratto(42, 24.25, 'M0 12.12h7l7-12.12h14l7 12.12h7M7 12.12l7 12.13h14l7-12.13'),
  gabbro: tratto(64, 54, 'M4 10l14-7 13 9-5 15-17 3zM31 12l19-7 11 12-9 14-26-4M9 30l-6 14 14 8 14-10-5-15M52 31l5 14-12 7-14-10'),
  peridotite: tratto(44, 38, 'M6 10l7-6 8 4-1 9-9 2zM28 28l7-6 7 4-1 8-8 1zM30 8h7M7 30h7'),
  ringwoodite: tratto(34, 34, 'M9 2l7 7-7 7-7-7zM26 19l7 7-7 7-7-7z'),
  bridgmanite: tratto(30, 30, 'M15 4l11 11-11 11-11-11zM15 0v4M15 26v4M0 15h4M26 15h4'),
  nucleo: tratto(80, 26, 'M0 7q10-9 20 0t20 0 20 0 20 0M12 20h12M50 20h18'),
  diamante: tratto(60, 46, 'M6 11l5-7h12l5 7-11 13zM6 11h22M13 11l4 13 4-13M38 34l4-5h9l4 5-8 10zM38 34h17'),
  granato: tratto(50, 44, 'M13 3l9 5v10l-9 5-9-5V8zM13 13l9-5M13 13L4 8M13 13v10M38 25l7 4v8l-7 4-7-4v-8z'),
  magma: tratto(64, 40, 'M0 10c9-9 14 8 24 1s14-8 22 0 12 3 18-1M8 28c7-7 12 5 20 0s10-4 14 0M50 30a4 3 0 1 0 8 0a4 3 0 1 0-8 0'),
  camino: tratto(54, 48, 'M14 48V30L5 20V8M14 30l10-9V4M24 21l8 8v10M41 10V0M41 10l7 8M41 48V38l8-8'),
  pomice: tratto(58, 46, 'M4 14a9 9 0 1 0 18 0a9 9 0 1 0-18 0M9 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0M30 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M34 30a11 11 0 1 0 22 0a11 11 0 1 0-22 0M41 32a4 4 0 1 0 8 0a4 4 0 1 0-8 0M16 36a5 5 0 1 0 10 0a5 5 0 1 0-10 0'),
  ossidiana: tratto(70, 52, 'M4 34A30 30 0 0 1 38 6M11 36A22 22 0 0 1 36 15M19 37A13 13 0 0 1 34 24M46 48a18 18 0 0 1 20-16M53 49a10 10 0 0 1 12-9'),
  isola: tratto(62, 44, 'M4 18l9-12 9 12zM10 10l3 2 3-2M38 40l8-10 8 10zM36 8q5-5 9 0M45 8q4-5 9 0M45 8v8'),
  corallo: tratto(52, 46, 'M14 34V20M14 26l-7-7v-7M14 22l7-7V6M7 15l-4-4M21 11l4-4M40 46V34M40 39l-6-6v-5M40 36l6-6v-6'),
  laguna: tratto(60, 34, 'M4 8q5-5 10 0t10 0M34 14q4-4 8 0t8 0M14 26q5-5 10 0t10 0'),
  arcipelago: tratto(76, 44, 'M6 12a8 4 0 1 0 16 0a8 4 0 1 0-16 0M46 30a10 5 0 1 0 20 0a10 5 0 1 0-20 0M27 14l3 2M34 18l3 2M41 22l3 2M14 36a4 2 0 1 0 8 0a4 2 0 1 0-8 0'),
  faro: tratto(48, 48, 'M16 4v6M16 22v6M4 16h6M22 16h6M8 8l4 4M20 20l4 4M24 8l-4 4M12 20l-4 4M40 36v3M40 43v3M35 41h3M42 41h3'),
};
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(TRAME).map(([k, [w, al, d]]) =>
  `<pattern id="t-${k}" width="${w}" height="${al}" patternUnits="userSpaceOnUse"><g opacity=".34">${d}</g></pattern>`).join('')}</defs></svg>`);

/* ───────── Mappa ───────── */
// Quello che sta in superficie: programmi famosi scritti in C (Python: il suo interprete principale).
const SOPRA = [['Linux', 74, 190], ['Python', 64, 128], ['SQLite', 60, 92], ['Windows', 82, 160], ['Git', 48, 110], ['nginx', 58, 76]];
// Dall'altra parte del mondo le case pendono dal terreno, e si accendono quando superi la sfida di quello strato.
const SOTTO = [['Dizionario', 88, 112, 'Granato'], ['Correttore', 90, 150, 'Pomice'], ['malloc', 60, 84, 'Isola'], ['Database', 80, 178, 'Laguna'], ['Cache', 56, 100, 'Arcipelago'], ['Linguaggio', 92, 196, 'Faro']];
const costruito = ([, , , strato]) => TUTTI.some(x => x.t.nome === strato && x.e.sfida && stato.fatti[x.id]);
function citta(case_, giu) {
  let x = 14, s = '';
  for (const casa of case_) {
    const [n, w, al] = casa, y = giu ? 0 : 220 - al, buio = giu && !costruito(casa);
    s += `<rect x="${x}" y="${y}" width="${w}" height="${al}" fill="${buio ? '#e1edf1' : '#fff'}" stroke="#17211f" stroke-width="2"${buio ? ' stroke-dasharray="5 5"' : ''}/>`;
    for (let r = y + (giu ? 12 : 34); r < (giu ? al - 42 : 204); r += 17) for (let c = x + 9; c < x + w - 10; c += 13) s += `<rect x="${c}" y="${r}" width="6" height="8" fill="${buio || (giu ? (r * 7 + c * 3) % 5 === 0 : (r * 7 + c * 3) % 5) ? '#c4d3d6' : '#ffe14a'}"/>`;
    s += `<text x="${x + w / 2}" y="${giu ? al - 13 : y + 21}" text-anchor="middle" font-family="Bahnschrift,'DIN Alternate',sans-serif" font-size="16" font-weight="600" fill="#17211f">${n}</text>`;
    x += w + 10;
  }
  return `<svg class="citta" viewBox="0 0 ${x + 4} 220" role="img" aria-label="${giu ? `Edifici dall’altra parte del mondo: ${case_.map(q => `${q[0]}, ${costruito(q) ? 'costruito' : 'da costruire'}`).join('; ')}.` : 'Edifici in superficie: Linux, Python, SQLite, Windows, Git, nginx. Sono tutti costruiti sul C.'}">${s}</svg>`;
}

function geometria(W) {
  const largo = W >= 760, pad = Math.max(largo ? 56 : 38, (W - 1180) / 2);
  const xs = largo ? pad + 340 : 62, xd = W - (largo ? pad + 30 : 44), perRiga = Math.max(3, Math.floor((xd - xs) / 54) + 1);
  const nodi = [], bande = []; let y = 0, verso = 1;
  TAPPE.forEach((t, i) => {
    const n = t.es.length, righe = Math.ceil(n / perRiga), su = largo ? 0 : 168;
    const al = Math.max(largo ? 216 : 0, su + righe * 70 + 52);
    const y0 = y + su + (al - su - (righe - 1) * 70) / 2;
    for (let r = 0, k = 0; r < righe; r++, verso = -verso) {
      const q = Math.min(Math.ceil(n / righe), n - k);
      for (let c = 0; c < q; c++, k++) {
        const f = q === 1 ? .5 : c / (q - 1), p = verso > 0 ? f : 1 - f;
        nodi.push({ x: xs + p * (xd - xs), y: y0 + r * 70 + Math.sin((k + i) * 2.3) * 9 });
      }
    }
    bande.push({ t, i, y, al, x: pad, ty: largo ? y + al / 2 : y + 22, largo }); y += al;
  });
  return { nodi, bande, H: y };
}
const onda = (x, i) => Math.sin(x / 97 + i * 2.1) * 5 + Math.sin(x / 41 + i) * 2.5;

function mappa() {
  const W = document.documentElement.clientWidth, { nodi, bande, H } = geometria(W), ora = qui();
  const k = ora ? TUTTI.indexOf(ora) : TUTTI.length - 1, n = TUTTI.filter(x => stato.fatti[x.id]).length;
  const bordo = (i, y) => { let s = ''; for (let x = 0; x <= W + 24; x += 24) s += `L${x} ${(y + (i ? onda(x, i) : 0)).toFixed(1)}`; return s; };
  let g = '';
  bande.forEach(({ t, i, y, al }) => {
    const lontano = ora && i > ora.i && !stato.libero, d = `M0 ${y + al + 12}${bordo(i, y)}L${W + 24} ${y + al + 12}Z`;
    g += `<path d="${d}" fill="${t.colore}"/><path d="${d}" fill="url(#t-${t.trama})"/>${lontano ? `<path d="${d}" fill="#fbfcfa" opacity=".4"/>` : ''}<path d="M0 ${y}${bordo(i, y)}" fill="none" stroke="#17211f" stroke-width="2"/>`;
  });
  // La galleria: una curva morbida che passa per tutti i punti, scavata solo fin dove sei arrivato.
  const P0 = [{ x: nodi[0].x, y: -30 }, ...nodi], tratti = [];
  for (let i = 0; i < P0.length - 1; i++) {
    const a = P0[i - 1] || P0[i], b = P0[i], c = P0[i + 1], d = P0[i + 2] || c;
    tratti.push(`C${(b.x + (c.x - a.x) / 6).toFixed(1)} ${(b.y + (c.y - a.y) / 6).toFixed(1)} ${(c.x - (d.x - b.x) / 6).toFixed(1)} ${(c.y - (d.y - b.y) / 6).toFixed(1)} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`);
  }
  const via = q => `M${P0[0].x} ${P0[0].y}${tratti.slice(0, q).join('')}`;
  g += `<path d="${via(tratti.length)}" fill="none" stroke="#17211f" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" opacity=".7"/>
    <path d="${via(k + 1)}" fill="none" stroke="#17211f" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>`;
  TUTTI.forEach((x, i) => {
    const { x: cx, y: cy } = nodi[i], fatto = stato.fatti[x.id], io = x === ora, ok = aperto(x), r = x.e.sfida ? 19 : 15;
    const nome = `${x.i}.${x.j + 1} ${x.e.titolo}. ${tipo(x.e)[1]}. ${fatto ? 'Superato' : ok ? 'Da fare' : 'Ancora chiuso'}`;
    const forma = x.e.sfida ? `<path class="f" d="M${[0, 1, 2, 3, 4, 5, 6, 7].map(a => { const z = (a + .5) * Math.PI / 4; return `${(cx + r * Math.cos(z)).toFixed(1)} ${(cy + r * Math.sin(z)).toFixed(1)}`; }).join('L')}Z"/>` : `<circle class="f" cx="${cx}" cy="${cy}" r="${r}"/>`;
    const dentro = `<title>${esc(nome)}</title>${io ? `<circle class="alone" cx="${cx}" cy="${cy}" r="${r}"/>` : ''}${forma}<text x="${cx}" y="${cy}">${tipo(x.e)[0]}</text>`;
    g += ok ? `<a class="nodo${io ? ' qui' : ''}" href="${x.via}" aria-label="${esc(nome)}">${dentro}</a>` : `<g class="nodo chiuso">${dentro}</g>`;
  });
  const testi = bande.map(({ t, i, x, ty, largo }) => {
    const f = t.es.filter(e => stato.fatti[`${t.nome}/${e.titolo}`]).length, lontano = ora && i > ora.i && !stato.libero;
    return `<div class="strato${lontano ? ' lontano' : ''}" style="left:${x}px;top:${ty}px;background:${lontano ? `color-mix(in srgb, ${t.colore} 60%, #fbfcfa)` : t.colore}${largo ? ';transform:translateY(-50%)' : ''}"><h2><a href="#/${i}">${i}. ${t.nome}</a></h2><p>${esc(t.tema)}</p><p class="comandi">Comandi ${riga(t.comandi)}</p><p class="conto">${f === t.es.length ? `Reperto trovato: <a href="#/${i}">${esc(t.reperto.titolo)}</a>` : `${f} di ${t.es.length}`}</p></div>`;
  }).join('');
  // La scala a lato, come nelle colonne dei geologi: più è scura, più sei vicino al chip.
  const scala = ZONE.map(([nome], z) => {
    const q = bande.filter(b => b.t.zona === z), su = q[0].y, giu = q[q.length - 1].y + q[q.length - 1].al;
    return `<div class="zona" style="top:${su}px;height:${giu - su}px;--z:${z < 5 ? z : 8 - z}"><span>${z + 1}. ${nome}</span></div>`;
  }).join('');
  const b = ora && nodi[k], quota = b && (b.x > W - 160 ? 85 : b.x < 160 ? 15 : 50);

  app.innerHTML = `<header class="cima"><div class="detto"><h1>Fondamenta</h1>
    <p>Tutto quello che vedi in superficie poggia su una lingua nata nel 1972: il C. Questo è lo scavo per riscoprirla, anche se non hai mai scritto un programma in vita tua.</p>
    <p>${TAPPE.length} strati, ${TUTTI.length} prove. Scendi fino al centro della Terra smontando il computer, dal primo ordine alla corrente. Poi risali dall’altra parte e con quello che sai costruisci: algoritmi, sistemi, un linguaggio tutto tuo. Non serve nessuna connessione.</p>
    <div class="fila">${ora ? `<a class="tasto forte" href="${entra(ora)}">${n ? `Continua: ${esc(ora.e.titolo)}` : 'Comincia a scavare'}</a>` : `<a class="tasto forte" href="#/${TAPPE.length - 1}">Sei dall’altra parte del mondo</a>`}<a class="tasto" href="#/officina">Officina libera</a></div>
    <ul class="legenda">${Object.entries({ scrivi: 'scrivi', enigma: 'enigma', ripara: 'ripara', ordina: 'riordina', sfida: 'sfida finale' }).map(([a, d]) => `<li><b>${TIPI_ES[a][0]}</b>${d}</li>`).join('')}</ul></div>${citta(SOPRA)}</header>
    <main class="mappa" style="height:${H}px"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>${scala}${testi}${b ? `<div class="bandiera" style="left:${b.x}px;top:${b.y + (bande[0].largo ? -30 : 30)}px;transform:translate(-${quota}%,${bande[0].largo ? '-100%' : '0'})">${esc(ora.e.titolo)}</div>` : ''}</main>
    <section class="cima arrivo">${citta(SOTTO, true)}<div class="detto"><h2>Dall’altra parte</h2><p>Gli edifici da cui sei partito li hanno costruiti altri. Questi li costruisci tu: si accendono con le sfide della risalita. Finora ${SOTTO.filter(costruito).length} su ${SOTTO.length}.</p></div></section>
    <footer class="fondo"><p>${n} prove superate su ${TUTTI.length}. I progressi restano in questo browser, su questo computer.</p><div class="fila"><button id="libero">${stato.libero ? 'Torna al percorso a tappe' : 'Apri tutti gli strati'}</button></div></footer>`;
  document.getElementById('libero').onclick = () => { const y = scrollY; stato.libero = !stato.libero; salva(); mappa(); scrollTo(0, y); };
  mappa.W = W;
  return b && n ? app.querySelector('.mappa').offsetTop + b.y - innerHeight / 2 : 0;
}

/* ───────── Banco di lavoro ───────── */
function editor(codice, cambia) {
  const num = h('pre', { className: 'num', 'aria-hidden': 'true' }), luce = h('pre', { 'aria-hidden': 'true' });
  const ta = h('textarea', { spellcheck: false, 'aria-label': 'Codice C. Tab inserisce spazi; premi Esc e poi Tab per uscire.', autocapitalize: 'off', autocomplete: 'off', wrap: 'off' });
  const carta = h('div', { className: 'carta' }, luce, ta);
  const el = h('div', { className: 'ed' }, num, carta);
  const disegna = () => { luce.innerHTML = colora(ta.value) + '\n'; num.textContent = ta.value.split('\n').map((_, i) => i + 1).join('\n'); };
  const segna = (r, cls) => { carta.querySelectorAll('.segno').forEach(x => x.remove()); if (r) carta.prepend(h('div', { className: 'segno ' + (cls || ''), style: `--r:${r}` })); };
  // execCommand conserva l'«annulla»; se un giorno non ci fosse più, si scrive direttamente.
  const metti = s => { if (!document.execCommand || !document.execCommand('insertText', false, s)) { ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } };
  let esci = false;
  ta.addEventListener('input', () => { disegna(); segna(); cambia && cambia(ta.value); });
  ta.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { esci = true; return; }
    const prima = ta.value.slice(0, ta.selectionStart), inizio = prima.slice(prima.lastIndexOf('\n') + 1);
    if (ev.key === 'Tab' && !esci && !ev.shiftKey) { ev.preventDefault(); metti(' '.repeat(4 - inizio.length % 4)); }
    else if (ev.key === 'Enter' && !ev.ctrlKey && !ev.metaKey) { ev.preventDefault(); metti('\n' + inizio.match(/^ */)[0] + (/\{\s*$/.test(inizio) ? '    ' : '')); }
    else if (ev.key === '}' && /^ {4,}$/.test(inizio) && ta.selectionStart === ta.selectionEnd) { ev.preventDefault(); ta.setSelectionRange(ta.selectionStart - 4, ta.selectionStart); metti('}'); }
    if (ev.key !== 'Shift') esci = false;
  });
  ta.value = codice.trimEnd(); disegna();
  return { el, ta, segna, scrivi: s => { ta.value = s.trimEnd(); disegna(); segna(); cambia && cambia(s); } };
}

function banco({ codice, input = '', iniziale, cambia, extra = [] }) {
  const ed = editor(codice, s => { aggiorna(); cambia && cambia(s); });
  const inp = h('textarea', { rows: Math.min(6, input.split('\n').length + 1), spellcheck: false, value: input });
  const lab = h('label', { className: 'ingresso' }, 'Ingresso', inp), sotto = h('div', { className: 'banco', 'aria-live': 'polite' });
  const aggiorna = () => { lab.hidden = !/scanf|getchar|fgets/.test(ed.ta.value); };
  const esegui = () => { const r = C.esegui(ed.ta.value, { input: inp.value }); sotto.replaceChildren(...resoconto(r, inp.value)); ed.segna(r.err && r.err.line, 'err'); };
  const el = h('div', { className: 'banco' }, ed.el, lab,
    h('div', { className: 'fila' }, ...extra,
      h('button', { onclick: esegui, title: 'Ctrl+Invio' }, 'Esegui'),
      h('button', { onclick: () => sotto.replaceChildren(passoPasso(ed, inp.value)) }, 'Passo passo'),
      iniziale != null && h('button', { onclick: () => { if (ed.ta.value === iniziale.trimEnd() || confirm('Vuoi buttare via quello che hai scritto e ripartire dal codice iniziale?')) { ed.scrivi(iniziale); sotto.replaceChildren(); } } }, 'Ricomincia')), sotto);
  el.addEventListener('keydown', ev => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); esegui(); } });
  aggiorna();
  return { el, ed, sotto };
}

const nota = (cls, ...righe) => h('div', { className: 'nota ' + cls }, righe.map(r => h('p', {}, r)));
const guasto = r => nota('err', `Riga ${r.err.line}. ${r.err.msg}`);
function resoconto(r, input) {
  const o = [], prima = r.err && r.err.fase !== 'esecuzione';
  if (!prima) o.push(r.out ? h('pre', { className: 'uscita' }, r.out) : h('p', { className: 'uscita vuota' }, 'Il programma non ha scritto niente.'));
  if (r.err) o.push(guasto(r));
  if (r.avvisi.length) o.push(nota('', ...r.avvisi.map(a => `Attenzione, riga ${a.line}. ${a.msg}`)));
  if (r.fame && !input.trim()) o.push(nota('', 'Il programma voleva leggere dei dati, ma il riquadro Ingresso è vuoto.'));
  if (r.perse) o.push(nota('', `Alla fine restano ${r.perse} byte presi con malloc e mai restituiti con free.`));
  return o;
}

function passoPasso(ed, input) {
  const r = C.esegui(ed.ta.value, { input, traccia: true }), T = r.traccia;
  if (!T.length) { ed.segna(r.err && r.err.line, 'err'); return h('div', { className: 'banco' }, resoconto(r, input)); }
  const righe = ed.ta.value.split('\n'), cosa = h('output'), mem = h('div'), out = h('pre', { className: 'uscita' }), coda = h('div');
  const cur = h('input', { type: 'range', min: 0, max: T.length - 1, value: 0, 'aria-label': 'Passo del programma' });
  const indietro = h('button', { onclick: () => vai(+cur.value - 1), 'aria-label': 'Passo indietro' }, '◀'), avanti = h('button', { onclick: () => vai(+cur.value + 1) }, 'Avanti ▶');
  const vai = k => {
    cur.value = k = Math.max(0, Math.min(T.length - 1, k)); const s = T[k];
    cosa.textContent = s.fine ? (r.err ? `Passo ${k + 1} di ${T.length}: fermo alla riga ${s.line} per un errore. ` : r.troncata ? `Mostro solo i primi ${T.length} passi: il programma è più lungo.` : `Passo ${k + 1} di ${T.length}: programma finito.`) : `Passo ${k + 1} di ${T.length}: sta per eseguire la riga ${s.line}. `;
    if (!s.fine || r.err) cosa.append(h('code', {}, righe[s.line - 1].trim()));
    ed.segna(s.line, s.fine && r.err ? 'err' : '');
    mem.replaceChildren(...memoria(s, T[k - 1])); const t = C.testo(r.byte.slice(0, s.out)); out.textContent = t; out.hidden = !t;
    coda.replaceChildren(...(s.fine && r.err ? [guasto(r)] : [])); indietro.disabled = !k; avanti.disabled = k === T.length - 1;
  };
  cur.oninput = () => vai(+cur.value); vai(0);
  return h('div', { className: 'passi' }, h('div', { className: 'fila' }, indietro, avanti, cur), cosa, mem, out, coda);
}

// Disegna una fotografia della memoria; evidenzia quello che è cambiato rispetto al passo prima.
function memoria(s, prima) {
  const vars = s.quadri.flatMap(q => q.vars), vecchi = new Map(), blocchi = new Map(s.heap.map((b, i) => [b.a, i + 1]));
  if (prima) { for (const q of prima.quadri) for (const v of q.vars) vecchi.set(v.a, JSON.stringify(v.d)); for (const b of prima.heap) vecchi.set(b.a, JSON.stringify(b.d)); }
  const dove = p => {
    if (blocchi.has(p)) return `blocco ${blocchi.get(p)}`;
    for (const x of [...vars, ...s.heap]) if (p >= x.a && p < x.a + x.size) {
      const nome = x.n || `blocco ${blocchi.get(x.a)}`, c = x.d.celle;
      return c ? `${nome}[${Math.floor((p - x.a) / (x.size / (c.length + x.d.altre)))}]` : nome;
    }
    return null;
  };
  const valore = d => {
    if (d.celle) return h('div', { className: 'val' }, d.celle.map((c, i) => h('span', { className: 'cas' }, h('small', {}, String(i)), dentro(c))), d.altre > 0 && `… altre ${d.altre}`);
    return h('div', { className: 'val' }, h('span', { className: 'cas' }, dentro(d)));
  };
  const dentro = d => {
    if (d.campi) return h('span', { className: 'campi' }, d.campi.map(([n, x]) => h('span', {}, `${n}: `, h('b', {}, dentro(x)))));
    if (d.celle) return h('span', {}, d.celle.map((c, i) => [i ? ' ' : '', dentro(c)]).flat());
    if (d.p) { const x = dove(d.p); return h('span', { title: d.x }, x ? `→ ${x}` : `→ ${d.x}`); }
    return d.n != null && d.x !== String(d.n) ? h('span', { title: `codice ${d.n}` }, d.x) : d.x;
  };
  const una = (n, t, x) => h('div', { className: 'var' + (prima && vecchi.get(x.a) !== JSON.stringify(x.d) ? ' cambiata' : '') }, h('div', {}, n, h('small', {}, t)), valore(x.d));
  const o = s.quadri.map((q, i) => h('section', { className: 'quadro' + (i < s.quadri.length - 1 && q.f ? ' ferma' : '') },
    h('h3', {}, q.f ? `${q.f}()${i < s.quadri.length - 1 ? ` in attesa alla riga ${q.line}` : ''}` : 'Variabili globali'),
    q.vars.length ? q.vars.map(v => una(v.n, v.t, v)) : h('p', { className: 'vuoto' }, 'Nessuna variabile, per ora.')));
  if (s.heap.length) o.push(h('section', { className: 'quadro heap' }, h('h3', {}, 'Heap: memoria presa con malloc'), s.heap.map((b, i) => una(`blocco ${i + 1}`, `${b.size} byte`, b))));
  return o;
}

/* ───────── Pagina di un esercizio ───────── */
const testa = (t, ...voci) => h('header', { className: 'testa', innerHTML: t ? `<svg aria-hidden="true"><rect width="100%" height="100%" fill="url(#t-${t.trama})"/></svg>` : '' },
  h('nav', { 'aria-label': 'Percorso' }, h('a', { href: '#/' }, 'Mappa'), ...voci));

function esercizio(x) {
  const { t, e, i, j, id } = x, k = TUTTI.indexOf(x), prec = TUTTI[k - 1], succ = TUTTI[k + 1];
  const esito = h('div', { 'aria-live': 'polite' }), soluzione = h('div'), lavoro = h('div', { className: 'banco' });

  const mostraSoluzione = () => {
    const f = stato.falliti[id] || 0;
    if (stato.fatti[id] || f >= TENTATIVI) {
      const s = e.tipo === 'enigma' ? h('pre', { className: 'riquadro' }, rispostaGiusta(e).trimEnd()) : h('pre', { className: 'riquadro', innerHTML: colora(e.sol.trimEnd()) });
      soluzione.replaceChildren(h('details', {}, h('summary', {}, 'Soluzione'), h('div', {}, s)));
    } else soluzione.replaceChildren(h('p', { className: 'piano' }, `La soluzione si apre dopo ${TENTATIVI} tentativi sbagliati${f ? ` (finora ${f})` : ''}.`));
  };
  const bravo = () => {
    stato.fatti[id] = 1; salva(); mostraSoluzione();
    esito.className = 'esito bene';
    riempi(esito, h('h2', {}, e.sfida ? 'Strato superato' : 'Superato'), e.spiega && blocco(e.spiega), e.sfida && reperto(t), e.sfida && t.epilogo && blocco(t.epilogo),
      h('div', { className: 'fila' }, succ ? h('a', { className: 'tasto forte', href: entra(succ) }, e.sfida ? `${succ.t.zona > 4 ? 'Sali' : 'Scendi'}: ${succ.t.nome}` : `Avanti: ${succ.e.titolo}`) : null, h('a', { className: 'tasto', href: '#/' }, 'Mappa')));
    esito.scrollIntoView({ block: 'nearest' });
  };
  const peccato = (...figli) => {
    if (!stato.fatti[id]) { stato.falliti[id] = (stato.falliti[id] || 0) + 1; salva(); } mostraSoluzione();
    esito.className = 'esito male'; esito.replaceChildren(...figli); esito.scrollIntoView({ block: 'nearest' });
  };
  const riquadro = (tit, s) => h('div', {}, h('h3', {}, tit), h('pre', { className: 'riquadro' }, s.replace(/\n$/, '')));
  const controlla = (codice, segna) => {
    const v = verifica(e, codice); segna(null);
    if (v.ok) return bravo();
    const p = v.prove[v.prove.length - 1], n = v.prove.length;
    if (v.nota) return peccato(h('h2', {}, 'Quasi'), h('p', {}, v.nota));
    if (p.r.err) segna(p.r.err.line);
    if (p.r.err && p.r.err.fase !== 'esecuzione') return peccato(h('h2', {}, 'Non si può ancora eseguire'), h('p', {}, `Riga ${p.r.err.line}. ${p.r.err.msg}`));
    const nudo = s => s.replace(/\s+/g, ''), a = nudo(p.r.out), b = nudo(p.atteso);
    peccato(h('h2', {}, v.totale > 1 ? `Si ferma alla prova ${n} di ${v.totale}` : 'Non ancora'),
      p.r.err ? h('p', {}, `Riga ${p.r.err.line}. ${p.r.err.msg}`) : h('p', {}, a === b ? 'Il testo è giusto, ma gli spazi o gli a capo no.' : a.toLowerCase() === b.toLowerCase() ? 'Cambiano solo maiuscole e minuscole: contano anche quelle.' : 'Il programma funziona, ma scrive una cosa diversa da quella richiesta.'),
      h('div', { className: 'confronto' }, p.input ? riquadro('Ingresso', p.input) : '', riquadro('Deve scrivere', p.atteso), riquadro('Il tuo scrive', p.r.out)),
      ...p.r.avvisi.map(q => h('p', {}, `Attenzione, riga ${q.line}. ${q.msg}`)));
  };

  if (e.tipo === 'enigma') {
    const libera = () => { if (e.codice) lavoro.replaceChildren(banco({ codice: e.codice, iniziale: e.codice }).el, esito); };
    const ta = h('textarea', { className: 'risposta', rows: 5, spellcheck: false, 'aria-label': 'La tua risposta', autocapitalize: 'off' });
    const prova = () => { if (!ta.value.trim()) return ta.focus(); if (indovinato(e, ta.value)) { libera(); bravo(); } else peccato(h('h2', {}, 'Non è così'), h('p', {}, 'Ripercorri il programma una riga alla volta, scrivendo su carta quanto vale ogni variabile.')); };
    ta.addEventListener('keydown', ev => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) prova(); });
    if (stato.fatti[id]) libera();
    if (!stato.fatti[id] || !e.codice) {
      if (e.codice) { const f = editor(e.codice); f.ta.readOnly = true; lavoro.append(f.el); }
      lavoro.append(h('label', { className: 'ingresso' }, e.codice ? 'Che cosa scrive?' : 'La tua risposta', ta), h('div', { className: 'fila' }, h('button', { className: 'forte', onclick: prova }, 'Rispondi')));
    }
  } else if (e.tipo === 'ordina') lavoro.append(riordina(e, id, controlla));
  else {
    const vuoto = M``.replace(/\{\n\s*\n/, '{\n    \n'), iniziale = e.codice || vuoto;
    const b = banco({ codice: stato.codice[id] ?? iniziale, iniziale, input: (e.prove || [''])[0], cambia: s => { stato.codice[id] = s; salva(); },
      extra: [h('button', { className: 'forte', onclick: () => { b.sotto.replaceChildren(); controlla(b.ed.ta.value, r => b.ed.segna(r, 'err')); } }, 'Verifica')] });
    lavoro.append(b.el);
  }
  lavoro.append(esito); mostraSoluzione();

  const atteso = e.tipo !== 'enigma' && e.prove && e.prove[0] ? [h('h2', {}, 'Esempio'), h('div', { className: 'confronto' }, riquadro('Se entra', e.prove[0]), riquadro('deve uscire', C.esegui(e.sol, { input: e.prove[0] }).out))] : [];
  app.replaceChildren(testa(t, h('a', { href: `#/${i}` }, `${i}. ${t.nome}`), h('span', {}, `${j + 1} di ${t.es.length}`), h('span', { className: 'spazio' }),
    ...(prec ? [h('a', { href: prec.via }, '← Indietro')] : []), ...(succ && aperto(succ) ? [h('a', { href: entra(succ) }, 'Avanti →')] : [])),
    h('main', { className: 'pagina due' },
      h('article', { className: 'leggi' }, h('h1', { tabIndex: -1 }, e.titolo), h('p', { className: 'tipo' }, tipo(e)[1] + (stato.fatti[id] ? ', già superato' : '')),
        e.teoria ? blocco(e.teoria) : null, e.esempio ? h('h2', {}, 'Provalo') : null, e.esempio ? banco({ codice: e.esempio, input: e.esempioIn }).el : null,
        h('section', { className: 'consegna' }, h('h2', {}, 'Il compito'), blocco(e.testo), ...atteso),
        (e.indizi || []).map((s, n) => h('details', {}, h('summary', {}, `Indizio ${n + 1}`), blocco(s))), soluzione), lavoro));
}

// Righe da rimettere in ordine. L'ordine di partenza è mescolato sempre allo stesso modo.
function riordina(e, id, controlla) {
  const righe = [...e.sol.split('\n').map(r => r.trim()).filter(Boolean), ...(e.intrusi || [])];
  let seme = righe.join('').length; const mazzo = righe.map((s, n) => ({ s, n, o: seme = seme * 16807 % 2147483647 })).sort((a, b) => a.o - b.o);
  let prog = (stato.codice[id] || []).map(n => mazzo.find(m => m.n === n)).filter(Boolean), errata = null;
  const el = h('div', { className: 'banco' });
  const testo = () => { let liv = 0; return prog.map(m => { if (m.s.startsWith('}')) liv--; m.i = Math.max(0, liv); if (m.s.endsWith('{')) liv++; return '    '.repeat(m.i) + m.s; }).join('\n') + '\n'; };
  const cambia = f => { f(); errata = null; stato.codice[id] = prog.map(m => m.n); salva(); disegna(); };
  const sposta = (k, d) => cambia(() => { [prog[k], prog[k + d]] = [prog[k + d], prog[k]]; });
  const disegna = () => {
    testo(); const resto = mazzo.filter(m => !prog.includes(m));
    el.replaceChildren(h('strong', {}, 'Il tuo programma'),
      h('ol', { className: 'pezzi prog' }, prog.length ? prog.map((m, k) => h('li', { className: errata === k + 1 ? 'err' : '' },
        h('span', { className: 'pezzo', style: `--i:${m.i}`, innerHTML: colora(m.s) }),
        h('button', { 'aria-label': `Sposta su: ${m.s}`, disabled: !k, onclick: () => sposta(k, -1) }, '↑'), h('button', { 'aria-label': `Sposta giù: ${m.s}`, disabled: k === prog.length - 1, onclick: () => sposta(k, 1) }, '↓'),
        h('button', { 'aria-label': `Togli: ${m.s}`, onclick: () => cambia(() => prog.splice(k, 1)) }, '×'))) : h('li', { className: 'piano' }, 'Premi i frammenti qui sotto, nell’ordine giusto.')),
      h('div', { className: 'fila' }, h('button', { className: 'forte', disabled: !prog.length, onclick: () => controlla(testo(), r => { errata = r; disegna(); }) }, 'Verifica'), h('button', { disabled: !prog.length, onclick: () => cambia(() => { prog = []; }) }, 'Svuota')),
      h('strong', {}, resto.length ? 'Frammenti' : 'Frammenti finiti'),
      h('ul', { className: 'pezzi' }, resto.map(m => h('li', {}, h('button', { className: 'pezzo', innerHTML: colora(m.s), onclick: () => cambia(() => prog.push(m)) })))));
  };
  disegna(); return el;
}

/* ───────── Pagina di uno strato, officina, percorso ───────── */
const reperto = t => h('section', { className: 'reperto' }, h('h2', {}, `Reperto: ${t.reperto.titolo}`), blocco(t.reperto.testo));
const legami = (titolo, coppie) => coppie.length ? [h('h3', {}, titolo), h('ul', {}, coppie.map(([q, s]) => h('li', {}, h('a', { href: `#/${TAPPE.indexOf(q)}` }, q.nome), h('span', { innerHTML: ': ' + riga(s) }))))] : [];
function strato(t, i) {
  const es = TUTTI.filter(x => x.i === i), finito = es.every(x => stato.fatti[x.id]), primo = es.find(x => !stato.fatti[x.id] && aperto(x)), [zona, potere] = ZONE[t.zona];
  app.replaceChildren(testa(t, h('span', {}, `Strato ${i}`)), h('main', { className: 'pagina due' }, h('article', { className: 'leggi' },
    h('h1', { tabIndex: -1 }, t.nome), h('p', { className: 'tipo' }, t.tema), blocco(t.intro)),
    h('div', { className: 'leggi lato' }, h('section', { className: 'consegna' }, h('h2', {}, 'Nella macchina'), h('p', {}, h('strong', {}, `Zona ${t.zona + 1}, ${zona.toLowerCase()}. `), potere), blocco(t.macchina)),
    h('section', { className: 'catena' }, h('h2', {}, 'La catena'), legami('Ti serve da prima', Object.entries(t.usa).map(([n, s]) => [TAPPE.find(q => q.nome === n), s])),
      legami('Ti servirà dopo', TAPPE.filter(q => t.nome in q.usa).map(q => [q, q.usa[t.nome]])))),
    h('div', { className: 'leggi' }, h('h2', {}, 'Le prove'), primo ? h('a', { className: 'tasto forte', href: primo.via }, `${primo.j ? 'Continua' : 'Comincia'}: ${primo.e.titolo}`) : null,
    h('ol', { className: 'elenco' }, es.map(x => h('li', { className: aperto(x) ? '' : 'chiusa' }, h('span', { 'aria-hidden': 'true' }, tipo(x.e)[0]),
      aperto(x) ? h('a', { href: x.via }, x.e.titolo) : h('span', {}, x.e.titolo), h('span', { className: 'stato' }, stato.fatti[x.id] ? 'superato' : aperto(x) ? 'da fare' : 'chiuso')))),
    finito ? reperto(t) : h('p', { className: 'piano' }, 'In questo strato è sepolto un reperto. Lo trovi superando tutte le prove.'), finito && t.epilogo ? blocco(t.epilogo) : null)));
}
function officina() {
  const iniziale = M`printf("Qui puoi scrivere quello che vuoi.\n");`;
  app.replaceChildren(testa(null, h('span', {}, 'Officina libera')), h('main', { className: 'pagina due' }, h('article', { className: 'leggi' }, h('h1', { tabIndex: -1 }, 'Officina libera'),
    blocco(R`Nessun compito e nessun voto. Scrivi un programma C, dagli dei dati nel riquadro Ingresso e guarda che cosa fa, tutto insieme o passo passo. Quello che scrivi resta salvato.

Qui c'è quasi tutto il C che si usa davvero: tipi, cicli, funzioni, array, puntatori, struct, union, enum, memoria dinamica, puntatori a funzione. Mancano i file, i fili di esecuzione, @goto@, le macro con parametri e gli array di dimensione variabile.

Si possono includere @stdio.h@, @stdlib.h@, @string.h@, @ctype.h@, @math.h@, @stdbool.h@, @stdint.h@, @limits.h@, @stddef.h@, @time.h@ e @assert.h@.

Se il programma legge dati, vanno scritti **prima** di eseguirlo.`)), banco({ codice: stato.codice.officina ?? iniziale, iniziale, cambia: s => { stato.codice.officina = s; salva(); } }).el));
}

function naviga() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/'), t = /^\d+$/.test(a) && TAPPE[a], x = t && b && TUTTI.find(q => q.i === +a && q.j === b - 1);
  document.body.style.setProperty('--s', t ? t.colore : '#bfd9a8');
  document.title = (x ? `${x.e.titolo} · ` : t ? `${t.nome} · ` : a === 'officina' ? 'Officina · ' : '') + 'Fondamenta';
  if (x && aperto(x)) esercizio(x);
  else if (t) strato(t, +a);
  else if (a === 'officina') officina();
  else { const y = mappa(); return scrollTo(0, y); }
  scrollTo(0, 0); app.querySelector('h1').focus({ preventScroll: true });
}
history.scrollRestoration = 'manual';
addEventListener('hashchange', naviga);
addEventListener('resize', () => { if (app.querySelector('.mappa') && mappa.W !== document.documentElement.clientWidth) { const y = scrollY; mappa(); scrollTo(0, y); } });
naviga();
