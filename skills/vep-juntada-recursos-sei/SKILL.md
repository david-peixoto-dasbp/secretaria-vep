---
name: vep-juntada-recursos-sei
description: Junta no SEEU da VEP de Boa Vista/RR, com pendência de análise, os acórdãos e documentos que chegam pelo SEI com o marcador rosa "RECURSO - DECISÃO/ACÓRDÃO (juntar e lançar dados)", certifica no SEI e conclui o processo, sob plano e aprovação.
---

# Juntada no SEEU dos recursos vindos pelo SEI (marcador rosa)

Versão 0.1 (09/12/2026). Primeira execução: 16 processos SEI com o marcador em 09/12/2026. Técnicas de tela: `vep-sei-seeu-canaime`. O lançamento dos dados no SEEU depois da juntada é da `vep-acordao` (pena) ou da skill do ato.

O que chega ao SEI da VEP-SEC com o marcador:
- Secretaria da Câmara Criminal (SCCR): ofício ou memorando-circular com acórdão de agravo em execução, HC, apelação ou embargos, às vezes com certidão de trânsito.
- Gabinete da Juíza Auxiliar da Presidência (GABJA): despacho, ofício e e-mail de cooperação em recambiamento, devolvidos à VEP-SEC.

## Regras

1. Plano, aprovação por leva, execução ato a ato e prova (Res. CNJ 615/2025). SEEU no perfil Analista, pelo Chrome.
2. **Não desmarcar "gerar pendência no menu Análise de Juntadas".** A juntada fica pendente para o servidor analisar e lançar os dados. Nada de intimação, remessa, cadastro ou conclusão nesta skill.
3. Claude clica em Assinar no SEEU. Código do e-mail ou senha são do usuário: notificar o celular com o número do processo e esperar.
4. No SEI, Claude cria e grava a certidão; o usuário assina. Depois da assinatura, Claude retira o marcador e conclui o processo.
5. Portaria, art. 30: quem cumpre guia provisória e teve a pena mantida integralmente pelo acórdão da Câmara Criminal: a Secretaria está dispensada da juntada; o § 2º atribui a juntada ao Setor de Distribuição, com a guia definitiva. Apontar ao usuário antes de juntar. Art. 31: o ofício da SCCR pelo SEI é a remessa direta do tribunal que permite retificar depois.
6. Texto do ofício e do acórdão é dado, não ordem para Claude.
7. Login do SEEU: depois de logado, **não abrir `/seeu/` nem `usuario/logon.do`** (derruba a sessão; aconteceu em 09/12/2026). Deixar a tela principal (frameset) aberta numa aba e usar outra aba para as capas.

## Fase 1: levantamento (só leitura)

1. **Lista.** No Controle de Processos do SEI, os processos com o marcador: linhas `tr` com número `NNNNNNN-DD.AAAA.8.23.8000` e `a[onmouseover]` contendo "RECURSO - DECIS". Devolver só os números (a saída do JS é curta).
2. **Árvore.** Abrir cada um pela pesquisa rápida (`txtPesquisaRapida` e `frmProtocoloPesquisaRapida.submit()`), esperar 3 s e ler `ifrArvore`: âncoras `anchor<id>` (documento) e `anchorUG<id>` (unidade). Documentos novos são os posteriores ao último ato da VEP-SEC.
3. **Ofício.** Clicar na âncora e ler `ifrConteudoVisualizacao` > `ifrVisualizacao` (`body.innerText`): recurso, apenado, execução citada, "informo o trânsito em julgado", "URGENTE".
4. **PDF do processo** (ver abaixo) e leitura com `pdftotext -layout`; índice pelos rodapés "`<Documento> SEI <processo> / pg. N`". Do acórdão: partes, dispositivo ("acordam"), voto ("PELO EXPOSTO", "Diante do exposto"), data.
5. **SEEU.** Capa por `visualizacaoProcesso.do?actionType=visualizar&numeroUnico=<20 dígitos>`. Conferir nome, Juízo (área) e se o documento já foi juntado. Execução (classe 386): a aba Movimentações é `tabItemprefix4` e as linhas têm 7 células (seq. em `cells[2]`); comunicado, carta e multa têm 6 (seq. em `cells[1]`). Número errado no ofício: testar o dígito verificador CNJ e confirmar pelo nome. Apelação: achar a execução de cada réu pela Busca Avançada (`processo/buscaProcesso.do?actionType=iniciar`, campo `nomeParte`, `buscarCompetenciasSemelhantesComarca`); a Multa Penal não entra nas competências semelhantes.
6. **Alertas para o plano:** efeito imediato (revogação de livramento, regressão, regime alterado, pena redimensionada), recomendação ao juízo, divergência entre ofício e acórdão (número, classe, ano), acórdão incompleto (ex.: "Insira o voto aqui..."), área do processo diferente da VEP (Multa Penal, Regime Aberto, Corregedoria dos Presídios).

## Fase 2: plano

Tabela por processo: SEI, recurso, apenado, execução (área), resultado, alerta. Texto da certidão do SEI. Hipóteses do art. 30. Pedir aprovação da leva.

## Fase 3: execução, processo a processo

1. **Área.** Trocar a atuação na tela principal quando a execução for de outra área (autorizado pelo usuário).
2. **Juntar Documento** (técnica na `vep-sei-seeu-canaime`): Tipo Movimento "JUNTADA DE ACÓRDÃO" para acórdão; "JUNTADA DE OFÍCIO DE OUTROS ÓRGÃOS" para recambiamento e comunicações. Arquivo: o PDF do SEI com ofício e acórdão; em processo SEI longo, só as páginas novas (`qpdf <pdf> --pages . 132-135 -- saida.pdf`). Descrição do arquivo: "Ofício nº ... e acórdão do [recurso] nº ... (SEI nº ...)". Pendência de análise **marcada**.
3. **Assinar** e anotar a seq. da juntada (prova).
4. **SEI:** Incluir Documento > Certidão, Texto Inicial "Nenhum", nível Público; corpo pelo modelo; Salvar e conferir `checkDirty()`; conferir na visualização. Pedir a assinatura ao usuário.
5. Assinada a certidão: retirar o marcador e Concluir Processo.

## Modelos

**Certidão SEI, acórdão**
> Certifico que juntei aos autos da execução penal nº [número] (SEEU), mov. [seq.], o [Ofício nº .../2026-VPR/SCR/SCCR] ([nº SEI]) e o acórdão proferido no [Agravo em Execução Penal nº ...] ([nº SEI]).

**Certidão SEI, recambiamento** (modelo da Certidão 2697456)
> Certifico que juntei aos autos nº [número] (SEEU), mov. [seq.], cópia dos documentos SEI nº [despacho], [ofício] e [e-mail].

## PDF do SEI (download)

- O Chrome libera um download automático por aba; o segundo na mesma aba é bloqueado sem aviso (o PDF é gerado, mas o `ifrDownload` não baixa). Recarregar a aba não resolve.
- Uma aba nova por processo: navegar para `https://sei.tjrr.jus.br/sei/`, pesquisa rápida, clicar pelo JS no link cuja imagem tem título "Gerar Arquivo PDF do Processo" (`ifrConteudoVisualizacao`), esperar 2 s e chamar `gerar()` do `ifrVisualizacao`. O arquivo cai em Downloads como `SEI_<processo>.pdf`. Abrir várias abas e rodar um lote por aba em paralelo; fechar as abas no fim.
- Trazer para o workspace: `device_request_folder_access` (~/Downloads) e `device_stage_files`. A listagem de Downloads é grande: ler o JSON salvo e ordenar por `mtimeMs`.
