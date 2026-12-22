---
name: "vep-sei-seeu-canaime"
description: "Técnicas validadas para operar pelo Chrome o SEI do TJRR, o SEEU (busca por CPF, juntada com upload, intimação, remessa, assinatura) e o Canaimé. Consultar antes de agir nesses sistemas."
---

# Técnicas de tela: SEI, SEEU e Canaimé

Validadas em 23/11/2026 no Chrome do trabalho; ampliadas em 24/11/2026 (Multa Penal: remessas, reenvio do DJ e finalização da conclusão em lote) em 09/12/2026 no Chrome de casa (PDF do SEI por aba, marcadores, juntada de acórdão, busca por nome em lote, sessão do SEEU) e em 10/12/2026 (bloco de assinatura, retirada de marcador e conclusão no SEI, seqs. por fetch) e em 11/12/2026 no Edge do trabalho (sessão do SEEU cai fora do quadro; upload, desarquivamento, evento de recaptura e concluso pelo quadro; leitura de PDF por texto). Complementa as regras de cada skill do cartório: esta skill diz **como** clicar, não **se** pode.

## Gerais

- Antes de usar o Chrome, perguntar se o usuário está no trabalho ou em casa e escolher o navegador pelo deviceId (ver memória `seeu`).
- Login, senha, código por e-mail e reCAPTCHA são do usuário. Quando aparecerem, avisar e esperar. Para o código do SEEU, mandar notificação ao celular com o número do processo.
- **Janela de aviso (alert/confirm) trava a aba:** a screenshot e o JS deixam de responder. Pedir ao usuário que leia e feche. Para evitar, antes do clique que pode gerar aviso, substituir na própria página `window.alert` e `window.confirm` por funções que guardam a mensagem (o confirm devolve `true` só quando a confirmação já estiver aprovada).
- **Saída do JS** é bloqueada se tiver URL com query, e-mail ou token. Devolver só strings curtas e trocar `= ? & @` por outro caractere.
- Menus de passar o mouse no SEEU falham com clique rápido. Clicar no menu, passar o mouse no submenu, esperar 1 s e conferir na screenshot antes de clicar.

## SEEU

**Estrutura:** frameset com `mainFrame`, que contém `userMainFrame`. Acesso pelo JS: `document.querySelector('[name=mainFrame]').contentDocument.querySelector('[name=userMainFrame]').contentDocument`. Nessa estrutura `find` e `read_page` não enxergam os campos.

**Abrir processo:** ícone de lupa do topo, digitar os 20 dígitos, Enter, clicar no resultado.

**Busca por CPF ou nome:** Processos > Busca > Avançada. Campo CPF/CNPJ ou Nome da Parte, marcar "Buscar competências semelhantes na mesma comarca", Pesquisar. Usar "Refazer Pesquisa" entre buscas. Fazer um teste de controle com CPF conhecido.

**Ler movimentações:** linhas `tr` com 6 ou mais células e `cells[2]` numérico (seq.). Para ver documentos, clicar no "+" da linha. Pelo JS, `cells[1].querySelector('a,img,span,i,button').click()`; clicar de novo fecha. As linhas de documento começam com "N.M Descrição:". O PDF abre em aba nova; no Edge o visualizador de PDF sai cinza na screenshot, então ler pelo texto (ver "Fluxo pelo quadro").

