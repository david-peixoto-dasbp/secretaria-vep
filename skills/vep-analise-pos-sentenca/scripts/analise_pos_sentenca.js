// Aba do leitor, depois de leitor_s3.js e da leitura (REC e TXS preenchidos).
// Funções de conferência da análise pós-sentença. Ajustar HOJE antes de rodar.
window.HOJE = new Date(); HOJE.setHours(0, 0, 0, 0);
window.dt = s => { const m = (s || '').match(/(\d\d)\/(\d\d)\/(\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; };
window.addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
window.fmt = d => d ? d.toLocaleDateString('pt-BR') : '-';
window.norm = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
// limpeza de carimbos e rodapés do SEEU
window.limpa = t => (t || '').replace(/Av\. CB PM[^\n]*\n?/g, '').replace(/Documento assinado digitalmente[^\n]*\n?/g, '')
  .replace(/Valida[çc][ãa]o em https?:[^\n]*\n?/g, '').replace(/SEEU - Processo:[^\n]*\n?/g, '').replace(/\[\d+\.\d+\][^\n]*\n?/g, '')
  .replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
// ofícios do DESIPE com letras espaçadas ("G o v e r n o")
window.despaca = t => { const out = []; let run = ''; for (const w of t.split(' ')) { if (w.length === 1) run += w; else { if (run) { out.push(run); run = ''; } out.push(w); } } if (run) out.push(run); return out.join(' '); };
window.dispo = t => { const re = /(Ante o exposto|Diante do exposto|Pelo exposto|Isto posto|Posto isso|Em face do exposto|DISPOSITIVO)/gi; let last = -1, m; while ((m = re.exec(t))) last = m.index; return last >= 0 ? t.slice(last) : t.slice(-1200); };
window.txOf = (n, seq) => Object.keys(TXS).filter(k => k.startsWith(n + '|' + seq + '.')).sort().map(k => TXS[k]).join('\n');

// 1) prazos, conclusões, recursos e remessas abertas depois da sentença
window.pre = n => {
  const r = REC[n]; const ap = r.movs.slice(1); const o = { n, flags: [] };
  const lastDec = ap.map((m, i) => (m.a && /Magistrad|Juiz/i.test(m.resp) && !/^EXPEDI/.test(m.txt)) ? i : -1).filter(i => i >= 0).pop();
  const concl = ap.map((m, i) => /^CONCLUSOS/.test(m.txt) ? i : -1).filter(i => i >= 0).pop();
  if (concl !== undefined && (lastDec === undefined || concl > lastDec)) o.flags.push('CONCLUSO ' + ap[concl].seq + ' ' + ap[concl].data);
  const rec = ap.filter(m => /AGRAVO|RECURSO|CONTRARRAZ|RAZÕES/i.test(m.txt)); if (rec.length) o.flags.push('RECURSO ' + rec.map(m => m.seq).join(','));
  const fins = [];
  ap.forEach(m => {
    if (/^CONFIRMADA A INTIMA|^LEITURA DE INTIMA/.test(m.txt) && !/Leitura de remessa realizada/.test(m.txt)) {
      const ini = (m.txt.match(/iniciados em (\d\d\/\d\d\/\d{4})/) || [])[1]; const pz = +((m.txt.match(/prazo de (\d+) dias?/) || [])[1] || 5);
      if (ini) fins.push(addD(dt(ini), pz - 1));
    }
  });
  o.fim = fins.length ? new Date(Math.max(...fins)) : null;
  if (o.fim && o.fim >= HOJE) o.flags.push('PRAZO até ' + fmt(o.fim));
  ap.forEach((m, i) => {
    if (/^REMETIDOS OS AUTOS PARA (MINIST|DEFENSORIA)/.test(m.txt)) {
      const dest = /MINIST/.test(m.txt) ? 'MP' : 'DP';
      const back = ap.slice(i + 1).some(x => /^RECEBIDOS OS AUTOS/.test(x.txt) && (dest === 'MP' ? /MINIST/.test(x.txt) : /DEFENSORIA/.test(x.txt)));
      if (!back) o.flags.push('REMESSA ' + dest + ' ' + m.seq + ' aberta');
    }
  });
  o.st = o.flags.some(f => /^CONCLUSO/.test(f)) ? 'CONCLUSO' : o.flags.some(f => /^RECURSO/.test(f)) ? 'RECURSO' : o.flags.some(f => /^PRAZO|^REMESSA/.test(f)) ? 'PRAZO' : 'CAND';
  return o;
};

// 2) forma de intimação da defesa conforme a capa
window.defChk = n => {
  const r = REC[n]; const adv = r.labels['Advogados/Defensoria:'] || '';
  const tipo = /Defensoria/i.test(adv) ? 'DP' : (!adv.trim() || /sem advogado/i.test(adv) ? 'SEM' : 'ADV');
  const ap = r.movs.slice(1);
  const dj = ap.some(m => /^EXPEDIÇÃO DE INTIMAÇÃO/.test(m.txt) && /advogados/i.test(m.txt));
  const rdp = ap.some(m => /^REMETIDOS OS AUTOS PARA DEFENSORIA/.test(m.txt));
  const mp = ap.some(m => /^REMETIDOS OS AUTOS PARA MINIST/.test(m.txt)) || ap.some(m => /MINIST/i.test(m.resp + m.txt) && /^(JUNTADA|CONFIRMADA)/.test(m.txt));
  return { tipo, dj, rdp, mp, ok: (tipo === 'ADV' ? dj : rdp) && mp };
};

// 3) comprovantes do TRE: do próprio apenado e da própria execução?
window.treChk = n => {
  const r = REC[n]; const nome = norm((r.labels['Sentenciado:'] || '').split('(')[0]); const out = [];
  r.movs.forEach(m => {
    if (!/COMUNICAÇÕES TRE/.test(m.txt)) return;
    Object.keys(TXS).filter(k => k.startsWith(n + '|' + m.seq + '.')).forEach(k => {
      const t = limpa(TXS[k]);
      out.push({ n, seq: m.seq, num: (t.match(/N[ºo]: (\S+)/) || [])[1], okProc: t.indexOf(n) >= 0, okNome: norm(t).indexOf(nome) >= 0,
        nomeTRE: (t.match(/Nome Sexo (.*?) (Masculino|Feminino)/) || [])[1], sit: (t.match(/SITUA[ÇC][ÃA]O: (\S+)/) || [])[1] });
    });
  });
  return out;
};

// 4) cada ação penal da sentença tem comprovante? (Provimento TRE-RR 2/2022, art. 4º, § 2º)
window.apChk = n => {
  const r = REC[n]; if (!r.sent) return null;
  const st = dispo(limpa(txOf(n, r.sent))).replace(/(\d)\s*-\s*(\d)/g, '$1-$2').replace(/(\d)\s+(\d)/g, '$1$2');
  const aps = [...new Set((st.match(/\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}/g) || []).filter(x => x !== n))];
  const treTx = r.movs.filter(m => /COMUNICAÇÕES TRE/.test(m.txt)).map(m => limpa(txOf(n, m.seq))).join(' ');
  return { aps, falta: aps.filter(a => treTx.indexOf(a) < 0) };
};

// 5) nacionalidade: procurar nas peças lidas (comprovante, guia, sentença, certidão carcerária)
window.nacOf = n => {
  const hits = []; Object.keys(TXS).filter(k => k.startsWith(n + '|')).forEach(k => {
    const t = despaca(TXS[k].replace(/\s+/g, ' ')); let m;
    const re = /(Origem: [^\n]{0,50}|Nacionalidade[^,.;]{0,30}|natural de [^,.;]{0,40}|venezuelan[oa]|VENEZUELA)/gi;
    while ((m = re.exec(t)) && hits.length < 5) hits.push(m[0].slice(0, 60));
  });
  return [...new Set(hits)].join(' | ');
};

// 6) resumo de uma linha por processo
window.linhaPos = n => {
  const r = REC[n]; const p = pre(n); const d = defChk(n); const s = r.movs[0] || {};
  const tre = treChk(n); const own = tre.filter(x => x.okProc && x.okNome);
  const obito = /MORTE/.test(s.txt || '');
  const ap = apChk(n);
  const treSt = obito ? 'dispensado (óbito)' : own.length ? (ap && ap.falta.length ? 'falta AP ' + ap.falta.join(',') : 'OK ' + own.map(x => x.num).join(',')) : tre.length ? 'DE OUTRO: ' + tre.map(x => x.num + ' ' + x.nomeTRE).join('; ') : 'AUSENTE (conferir se estrangeiro: ' + (nacOf(n) || 'sem dado') + ')';
  return [n, (r.labels['Sentenciado:'] || '').split('(')[0].trim(), s.seq + ' ' + s.data + ' ' + (s.txt || '').replace('EXTINTA A PUNIBILIDADE POR ', '').slice(0, 25),
    d.tipo + (d.ok ? '' : ' INTIMAÇÃO?'), 'TRE ' + treSt, p.st + (p.flags.length ? ' [' + p.flags.join('; ') + ']' : '')].join(' | ');
};

// 7) leitura: cada movimento posterior à sentença com o texto da peça resumido
// (sentença sem os parágrafos-padrão; ciência simples vira "ciente"; Canaimé só a situação)
window.STD = [/Deve o Cart[óo]rio, quando do cumprimento[^.]*\.[^.]*\./i, /Remeta-se c[óo]pia desta senten[çc]a[^.]*\./i,
  /Caso o\(a\) reeducando\(a\) esteja inserido[^.]*\./i, /Cadastrem-se as informa[çc][õo]es referentes[^.]*certificando-se\./i,
  /Verifique-se no cart[óo]rio a exist[êe]ncia de guia[^.]*\./i, /Caso constatada, remeta-se [àa] VEPEMA[^.]*\./i,
  /Fica o Minist[ée]rio P[úu]blico ciente, desde j[áa][\s\S]*?Supremo Tribunal Federal\./i, /ESTA DECIS[ÃA]O POSSUI FOR[ÇC]A DE ALVAR[ÁA] DE SOLTURA[^.]*\./i,
  /Ultimadas (todas )?as provid[êe]ncias[^.]*\./i, /Intimem-se a Defesa e o Minist[ée]rio P[úu]blico\./i, /Expedientes necess[áa]rios\./i,
  /SERVE A PRESENTE DE OF[ÍI]CIO\/MANDADO\/CARTA PRECAT[ÓO]RIA\./i, /Boa Vista\/RR, data constante do sistema\.?/i, /Intimem-se\.|Cumpra-se\./gi];
window.sentC = t => { let d = dispo(limpa(t)); STD.forEach(r => d = d.replace(r, ' [p]')); return d.replace(/(\s*\[p\])+/g, ' [p]').replace(/\s+/g, ' ').trim(); };
window.docD = (n, seq, k) => {
  const raw = TXS[k] || ''; const r = REC[n]; const mv = r.movs.find(m => m.seq === seq) || {}; let t = limpa(raw);
  if (seq === r.sent) return 'SENT: ' + sentC(raw).slice(0, 600);
  if (/CANAIM|Certid[ãa]o Carcer/i.test(raw)) return '[Canaimé] ' + ((raw.match(/Situa[çc][ãa]o Atual:[^\n]*/) || [''])[0]).replace(/\s+/g, ' ');
  if (/RELATÓRIO|ATESTADO DE PENA|ORÁCULO|PERMANÊNCIA/.test(mv.txt || '')) return '[rotina]';
  if (/(\S ){8}/.test(t)) t = despaca(t);
  if (/COMUNICAÇÕES TRE/.test(mv.txt)) return 'TRE: ' + ((t.match(/N[ºo]: \S+/) || [''])[0]) + ' ' + ((t.match(/Nome Sexo (.*?) (Masculino|Feminino)/) || ['', ''])[1]);
  t = t.replace(/MINIST[ÉE]RIO P[ÚU]BLICO DO ESTADO DE RORAIMA PROMOTORIA[^_]*_+/i, '').replace(/Assinado eletronicamente por.*$/i, '')
    .replace(/A autenticidade pode ser conferida.*$/i, '').replace(/\(assinado eletronicamente\).*$/i, '').replace(/\(Assinatura Eletr[ôo]nica\).*$/i, '').trim();
  if (/^.{0,120}Ciente d[ao] (decis[ãa]o|senten[çc]a)[^.]*\.?\s*(Sem recurso[^.]*\.|Pelo regular prosseguimento do feito\.)?\s*(Boa Vista.*)?$/i.test(t)) return 'ciente' + (/Sem recurso/i.test(t) ? ' sem recurso' : '');
  return t.slice(0, 350);
};
window.exportD = n => {
  const r = REC[n]; const L = ['### ' + n + ' | ' + (r.labels['Sentenciado:'] || '').split('(')[0].trim() + ' | def: ' + (r.labels['Advogados/Defensoria:'] || '-').slice(0, 40)];
  r.movs.forEach(m => {
    if (/^(RECEBIDOS OS AUTOS|DISPONIBILIZADO NO DJ)/.test(m.txt)) return;
    if (/^CONFIRMADA A INTIMA/.test(m.txt) && /Leitura de remessa realizada/.test(m.txt)) return;
    let b = m.seq + ' ' + m.data + ' ' + m.txt.slice(0, 140) + ' ~' + m.resp.split(' ').slice(0, 2).join(' ');
    if (m.a) { const ks = Object.keys(TXS).filter(k => k.startsWith(n + '|' + m.seq + '.')).sort(); b += ' >> ' + (ks.length ? ks.map(k => docD(n, m.seq, k)).join(' || ') : '(sem arquivo)'); }
    L.push(b);
  });
  return L.join('\n');
};
// saída em blocos de até 900 caracteres (o retorno do JS corta strings longas)
window.blocos = txt => { const B = []; let cur = ''; txt.split('\n').forEach(l => { while (l.length > 900) { if (cur) { B.push(cur); cur = ''; } B.push(l.slice(0, 900)); l = l.slice(900); } if ((cur + '\n' + l).length > 900) { B.push(cur); cur = l; } else cur = cur ? cur + '\n' + l : l; }); if (cur) B.push(cur); return B; };

// execução de multa: a sentença é a ÚLTIMA decisão de magistrado com estes textos (a extinção antiga da pena privativa fica antes)
window.RXS = /EXTIN|PREJUDICAD|PRESCRI|INDULTO|GRAÇA|ACOLHID|PROCEDENTE|JULGAD|ARQUIVAMENTO|REJEITAD|PAGAMENTO|QUITA/i;
window.anc = n => { const r = REC[n]; const ds = r.movs.filter(m => m.a && /Magistrad|Juiz|Juíza/i.test(m.resp) && !/^EXPEDI/.test(m.txt)); const s = [...ds].reverse().find(m => RXS.test(m.txt)); return s ? s.seq : r.sent; };
// 15 dias úteis a partir de "iniciados em", com o recesso de 20/12 a 20/01 suspenso (feriados: completar FER)
window.FER = new Set(['2026-09-07', '2026-10-12', '2026-11-02', '2026-11-20', '2026-12-08', '2027-01-01']);
window.util = d => { const k = d.toISOString().slice(0, 10); const md = (d.getMonth() + 1) * 100 + d.getDate(); return d.getDay() % 6 !== 0 && !FER.has(k) && !(md >= 1220 || md <= 120); };
window.fim15 = ini => { const d = new Date(ini); while (!util(d)) d.setDate(d.getDate() + 1); let c = 1; while (c < 15) { d.setDate(d.getDate() + 1); if (util(d)) c++; } return d; };
'analise ok';
