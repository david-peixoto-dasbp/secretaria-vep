// Aba do leitor (origem seeu-transfer.s3...), aberta pelo SEEU com window.open(url, 'seeuleitor').
// Guarda REC (capas) e TXS (textos) e faz backup no localStorage (sobrevive se a aba do SEEU dormir).
window.sleep = ms => new Promise(r => setTimeout(r, ms));
window.L1 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return s; };
window.inflate = async u8 => {
  const ds = new DecompressionStream('deflate'); const w = ds.writable.getWriter();
  w.write(u8).catch(() => {}); w.close().catch(() => {});
  const r = ds.readable.getReader(); const parts = []; let n = 0;
  try { while (true) { const { done, value } = await r.read(); if (done) break; parts.push(value); n += value.length; } } catch (e) {}
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
};
window.parsePdf = async buf => {
  const s = L1(buf); const objs = {}; const re = /(\d+)\s+(\d+)\s+obj\b/g; let m; const pos = [];
  while ((m = re.exec(s))) pos.push([+m[1], m.index + m[0].length]);
  for (const [num, st] of pos) {
    const en = s.indexOf('endobj', st); const body = s.slice(st, en < 0 ? st + 200000 : en);
    const si = body.search(/stream\r?\n/); let dict = body, data = null;
    if (si >= 0) {
      dict = body.slice(0, si);
      const ds = st + si + body.slice(si).match(/stream\r?\n/)[0].length; const de = s.indexOf('endstream', ds);
      let raw = buf.subarray(ds, de); const img = /\/Subtype\s*\/Image/.test(dict);
      if (/FlateDecode/.test(dict) && !img) raw = await inflate(raw);
      data = img ? null : L1(raw);
    }
    objs[num] = { dict, data };
  }
  for (const k in objs) {
    const o = objs[k];
    if (/\/Type\s*\/ObjStm/.test(o.dict) && o.data) {
      const N = +(o.dict.match(/\/N\s+(\d+)/) || [])[1]; const F = +(o.dict.match(/\/First\s+(\d+)/) || [])[1];
      const h = o.data.slice(0, F).trim().split(/\s+/).map(Number);
      for (let i = 0; i < N; i++) { const on = h[2 * i], off = h[2 * i + 1], nx = i + 1 < N ? h[2 * i + 3] : o.data.length - F; if (!objs[on]) objs[on] = { dict: o.data.slice(F + off, F + nx), data: null }; }
    }
  }
  return objs;
};
window.parseCmap = t => {
  const map = {}; let bytes = 1; const cs = t.match(/begincodespacerange\s*<([0-9a-fA-F]+)>/); if (cs) bytes = cs[1].length / 2;
  const hx = h => parseInt(h, 16); const uni = h => { let r = ''; for (let i = 0; i < h.length; i += 4) r += String.fromCharCode(parseInt(h.substr(i, 4), 16)); return r; };
  for (const b of t.split('beginbfchar').slice(1)) { const seg = b.split('endbfchar')[0]; const r = /<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g; let m; while ((m = r.exec(seg))) map[hx(m[1])] = uni(m[2]); }
  for (const b of t.split('beginbfrange').slice(1)) {
    const seg = b.split('endbfrange')[0]; const r = /<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<([0-9a-fA-F]+)>|\[([^\]]*)\])/g; let m;
    while ((m = r.exec(seg))) { const a = hx(m[1]), z = hx(m[2]); if (m[4]) { const base = parseInt(m[4], 16); for (let c = a; c <= z; c++) map[c] = String.fromCharCode(base + (c - a)); } else { const arr = (m[5].match(/<([0-9a-fA-F]+)>/g) || []).map(x => uni(x.slice(1, -1))); for (let c = a; c <= z; c++) map[c] = arr[c - a] || ''; } }
  }
  return { map, bytes };
};
window.pdfText = async buf => {
  const objs = await parsePdf(buf); const get = n => objs[n] || { dict: '', data: null };
  const fontCmap = {}; const nameMap = {};
  const addFontDict = d => { const r = /\/([^\s\/<>\[\]()]+)\s+(\d+)\s+\d+\s+R/g; let m; while ((m = r.exec(d))) nameMap[m[1]] = nameMap[m[1]] || +m[2]; };
  for (const k in objs) { const d = objs[k].dict; const fm = d.match(/\/Font\s*<<([\s\S]*?)>>/); if (fm) addFontDict(fm[1]); const fi = d.match(/\/Font\s+(\d+)\s+\d+\s+R/); if (fi) addFontDict(get(+fi[1]).dict); }
  const cmapOf = fn => { if (fontCmap[fn] !== undefined) return fontCmap[fn]; const d = get(fn).dict; const tu = d.match(/\/ToUnicode\s+(\d+)\s+\d+\s+R/); let res = null; if (tu && get(+tu[1]).data) res = parseCmap(get(+tu[1]).data); else if (/Identity-H/.test(d)) res = { map: {}, bytes: 2, ident: true }; fontCmap[fn] = res; return res; };
  const dec = (b, cm) => { if (!cm) return b; let o = ''; if (cm.bytes === 2) { for (let i = 0; i + 1 < b.length; i += 2) { const c = b.charCodeAt(i) * 256 + b.charCodeAt(i + 1); o += cm.map[c] !== undefined ? cm.map[c] : (cm.ident ? '' : String.fromCharCode(c)); } } else { for (let i = 0; i < b.length; i++) { const c = b.charCodeAt(i); o += cm.map[c] !== undefined ? cm.map[c] : b[i]; } } return o; };
  const parts = [];
  for (const k in objs) {
    const o = objs[k]; if (!o.data || !/\bBT\b/.test(o.data) || !/(Tj|TJ)/.test(o.data)) continue;
    const t = o.data; let i = 0; let cm = null; let out = ''; const st = []; let lastY = null;
    const lit = () => { let dp = 1, r = ''; i++; while (i < t.length && dp > 0) { const c = t[i]; if (c === '\\') { const n = t[i + 1]; if (n === 'n') { r += '\n'; i += 2; continue; } if (n === 'r') { i += 2; continue; } if (n === 't') { r += ' '; i += 2; continue; } if (/[0-7]/.test(n)) { const oc = t.substr(i + 1, 3).match(/^[0-7]{1,3}/)[0]; r += String.fromCharCode(parseInt(oc, 8)); i += 1 + oc.length; continue; } if (n === '\r' || n === '\n') { i += 2; continue; } r += n; i += 2; continue; } if (c === '(') dp++; if (c === ')') { dp--; if (dp === 0) { i++; break; } } r += c; i++; } return r; };
    const hex = () => { i++; let h = ''; while (i < t.length && t[i] !== '>') { h += t[i]; i++; } i++; h = h.replace(/\s/g, ''); if (h.length % 2) h += '0'; let r = ''; for (let j = 0; j < h.length; j += 2) r += String.fromCharCode(parseInt(h.substr(j, 2), 16)); return r; };
    while (i < t.length) {
      const c = t[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '%') { while (i < t.length && t[i] !== '\n') i++; continue; }
      if (c === '(') { st.push({ s: lit() }); continue; }
      if (c === '<' && t[i + 1] !== '<') { st.push({ s: hex() }); continue; }
      if ((c === '<' && t[i + 1] === '<') || (c === '>' && t[i + 1] === '>')) { i += 2; continue; }
      if (c === '[') { st.push({ arr: true }); i++; continue; }
      if (c === ']') { const a = []; while (st.length && !st[st.length - 1].arr) a.unshift(st.pop()); st.pop(); st.push({ a }); i++; continue; }
      if (c === '/') { let j = i + 1; while (j < t.length && !/[\s\/\[\]()<>{}%]/.test(t[j])) j++; st.push({ n: t.slice(i + 1, j) }); i = j; continue; }
      let j = i; while (j < t.length && !/[\s\/\[\]()<>{}%]/.test(t[j])) j++; if (j === i) { i++; continue; }
      const tok = t.slice(i, j); i = j;
      if (/^[-+.\d]+$/.test(tok)) { st.push({ v: +tok }); continue; }
      if (tok === 'Tf') { const nm = st.filter(x => x.n).pop(); cm = nm && nameMap[nm.n] !== undefined ? cmapOf(nameMap[nm.n]) : null; }
      else if (tok === 'Tj' || tok === "'" || tok === '"') { const s = st.filter(x => x.s !== undefined).pop(); if (tok !== 'Tj') out += '\n'; if (s) out += dec(s.s, cm); }
      else if (tok === 'TJ') { const a = st.filter(x => x.a).pop(); if (a) for (const e of a.a) { if (e.s !== undefined) out += dec(e.s, cm); else if (e.v !== undefined && e.v < -180) out += ' '; } }
      else if (tok === 'Td' || tok === 'TD') { const ns = st.filter(x => x.v !== undefined); const y = ns.length ? ns[ns.length - 1].v : 0; out += Math.abs(y) > 0.5 ? '\n' : ' '; }
      else if (tok === 'Tm') { const ns = st.filter(x => x.v !== undefined); const y = ns.length ? ns[ns.length - 1].v : 0; out += (lastY === null || Math.abs(y - lastY) > 0.5) ? '\n' : ' '; lastY = y; }
      else if (tok === 'T*') out += '\n';
      else if (tok === 'ET') out += ' ';
      st.length = 0;
    }
    parts.push(out);
  }
  return parts.join('\n').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n');
};
// armazenamento
window.REC = JSON.parse(localStorage.getItem('posREC') || '{}');
window.TXS = JSON.parse(localStorage.getItem('posTXS') || '{}');
window.salvar = () => { try { localStorage.setItem('posREC', JSON.stringify(REC)); localStorage.setItem('posTXS', JSON.stringify(TXS)); return true; } catch (e) { return e.message; } };
if (!window.recOn) { window.addEventListener('message', e => { const d = e.data || {}; if (d.kind === 'rec') REC[d.num] = d.rec; }); window.recOn = true; }
// conferência: o carimbo do SEEU traz "[seq.N]" e o número do processo
window.confere = k => { const [n, si] = k.split('|'); const t = TXS[k] || ''; return t.indexOf('[' + si + ']') >= 0 || /^\(sem texto\)$/.test(t); };
// trabalhador w lê o iframe w do SEEU
window.runW = async w => {
  window.statsW = window.statsW || {}; statsW[w] = { ok: 0, err: 0, none: 0 };
  // começa do endereço atual do iframe: sem isso a primeira leitura pega o PDF anterior
  let prev = null; try { prev = opener.frames[0].frames[w].location.href; } catch (e) {}
  while (!window.stopW) {
    const id = 'n' + w + '_' + (window.NID = (window.NID || 0) + 1) + '_' + Date.now();
    const r = await new Promise(res => { const to = setTimeout(() => { window.removeEventListener('message', h); res({ kind: 'none' }); }, 25000); const h = e => { const d = e.data || {}; if ((d.kind === 'go' || d.kind === 'none') && d.w === w && d.id === id) { clearTimeout(to); window.removeEventListener('message', h); res(d); } }; window.addEventListener('message', h); opener.postMessage({ kind: 'next', w, id }, '*'); });
    if (r.kind === 'none') { statsW[w].none++; await sleep(3000); continue; }
    let url = null; const t0 = Date.now();
    while (Date.now() - t0 < 45000) { try { const u = opener.frames[0].frames[w].location.href; if (u && u.indexOf('seeu-transfer') > 0 && u !== prev) { url = u; break; } } catch (e) {} await sleep(300); }
    if (!url) { TXS[r.key] = 'ERRO: timeout'; statsW[w].err++; continue; }
    prev = url;
    try { const buf = new Uint8Array(await (await fetch(url)).arrayBuffer()); TXS[r.key] = (await pdfText(buf)) || '(sem texto)'; statsW[w].ok++; }
    catch (e) { TXS[r.key] = 'ERRO: ' + e.message; statsW[w].err++; }
    if ((statsW[w].ok % 10) === 0) salvar();
  }
};
// pedir capas: pedirCapas([...]); reenfileirar documentos: enfileirar(itens)
window.pedirCapas = list => opener.postMessage({ kind: 'capas', list, id: 'cap' + Date.now() }, '*');
window.enfileirar = items => opener.postMessage({ kind: 'enqueue', items, id: 'enq' + Date.now() }, '*');
'leitor ok';