**Juntada com arquivo do Claude (upload):**
1. Na capa, clicar em "Juntar Documento". A página pode demorar e travar a screenshot por alguns segundos.
2. **Não levar o frame para a página principal.** Em 23/11/2026 funcionou, mas em 11/12/2026 derrubou a sessão duas vezes (capa aberta como página principal seguida de `fetch`; Juntar Documento como página principal seguido de "Digitar Texto"). Usar o upload pelo quadro descrito em "Fluxo pelo quadro". Se a sessão cair, parar e pedir login.
3. `file_upload` com o caminho do arquivo no workspace e a origem `https://seeu.pje.jus.br`. Arquivos do próprio workspace foram aceitos.
4. Tipo Movimento: combobox (`form_input`, valor `3` = CERTIDÃO). Descrição do arquivo enviado: select da linha (ex.: "Ofício (Outros)").
5. Certidão digitada: em "Tipo do Arquivo", digitar "Certid" e escolher "Certidão" na lista; "Digitar Texto" abre o editor (`CKEDITOR.instances.conteudoEditor`). Preencher com `setData(html)` e `input[name=descricao]`. Depois "Continuar", conferir a prévia e "Salvar".
6. Ordem: marcar o rádio da linha e clicar em "Mover Acima" (pode precisar de dois cliques). A certidão vai primeiro.
7. **Desmarcar "gerar pendência no menu Análise de Juntadas" por último**, porque volta marcado quando a página recarrega.
8. "Assinar" pede um código enviado por e-mail (vale cerca de 5 min). Notificar o usuário e esperar. Ao concluir, abre "Movimentar Processo" com o painel de Ações.

**Intimar Partes:** em "Partes - Executado", marcar o checkbox da linha do advogado (o ícone de informação mostra o nome; conferir), Prazo "Estipular em dias" e o número, clicar em Intimar. Gera "EXPEDIÇÃO DE INTIMAÇÃO" e "DISPONIBILIZADO NO DJ ELETRÔNICO".

**Remessa sempre pelo evento do documento** (padrão do usuário, 15/12/2026): abrir Realizar Remessa pelo menu "..." da movimentação que traz o documento de que o destinatário deve ter ciência (decisão, sentença, certidão ou atestado juntado), nunca por evento sem documento, como "ATO ORDINATÓRIO PRATICADO Incidente N - ... cadastrado". Vale para MP, Defensoria e, sobretudo, para a unidade prisional. Na remição, a remessa sai da linha da decisão, não do cadastro do incidente. Prova: a movimentação da remessa traz "Referente ao evento <documento> (seq. N)".

**Realizar Remessa ao MP:** rolar o diálogo, marcar "Enviar ao Ministério Público" (destino padrão: Promotoria de Execuções Penais de Boa Vista). Para a Finalidade, clicar no select, apertar Down e Enter: o clique na opção não pegou. As opções são CIÊNCIA, MANIFESTAÇÃO e RAZÕES/CONTRARRAZÕES. Preencher o prazo e clicar em "Realizar Remessa" no fim do diálogo.

**Realizar Remessa pelo JS (modal `remessaAutos.do`):** o modal é um iframe; achar o frame pelo `location.pathname`. Checkboxes `input[name=tipoRemessa]` com value `ministerioPublico`, `defensoriaPublica`, `distribuidor`, `entidadeRemessa`. MP: `codFinalidadeRemessa` (2 CIÊNCIA, 5 MANIFESTAÇÃO, 7 RAZÕES/CONTRARRAZÕES), `prazo`, `tipoContagemPrazo` 2 = dias úteis. Defensoria: `codFinalidadeRemessaDP`, `prazoDP`, `tipoContagemPrazoDP` (vem desmarcado). Valor por `value` mais evento `change`; o checkbox habilita os campos. **Preencher outro bloco devolve o prazo do MP ao padrão:** digitar os prazos por último e reconferir antes de `remessaButton`. Prova em "MOVIMENTAÇÕES REALIZADAS" da tela Movimentar Processo.

**Defesa cadastrada:** aba Partes, tabela Executado, coluna Advogados/Defensoria: "Parte sem advogado" ou "Defensoria Pública (Habilitada em ...)" = remessa à Defensoria; advogado = Intimar Partes.

**Pendências da capa:** ler os pares `td.label`/célula vizinha. Não procurar "Vista ao Ministério Público" no texto inteiro da página, porque as movimentações antigas têm o mesmo texto.

**Reenviar intimação com erro no DJ:** na linha "DISPONIBILIZADO NO DJ ELETRÔNICO Erro ao publicar intimação ... - Reenviar", clicar o link "Reenviar" (`/seeu/util/djen.do`, reenvioIntimacao). A capa recarrega sem mensagem; segundos depois surge a movimentação "A intimação enviada nesta data, estará disponível ... a partir do próximo dia útil" (prova).

