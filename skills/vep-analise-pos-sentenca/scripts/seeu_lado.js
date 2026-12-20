// Aba do SEEU (window.top). Reexecutar depois de recarga ou novo login.
// Fornece: leitura de capas, fila de documentos e 3 iframes que o leitor (aba do S3) usa.
const T = window.top;
T.getCapa = async function (num, extra) {
  const d = num.replace(/\D/g, '');
  const r = await T.fetch('/seeu/visualizacaoProcesso.do?actionType=visualizar&numeroUnico=' + d + (extra || ''));
  return new TextDecoder('iso-8859-1').decode(await r.arrayBuffer());
};
T.parse2 = function (html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const out = { len: html.length, exp: /sessao expirou/i.test(html), neg: /Acesso negado/.test(html) };
  const movs = [];
  doc.querySelectorAll('tr[id^="mov"]').forEach(tr => {
    const m = (tr.innerHTML.match(/HtmlContent\(\s*"([^"]+)"/) || [])[1] || '';
    const cl = tr.cloneNode(true);
    cl.querySelectorAll('div[id^="idMenuBtn"],table.contextMenu,script').forEach(e => e.remove());
    const cc = [...cl.cells].map(c => c.textContent.replace(/\s+/g, ' ').trim());
    const i = cc.findIndex(x => /^\d+$/.test(x));
    if (i < 0 || !/^\d\d\/\d\d\/\d{4}/.test(cc[i + 1] || '')) return;
    movs.push({ seq: cc[i], data: cc[i + 1], txt: cc[i + 2] || '', resp: cc[cc.length - 1], link: m });
  });
  out.movs = movs;
  doc.querySelectorAll('script,style').forEach(e => e.remove());
  const labels = {};
  doc.querySelectorAll('td.label, td.labelRadio').forEach(td => {
    const k = td.textContent.replace(/\s+/g, ' ').trim();
    const v = td.nextElementSibling ? td.nextElementSibling.textContent.replace(/\s+/g, ' ').trim() : '';
    if (k && k.length < 60 && !labels[k]) labels[k] = v.slice(0, 300);
  });
  out.labels = labels;
  return out;
};
T.isMag = r => /Magistrad|Juiz|Juíza/i.test(r);
T.RX_SENT = /EXTINT|EXTINÇÃO|PRESCRI|PUNIBILIDADE|INDULTO|GRAÇA|ANISTIA|SENTEN|JULGAD/i;
T.getArqs = async function (link) {
  const r = await T.fetch(link, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'tipoLayout=1' });
  const h = new TextDecoder('iso-8859-1').decode(await r.arrayBuffer());
  const d = new DOMParser().parseFromString(h, 'text/html');
  return [...d.querySelectorAll('a[href*="arquivo.do"]')].map(a => ({ href: a.getAttribute('href'), desc: (a.closest('tr') || a).textContent.replace(/\s+/g, ' ').trim().slice(0, 150) }));
};
T.mkRec = function (num, p) {
  const decs = p.movs.filter(m => m.link && T.isMag(m.resp) && !/^EXPEDI/.test(m.txt));
  const sent = decs.find(m => T.RX_SENT.test(m.txt));
  const anchor = sent || decs[0];
  const ai = anchor ? p.movs.indexOf(anchor) : 30;
  return {
    labels: p.labels,
    decs: decs.slice(0, 8).map(m => m.seq + ' ' + m.data.slice(0, 10) + ' ' + m.txt.slice(0, 90)),
    sent: sent ? sent.seq : null, last: decs[0] ? decs[0].seq : null,
    movs: p.movs.slice(0, ai + 1).reverse().map(m => ({ seq: m.seq, data: m.data.slice(0, 10), txt: m.txt.slice(0, 260), resp: m.resp.slice(0, 50), a: !!m.link })),
    links: Object.fromEntries(p.movs.slice(0, ai + 1).filter(m => m.link).map(m => [m.seq, m.link]))
  };
};
T.Q = T.Q || []; T.ARQ = T.ARQ || {}; T.SEEN = T.SEEN || new Set();
const f0 = T.frames[0];
T.pdfIfrs = ['pdfifr0', 'pdfifr1', 'pdfifr2'].map(id => {
  let x = f0.document.getElementById(id);
  if (!x) { x = f0.document.createElement('iframe'); x.id = id; x.style.cssText = 'width:10px;height:10px'; f0.document.body.appendChild(x); }
  return x;
});
T.handler = async (e) => {
  const d = e.data || {};
  if (d.kind === 'rec') return; // registros vão direto ao leitor
  // cada mensagem traz id único; repetidas (ouvinte antigo em dobro) são ignoradas
  if (!d.id || T.SEEN.has(d.id)) return; T.SEEN.add(d.id);
  if (d.kind === 'enqueue') { d.items.forEach(it => T.Q.push(it)); return; }
  if (d.kind === 'capas') { T.runCapas(d.list, e.source); return; }
  if (d.kind !== 'next') return;
  const wi = d.w || 0;
  let it = T.Q.shift();
  while (it && !it.href) {
    try {
      const a = await T.getArqs(it.link);
      a.forEach((x, i) => T.Q.splice(i, 0, { key: it.key + '.' + (i + 1), href: x.href }));
      T.ARQ[it.key] = a.map(x => x.desc);
    } catch (err) { T.ARQ[it.key] = ['ERRO ' + err.message]; }
    it = T.Q.shift();
  }
  if (!it) { e.source.postMessage({ kind: 'none', w: wi, id: d.id }, '*'); return; }
  T.pdfIfrs[wi].src = 'about:blank';
  setTimeout(() => { T.pdfIfrs[wi].src = 'https://seeu.pje.jus.br' + it.href; }, 50);
  e.source.postMessage({ kind: 'go', key: it.key, w: wi, id: d.id }, '*');
};
if (!T.hOn) { T.addEventListener('message', e => T.handler(e)); T.hOn = true; }
// capas: lê cada processo e manda o registro ao leitor (src = janela do leitor)
T.runCapas = async function (list, src) {
  T.prog = { done: 0, total: list.length, err: [] };
  for (const n of list) {
    try {
      const p = T.parse2(await T.getCapa(n));
      if (p.exp) { T.prog.err.push(n + ' EXP'); break; }
      if (p.neg) { T.prog.err.push(n + ' NEG'); T.prog.done++; continue; }
      const rec = T.mkRec(n, p);
      src.postMessage({ kind: 'rec', num: n, rec }, '*');
      for (const [seq, link] of Object.entries(rec.links)) T.Q.push({ key: n + '|' + seq, link });
    } catch (e) { T.prog.err.push(n + ' ' + e.message); }
    T.prog.done++;
  }
  T.prog.fim = true;
};
'seeu ok';