**Finalizar Conclusão Pendente** (só com ordem do usuário): tela Movimentar Processo, `input[name=extraButton]`; sem aviso; prova "Conclusão pendente finalizada com sucesso!".

**Sessão compartilhada entre abas:** trocar de área numa aba troca em todas. Se o usuário estiver no SEEU em outra aba, conferir "Atuação:" na página antes de cada ato e perguntar antes de trocar de área.

**Prova:** aba Movimentações, as primeiras linhas com seq., data e evento.

**Fluxo em página principal (validado em 25/11/2026 em 12 juntadas; não usar desde 11/12/2026, porque derrubou a sessão; preferir o "Fluxo pelo quadro"):**
- Abrir a capa pela barra de endereço (`navigate`) em `visualizacaoProcesso.do?actionType=visualizar&numeroUnico=<20 dígitos>`: a sessão continua e `find` enxerga o file-input. Não abrir a raiz `/seeu/`: mostra a tela de login mesmo com a sessão viva. A Mesa do Analista aberta assim devolve "Erro geral".
- RSPE: na capa, o endereço `emitirRelatorioSituacaoProcessualExecutoria` está no HTML; baixar com `fetch` e guardar em `sessionStorage` (base64) antes de clicar em Juntar Documento; na tela da juntada, recriar o `File` e pôr em `input[name=arquivosFile]` por `DataTransfer`. Apagar o `sessionStorage` no fim.
- Juntada: `idTipoDocumento` = 3; depois de 2 s, `codTipoArquivo` = 37 e `descricaoTipoArquivo` = Certidão; botão `[id=digitarButton]` com valor "Digitar Texto"; `CKEDITOR.instances.conteudoEditor.setData`, Continuar, Salvar. Anexos: certidão carcerária pelo `file_upload` (tipo 134) e RSPE (tipo 139). Desmarcar a pendência de análise por último.
- Assinar: `celularButton` por clique real; com janela de 551 px fica em cerca de (1255, 503), com 607 px em cerca de (1258, 560); conferir na screenshot. Prova: a tela "Movimentar Processo" com a JUNTADA.
- Enviar Concluso na própria tela "Movimentar Processo": link cujo texto começa com "Enviar Concluso"; o diálogo `enviarConcluso.do` fica num frame (percorrer `window.frames`). Definir `codTipoConclusao`, `idAgrupador` e `idLogonResponsavel` (o SEEU às vezes traz outra magistrada) e só clicar em `enviarConclusoButton` depois de reler os três e o número do processo no diálogo. Prova: "MOVIMENTAÇÕES REALIZADAS ... CONCLUSOS PARA DECISÃO".
- Sessão expirada: a capa volta com o título "A sessao expirou"; parar, notificar o usuário e esperar o login.
- **Não abrir `usuario/logon.do?actionType=inicio`** (nem `usuario/areaAtuacao.do`) depois de logado: em 09/12/2026 isso derrubou a sessão. Deixar a tela principal (Mesa do Analista, com o seletor de área no topo) aberta numa aba e abrir as capas em outra. O login é pelo botão "Login Corporativo (PDPJ/Jus.br)", que abre janela do PDPJ: senha do usuário.

**Fluxo pelo quadro (validado em 11/12/2026 no 5002813-21.2023.8.04.0001: desarquivamento, juntada com 4 PDFs e certidão digitada, evento de recaptura e concluso urgente, sem queda de sessão):**
- Navegar só o `userMainFrame` (`w = window.frames[1].frames[0]`; `w.location.href = '/seeu/visualizacaoProcesso.do?actionType=visualizar&numeroUnico=<20 dígitos>'`). Nunca abrir página `.do` como página principal da aba. A raiz `/seeu/` só para o login. Obter `w` de novo depois de cada navegação.
- **Upload sem página principal:** abrir uma 2ª aba em `https://seeu.pje.jus.br/seeu/naoexiste.txt` (página estática, não derruba a sessão), pôr no `body` um `<input type="file" multiple aria-label="upload pdfs">`, achar com `find` e usar `file_upload` (arquivos copiados para `/home/claude`). Ler cada arquivo em base64 e guardar em `localStorage` (mesma origem, compartilhado entre as abas). Na aba do SEEU, dentro de `w`: `new w.File([bytes], nome, {type:'application/pdf'})` em `new w.DataTransfer()`, atribuir a `[name=arquivosFile].files` e disparar `change`; esperar cerca de 20 s para 4 arquivos. No fim, apagar o `localStorage` e fechar a 2ª aba.
- **RSPE:** `w.fetch` da URL `emitirRelatorioSituacaoProcessualExecutoria` achada no HTML da capa (devolve o PDF); guardar em `localStorage` e anexar junto.
- **Certidão digitada:** `idTipoDocumento` = 3 com `change`; `codTipoArquivo` = 37, `descricaoTipoArquivo` = Certidão e chamar `w.digitar()` (o `.click()` por JS no `digitarButton` não abriu). O editor abre no próprio quadro (`juntarDocumento.do`, `CKEDITOR.instances.conteudoEditor`): `setData(html)`, conferir na screenshot, "Continuar" e "Salvar" por clique real.
- **Descrições (`select[name=tipos]`):** 10053 Ofício de Outros Órgãos; 33 Termo de Audiência; 10439 Relatório da Audiência de Custódia; 10446 Certidão de Cumprimento do Mandado de Recaptura - Prisão; 139 Relatório da Situação Processual Executória; 134 Atestado de permanência e conduta carcerária. Trocar uma de cada vez com pausa de 2,5 s. O SEEU pode abrir uma aba com a prévia da certidão: fechar.
- **Assinar:** `celularButton` com `scrollIntoView({block:'center'})`; coordenada = centro do botão somado ao `getBoundingClientRect()` dos dois frames (`window.frames[1].frameElement` e `window.frames[1].frames[0].frameElement`); conferir na screenshot e clicar de verdade. Prova: "Dados registrados com sucesso" e a tela "Movimentar Processo". Os documentos apareceram com nível de sigilo "Segredo" sem marcar sigilo.
- **Desarquivar** (arquivado provisoriamente aguardando captura não tem "Juntar Documento"): substituir `w.confirm` e chamar `w.desarquivar()`. Prova: "PROCESSO DESARQUIVADO". Se a decisão mandou designar audiência, a capa passa a mostrar "Audiência: Agendar".
- **Evento de prisão (recaptura):** aba Eventos, "Adicionar", rádio PRISÃO/INÍCIO DE CUMPRIMENTO, "Novo Incidente". O formulário fica num frame (achar pelo texto "Hora para Ordenação"): `dataInicio`, `codTipoPrisao` (6 RECAPTURA/REINÍCIO DE CUMPRIMENTO; 5 PRISÃO EM FLAGRANTE; 2 PRISÃO PREVENTIVA; 3 PRISÃO DEFINITIVA), `observacao`, marcar os `input[name=selection]` dos processos criminais e `saveButton`. Prova: "ATO ORDINATÓRIO PRATICADO Evento N - PRISÃO/INÍCIO DE CUMPRIMENTO cadastrado"; a capa deixa de mostrar foragido.
- **Enviar Concluso pela capa** (sem a tela Movimentar Processo): no menu "..." da movimentação, a linha de `table.contextMenu` com `ENVIAR_CONCLUSO` no `onclick` abre `enviarConcluso.do` num frame. Campos: `codTipoConclusao` (15 DECISÃO), `idAgrupador`, `idLogonResponsavel`, `flagUrgente`, `tipoEnvioAgendado` = ENVIAR_IMEDIATAMENTE, `idAssessorResponsavel` sem assessor; reler tudo e o número do processo antes de `enviarConclusoButton`. Prova: "CONCLUSOS PARA DECISÃO" e "Pré-Analisar Conclusão: DECISÃO ... URGENTE" na capa. O mesmo menu tem Realizar Remessa, Intimar Partes e Arquivar.
- **Ler PDF de movimento sem screenshot:** `arquivo.do` redireciona ao S3, então o `fetch` a partir do SEEU falha. Navegar uma 2ª aba para `https://seeu.pje.jus.br` + o `href` do `arquivo.do`; já no S3, `fetch(location.href)`, descomprimir os streams FlateDecode com `DecompressionStream('deflate')` (pular os de `/Subtype /Image`; o dicionário vai de " obj" até "stream") e juntar as strings de `Tj` e `TJ`. Pegar a parte principal pelo texto (ex.: "Ante o exposto"). PDF escaneado (ex.: parecer do MP) só traz o carimbo: ler por screenshot. Fonte com subconjunto pode vir com letras trocadas.

**Ler em lote pelo texto (validado em 17/12/2026, 220 peças de 45 processos):** abrir a 2ª aba do S3 com `window.top.open(href)` a partir do SEEU; no SEEU, iframe oculto em `window.top` e listener de `message` que entrega o próximo `arquivo.do`; no S3, laço que espera o iframe mudar de endereço (**guardar o último endereço lido e esperar um diferente**, senão o texto de uma peça sai com a chave da seguinte), faz `fetch` e extrai o texto. Extrair com varredura linear das strings `( )` dos streams com `BT` e ` Tf`; regex com retrocesso travou a aba do S3, e aba travada do S3 trava toda nova abertura de PDF até o usuário fechá-la. Cada descompressão com tempo-limite de 1,5 s.

**Ler PDF escaneado por imagem (validado em 17/12/2026):** 2ª aba em `https://seeu.pje.jus.br/seeu/naoexiste.txt`; os `arquivo.do` buscados no SEEU (POST `tipoLayout=1`) vão para o `localStorage`; na 2ª aba, iframe de tela cheia com `src = href + '#page=N'`, espera de 6 s e `zoom` da página. Ciência do MP é quase sempre escaneada ("Ciente da decisão do mov. N"), mas o parecer pode trazer pedido (ex.: oposição ao semiaberto harmonizado, interposição de agravo): ler sempre. Certidão carcerária: `#page=99` cai na última página; esperar 9 s, rolar 7 a 8 cliques para cima e ler o histórico recente.

**Dispensa de análise de juntada (validado em 17/12/2026, 15 juntadas):** na capa, o link "Há N pendência de análise de juntada" abre `analisarJuntada.do` já filtrado pelo processo. Outro processo: `forms.analisarJuntadaForm.numeroProcesso` com os 20 dígitos e clique em `#searchButton` (é id, não name). Linhas com `input[name=idJuntadas]`; conferir tipo, data e autor de cada uma antes de marcar. Trocar `confirm` por função que devolve `true` e chamar `dispensar()` ("N registro(s) selecionado(s). Confirma a dispensa de análise?"). Aceita várias linhas do mesmo processo. Prova: filtrar de novo e ver 0 linhas. A coluna "Seq." dessa tela não é a seq. do processo. "Analisar" abre a análise de uma juntada por vez.

**Dispensa de análise de decurso (validado em 17/12/2026):** na capa, o link "aguardando análise de decurso de prazo" abre `intimacaoBusca.do`; o link da data do decurso abre `intimacao.do`, com "Analisar Decurso" (vai a `certificar.do`, certidão) e "Dispensar" (`dispensarAnaliseRecurso()`, confirm). Quando o SEEU já lançou "DECORRIDO PRAZO" e a parte nada pediu, Dispensar. Prova: a capa sem a pendência de intimações.

**Redistribuição (validado em 17/12/2026 no 0106523-20.2005, progressão ao aberto):**
1. Menu "..." da movimentação, `REDISTRIBUIR` (o quadro vai para `processoDistribuicao.do`).
2. Certidão digitada: `codTipoArquivo` 37, `descricaoTipoArquivo` "Certidão" e `digitar()`; `CKEDITOR.instances.conteudoEditor.setData(html)`; Continuar, Salvar e Assinar por clique real. Nesta assinatura o SEEU não pediu código.
3. Formulário de destino (validar na tela): Competência `tipoCompetenciaProcesso` 18 (Vara de Execução em Meio Aberto); Área de Varas `codAreaDeVaras` 3335 (Vara de Execuções Penais em Regime Aberto de Boa Vista; o padrão vem com a VEPEMA, 6546); Tipo `tipoDistribuicaoProcesso` 6 (Redistribuição Automática); Motivo `idMotivoRedistribuicaoProcesso` 5 (Alteração de Competência do Órgão). Valor e evento `change`, com 3 s entre um e outro.
4. **Classe Processual de destino é obrigatória:** digitar "Execução da Pena" no campo de texto e clicar em "386 - Execução da Pena" na lista. Matéria, Vara e Juiz ficam vazios.
5. Trocar `confirm` e `alert` e clicar em Finalizar. Prova: "REDISTRIBUÍDO PARA COMPETÊNCIA EXCLUSIVA EM RAZÃO DE ALTERAÇÃO DE COMPETÊNCIA DO ÓRGÃO" e o Juízo novo na capa.
6. **A certidão só entra nos autos com o Finalizar:** fechar a aba no meio perde a certidão assinada; recomeçar do passo 1.

**Sessão (17/12/2026):** o login do mesmo usuário em outro navegador ou máquina derruba a sessão ("A sessao expirou") e pode trocar a área de atuação (a capa passou a mostrar "TJRR - BOA VISTA - CORREGEDORIA DOS PRESIDIOS"). Conferir "Atuação:" na capa antes de ler pendências.

**Juntada de acórdão ou ofício recebido (validado em 09/12/2026):**
- Tipo Movimento (`idTipoDocumento`): 155 ACÓRDÃO - RECURSO DE AGRAVO; 84 ACÓRDÃO - RECURSO DE APELAÇÃO; 25 ACÓRDÃO; 37 OFÍCIO DE OUTROS ÓRGÃOS. Valor por `value` e evento `change`.
- `file_upload` no file-input achado pelo `find` ("Escolher arquivos"); o arquivo entra numa tabela com o select de descrição `tipo0` (46 Acórdão; 102 Ofício (Outros); 10053 Ofício de Outros Órgãos).
- Pendência de análise: checkbox `ckbsGerarPendenciaAnlaiseJuntada`, vem marcado.
- O select de descrição é `select[name=tipos]` (id `tipo0`). Esperar a linha do PDF na tabela e o endereço `juntarDocumento.do` antes de mexer.
- Depois do `file_upload` a página recarrega (juntarDocumento.do) e pode demorar mais de 20 s com o SEEU instável: esperar `readyState` completo e o `tipo0` existir antes de mexer.
- Assinar: botão "Assinar" no pé da página. Levar o botão ao centro com `scrollIntoView({block:'center'})` e clicar em cerca de (1255, 561) em janela de 607 px (ou (1255, 504) em 551 px); conferir na screenshot. Prova: a tela "Movimentar Processo" com a juntada; a seq. sai na capa. Coordenada geral: centro do botão por `getBoundingClientRect()` vezes 1366/`innerWidth` (em 10/12/2026, janela de 1517 x 612 CSS: (1411, 561) virou (1258, 504) na screenshot). Processo arquivado não tem o botão "Juntar Documento". Na primeira assinatura da sessão abre "Confirme seu código" (6 caixas, código no e-mail, vale 5 min, botão Reenviar): é do usuário; dizer o nome exato da aba onde a janela está.
- Comunicado de Mandado de Prisão fica no juízo "TJRR - BOA VISTA - CORREGEDORIA DOS PRESIDIOS": na área da VEP a capa não mostra "Juntar Documento"; trocar a área.

**Capa e busca sem abrir telas:**
- Movimentações: em execução (classe 386) a aba é `tabItemprefix4` e as linhas têm 7 células (seq. em `cells[2]`); em comunicado, carta e multa, 6 células (seq. em `cells[1]`).
- Busca por nome em lote: na página `processo/buscaProcesso.do?actionType=iniciar`, preencher `nomeParte` e `buscarCompetenciasSemelhantesComarca` do `processoBuscaForm` e fazer `fetch` POST de `new URLSearchParams(new FormData(f))` para `f.action`; decodificar em ISO-8859-1 e ler as linhas com número CNJ. Teste de controle com nome conhecido. A Multa Penal não entra nas competências semelhantes. Homônimos: conferir pela capa (mãe) ou pelos processos criminais.

## SEI do TJRR

- **Abrir processo:** campo "Pesquisar..." do topo (achar com `find`, porque a posição muda), número e Enter. O painel mostra "Processo aberto nas unidades". Pelo JS: `txtPesquisaRapida.value=<número>` e `frmProtocoloPesquisaRapida.submit()`.
- **Marcadores** no Controle de Processos: o nome está no `onmouseover` (`infraTooltipMostrar`) dos links da linha. **Árvore:** `ifrArvore`, âncoras `anchor<id>` (documento) e `anchorUG<id>` (unidade). Documento interno: clicar a âncora e ler `ifrConteudoVisualizacao` > `ifrVisualizacao` (`body.innerText`).
- **PDF do processo (09/12/2026):** o Chrome libera um download automático por aba; do segundo em diante, na mesma aba, o PDF é gerado mas não baixa, sem aviso. Abrir uma aba nova por processo, navegar para `https://sei.tjrr.jus.br/sei/`, pesquisa rápida, clicar pelo JS no link com imagem "Gerar Arquivo PDF do Processo" e chamar `gerar()` do `ifrVisualizacao`. Cai em Downloads como `SEI_<processo>.pdf`; trazer com `device_request_folder_access` (~/Downloads) e `device_stage_files`. Fechar as abas.
- **Incluir documento:** selecionar a raiz do processo na árvore; "Incluir Documento" é o primeiro ícone da barra (a posição muda com a largura da árvore: conferir na screenshot, porque um clique errado abriu "Acompanhamento Especial"). Tipos usados: "Ofício" e "Certidão".
- **Formulário:** Texto Inicial "Documento Modelo" mais o protocolo de um documento anterior da VEP-SEC (mantém cabeçalho e estilos); ou "Nenhum" para certidão. Preencher Descrição, Nível de Acesso Público e clicar em Salvar.
- **Editor sem janela solta:** o SEI abre o editor em popup, fora das abas controladas. Não clicar em "Editar Conteúdo". Ao salvar um documento novo, o SEI chama `window.open` sozinho: antes do Salvar, trocar `window.open` da página e do `ifrConteudoVisualizacao` por função que só guarda o endereço. Aberto pelo `location.href`, o editor fica em "Carregando..." na primeira carga: dar `location.reload()` (validado em 09/12/2026 em 11 certidões; roteiro completo na `vep-juntada-recursos-sei`). Com o documento selecionado na árvore, rodar na aba do processo: `const w=document.getElementById('ifrConteudoVisualizacao').contentWindow; location.href=new URL(w.linkEditarConteudo, w.location.href).href;`. O editor abre na própria aba.
- **Seções:** `CKEDITOR.instances`, editáveis com `readOnly=false`. No ofício feito por modelo, em ordem: data, destinatário, assunto e referências, corpo. Na certidão com texto "Nenhum", só o corpo. Manter as classes (`Texto_Justificado_Recuo_Primeira_Linha`, `Texto_Alinhado_Direita`).
- **Salvar e confirmar:** clicar em "Salvar" na barra do editor e verificar `checkDirty()` em todas as seções. **Se continuar `true`, não gravou.** Clicar dentro do texto, substituir alert e confirm e salvar de novo. Voltar com conteúdo não salvo dispara "Leave site?".
- **Conferir antes da assinatura:** voltar ao processo (navigate back), abrir o documento na árvore e ler na visualização o texto e o número da versão. Só então pedir a assinatura.
- **Bloco de assinatura:** link "Incluir em Bloco de Assinatura" da barra do documento; `btnNovoAssinatura` cria o bloco (`txtDescricao`, Salvar) e `sbmIncluir` inclui. Na lista de blocos, `acaoAssinar('<nº>')` abre a janela de assinatura para o usuário digitar a senha. Conferir as assinaturas na página do bloco (clicar no nº). "Erro configurando atributo INFRA_RA na cache": repetir.
- **Marcador e conclusão:** "Gerenciar Marcador" e `acaoRemover(...)` com `confirm` substituído; "Concluir Processo", `optSomenteConcluir`, Salvar. Prova: "Processo não possui andamentos abertos." Roteiro por JS na `vep-juntada-recursos-sei`.
- **Adicionar marcador:** "Gerenciar Marcador", botão "Adicionar"; a lista de marcadores é um menu próprio (clicar e escolher pela imagem) que grava `hdnIdMarcador`; pelo JS basta pôr o id em `hdnIdMarcador`, o texto em `txaTexto` e clicar em Salvar. Ids: 4707 "Aguardando resposta" (amarelo). Prova: a lista "Marcadores do Processo" com o texto e a data.
- **Voltar do editor:** o "voltar" do navegador pode cair em outro processo; navegar para `https://sei.tjrr.jus.br/sei/` e pesquisar.
- **E-mail pelo SEI (validado em 10/12/2026):** com o documento selecionado, o link "Enviar Documento por Correio Eletrônico" chama `enviarEmailDocumento()`; abrir `linkDocumentoEnviarEmail` (do `ifrConteudoVisualizacao`) na própria aba. De: `selDe` (varaexecucaopenal@tjrr.jus.br). Para: clicar no campo, digitar o endereço e Enter (vai para `hdnDestinatario`). `txtAssunto`, `txaMensagem`; o documento já vem em `hdnDocumentos`. Botão `button[name=btnEnviar]`. Sai o aviso "E-mail enviado" (fechar com Enter) e o SEI cria sozinho o documento "E-mail <nº>" no processo, que é o comprovante. O envio só com a confirmação do usuário (destinatário, assunto, mensagem e anexos).
- Assinar no SEI é ato do usuário. Enviar também, salvo quando a skill do ato autoriza: processo SEI de recurso cuja execução tramita em outro juízo, que Claude certifica e envia direto à vara correspondente (`vep-juntada-recursos-sei`, regra 11; 22/12/2026).

## Canaimé

- Login em `canaime.com.br/sgp2rr/`, com reCAPTCHA (usuário). Pode aparecer anúncio sobreposto: botão "Fechar".
- Pesquisa por NOME (sem acento) no campo ao lado do seletor e "Pesquisar". O resultado mostra ID, unidade e ala (zoom para ler).
- Clicar no nome abre a ficha; "Certidão Carc." abre aba nova `areas/impressoes/UND_CertidaoCarceraria.php?id_cad_preso=<id>`. `get_page_text` lê a certidão inteira. Fechar a aba depois.
- **Certidão em PDF por capturas (validado em 25/11/2026 em 8 processos, sem o computador do usuário ligado):**
  1. Na aba da certidão: conferir nome e mãe com a capa do SEEU; anotar `document.documentElement.scrollHeight` (H); passar o mouse em (1300, 300) para o cursor não sair na imagem.
  2. Para y = 0, 530, 1060... e um último em H menos 551 (scroll máximo): `scrollTo(0,y)` e `zoom` da região [0,0,716,551] com **scale 1**. Com scale menor, o arquivo salvo em disco também sai reduzido e não serve. Se o último salto deixar buraco (y anterior + 551 < H menos 551), tirar uma captura extra no meio.
  3. Montar com `skills/vep-sei-seeu-canaime/scripts/mk.sh NOME H y1 y2 ...` do repositório secretaria-vep (variável CAPDIR = pasta onde o zoom salva as imagens). O script pega as últimas N imagens e **as ordena pela sobreposição de 21 px entre capturas vizinhas**, porque imagens do mesmo lote têm a mesma hora e a ordem por data embaralha as páginas (erro de 25/11/2026: CC do 0800544-60.2019 e do 0013017-72.2014 juntadas fora de ordem). Ele imprime a diferença em cada par: tudo perto de zero é a prova. Depois `cc.py` cola cada captura no seu y, corta páginas A4 em linhas brancas e salva em JPEG 88 (até cerca de 3 MB; o `file_upload` aceita até 3,8 MB).
  4. Conferir a primeira e a última página (miniatura) antes de juntar.
- A unidade "SAÍDA" na lista indica que a pessoa saiu do sistema. O histórico da certidão diz para onde foi.

## PROJUDI

O SSO (Autentikey) pede a senha do usuário e a Consulta Pública tem CAPTCHA. Sem o usuário, confirmar dados por outras fontes oficiais.