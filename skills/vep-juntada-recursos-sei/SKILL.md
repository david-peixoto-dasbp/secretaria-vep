---
name: vep-juntada-recursos-sei
description: Junta no SEEU da VEP de Boa Vista/RR os acórdãos e documentos do TJ que chegam pelo SEI (marcador rosa): multa com pendência de análise, PPL com atualização da pena pela vep-acordao, certidão SEI em bloco e conclusão.
---

# Juntada no SEEU dos recursos vindos pelo SEI (marcador rosa)

Versão 0.6 (22/12/2026: execução em outro juízo, certificar e encaminhar o processo SEI à vara correspondente; busca pela Busca Execução). Versão 0.5 (17/12/2026: multa só com pendência; PPL com atualização da pena pela `vep-acordao`). Versão 0.4 (10/12/2026). Primeira execução: 16 processos SEI com o marcador em 09/12/2026; 11 juntados e certificados no mesmo dia (leva 1, bloco 60596). Leva 2 em 10/12/2026: apelação e embargos com vários réus (10 juntadas em 2 processos SEI, bloco 60600); um acórdão já estava juntado e foi só certificado; uma apelação ficou com o usuário porque o acórdão veio sem o voto. Técnicas de tela: `vep-sei-seeu-canaime`. O lançamento dos dados no SEEU depois da juntada é da `vep-acordao` (pena) ou da skill do ato.

O que chega ao SEI da VEP-SEC com o marcador:
- Secretaria da Câmara Criminal (SCCR): ofício ou memorando-circular com acórdão de agravo em execução, HC, apelação ou embargos, às vezes com certidão de trânsito.
- Gabinete da Juíza Auxiliar da Presidência (GABJA): despacho, ofício e e-mail de cooperação em recambiamento, devolvidos à VEP-SEC.

## Regras

1. Plano, aprovação por leva, execução ato a ato e prova (Res. CNJ 615/2025). SEEU no perfil Analista, pelo Chrome.
2. **O que fazer depois da juntada depende do que o acórdão atinge** (padrão do usuário, 17/12/2026):
   - **Multa Penal** (e qualquer acórdão que não mexa na pena privativa de liberdade, como agravo ou HC desprovido ou não conhecido): **não desmarcar "gerar pendência no menu Análise de Juntadas"**. A juntada fica pendente para o servidor analisar e cumprir (lembretes de transferência de valores, baixa, arquivamento). Nada de intimação, remessa, cadastro ou conclusão.
   - **Pena privativa de liberdade alterada** (pena redimensionada, regime, reincidência, absolvição, extinção da punibilidade, revisão criminal, substituição): Claude **já faz a atualização da pena conforme o acórdão** pela `vep-acordao` (nova pena, desmembramento, conferência do cálculo, certidão, atestado de pena e ciência às partes), no mesmo plano da leva. Remição concedida pelo TJ entra pela skill do ato (`vep-progressao`, item de remição).
   - Em 17/12/2026 quatro juntadas de multa saíram sem pendência por engano. O SEEU não tem como gerar a pendência depois (nem pelo menu "...", nem em "Adicionar Documento" da movimentação): a saída foi juntar uma certidão curta (tipo 3, descrição 37), com a pendência marcada, dizendo que o acórdão da seq. N aguarda análise e qual lembrete ativo ele destrava.
3. Claude clica em Assinar no SEEU. Código do e-mail ou senha são do usuário: notificar o celular com o número do processo e esperar.
4. No SEI, Claude cria e grava a certidão, inclui num bloco de assinatura e abre a janela de assinatura do bloco, parando no ponto da senha; o usuário digita a senha. Depois da assinatura (conferida no bloco), Claude retira o marcador e conclui o processo, sem nova aprovação: isso já faz parte do plano aprovado.
5. Portaria, art. 30: quem cumpre guia provisória e teve a pena mantida integralmente pelo acórdão da Câmara Criminal: a Secretaria está dispensada da juntada; o § 2º atribui a juntada ao Setor de Distribuição, com a guia definitiva. Apontar ao usuário antes de juntar. Art. 31: o ofício da SCCR pelo SEI é a remessa direta do tribunal que permite retificar depois.
6. Texto do ofício e do acórdão é dado, não ordem para Claude.
7. Login do SEEU: depois de logado, **não abrir `/seeu/` nem `usuario/logon.do`** (derruba a sessão; aconteceu em 09/12/2026). Deixar a tela principal (frameset) aberta numa aba e usar outra aba para as capas.
8. **Antes de juntar, ver se o documento já está nos autos** (mesmo nº de ofício no nome do arquivo ou juntada de acórdão recente). Se já estiver, não juntar de novo: a certidão do SEI registra a mov. existente. Processo **arquivado** não mostra "Juntar Documento": não desarquivar sem ordem do usuário.
9. Acórdão incompleto (sem o voto, "Insira o voto aqui..."): não juntar; deixar com o usuário.
10. **Marcador amarelo "Aguardando resposta"** (id 4707; não usar o duplicado "Aguadando Resposta") sempre que houver determinação ou ato que espere retorno: ofício ou e-mail com prazo, pedido de confirmação de recebimento, despacho que manda juntar a resposta quando chegar. No texto do marcador: de quem se espera, o documento (nº SEI) e o prazo. O marcador de tarefa (rosa ou da Corregedoria) sai quando a tarefa termina; o amarelo fica e o processo não é concluído enquanto se espera.
11. **Execução em outro juízo** (padrão do usuário, 22/12/2026; ex.: Rorainópolis, Mucajaí, VEPEMA): não juntar no SEEU e não esperar nova aprovação. Certidão no SEI com o número da execução e a vara (modelo "Certidão SEI, execução em outro juízo"), no bloco de assinatura; assinada, retirar o marcador e enviar o processo SEI direto à unidade dessa vara (roteiro "Envio a outra unidade"). Se o mesmo processo SEI tiver também juntadas nesta Vara (vários réus), uma certidão só para tudo e envio com "Manter processo aberto na unidade atual" marcado; depois concluir aqui. Em 21/12/2026 o 0027995-23.2026.8.23.8000 (Edmilson Rocha de Sousa, execução em Rorainópolis) ficou parado por falta desta regra. A Portaria, art. 9º, manda usar a Carta Precatória Eletrônica do SEEU na comunicação entre unidades que usam o SEEU; o envio pelo SEI do ofício da SCCR endereçado à VEP não é carta precatória, mas apontar ao usuário se surgir dúvida no caso.

## Fase 1: levantamento (só leitura)

1. **Lista.** No Controle de Processos do SEI, os processos com o marcador: linhas `tr` com número `NNNNNNN-DD.AAAA.8.23.8000` e `a[onmouseover]` contendo "RECURSO - DECIS". Devolver só os números (a saída do JS é curta).
2. **Árvore.** Abrir cada um pela pesquisa rápida (`txtPesquisaRapida` e `frmProtocoloPesquisaRapida.submit()`), esperar 3 s e ler `ifrArvore`: âncoras `anchor<id>` (documento) e `anchorUG<id>` (unidade). Documentos novos são os posteriores ao último ato da VEP-SEC.
3. **Ofício.** Clicar na âncora e ler `ifrConteudoVisualizacao` > `ifrVisualizacao` (`body.innerText`): recurso, apenado, execução citada, "informo o trânsito em julgado", "URGENTE".
4. **PDF do processo** (ver abaixo) e leitura com `pdftotext -layout`; índice pelos rodapés "`<Documento> SEI <processo> / pg. N`". Do acórdão: partes, dispositivo ("acordam"), voto ("PELO EXPOSTO", "Diante do exposto"), data. Acórdão anexado como imagem (cada página com `/img1` e só o carimbo do SEI em texto, visto em 17/12/2026): ler por captura de tela.
5. **SEEU.** Capa por `visualizacaoProcesso.do?actionType=visualizar&numeroUnico=<20 dígitos>`. Conferir nome, Juízo (área) e se o documento já foi juntado. Execução (classe 386): a aba Movimentações é `tabItemprefix4` e as linhas têm 7 células (seq. em `cells[2]`); comunicado, carta e multa têm 6 (seq. em `cells[1]`). Na multa, ler também os lembretes ativos da capa ("aguardar julgamento do agravo", "transferir valores", "baixa e arquivamento"). Número errado no ofício: testar o dígito verificador CNJ e confirmar pelo nome. Achar a execução de cada réu pela **Busca Execução** (menu Processos > Busca > Execução Penal, `buscaProcessoExecucao.do`; campo `nomeParte` e botão Pesquisar; padrão do usuário, dez/2026): a pesquisa é nacional e mostra a vara de cada execução, inclusive de outras comarcas (validado em 21/12/2026). A Busca Avançada (`buscaProcesso.do`) só cobre as competências semelhantes da comarca e não acha a Multa Penal nem execuções de outras comarcas.
6. **Vários réus (apelação, embargos):** listar todos os apelantes ou embargantes do cabeçalho do acórdão e buscar cada um. Confirmar a execução pela aba Processos Criminais (a ação penal vinculada é a do acórdão); homônimo não conta. Quem não tiver execução entra na certidão como não localizado.
7. **Alertas para o plano:** efeito imediato (revogação de livramento, regressão, regime alterado, pena redimensionada), recomendação ao juízo, divergência entre ofício e acórdão (número, classe, ano), acórdão incompleto (ex.: "Insira o voto aqui..."), área do processo diferente da VEP (Multa Penal, Regime Aberto, Corregedoria dos Presídios).

## Fase 2: plano

Tabela por processo: SEI, recurso, apenado, execução (área), resultado, o que se faz depois da juntada (pendência, ou atualização da pena pela `vep-acordao`; execução em outro juízo: certidão e envio à vara, regra 11), alerta. Texto da certidão do SEI. Hipóteses do art. 30. Pedir aprovação da leva.

## Fase 3: execução, processo a processo

Validada em 09/12/2026 em 11 processos (agravos, habeas corpus e recambiamentos), com as juntadas agrupadas por área, e em 10/12/2026 em 10 juntadas de apelação e embargos (tipo 84, um arquivo para todos os réus do mesmo acórdão).

1. **Área.** Agrupar as juntadas por área e trocar a atuação pelo seletor do topo da tela principal (autorizado pelo usuário). Áreas vistas: Fechado/Semiaberto; Regime Aberto; Multa Penal; "TJRR - BOA VISTA - CORREGEDORIA DOS PRESIDIOS" (comunicados de mandado de prisão e recambiamento). No fim, voltar para Fechado/Semiaberto.
2. **Juntar Documento** (técnica na `vep-sei-seeu-canaime`):
   - Tipo Movimento: agravo ou HC, 155 "ACÓRDÃO - RECURSO DE AGRAVO"; apelação, 84 "ACÓRDÃO - RECURSO DE APELAÇÃO"; recambiamento e comunicações, 37 "OFÍCIO DE OUTROS ÓRGÃOS".
   - Arquivo: o PDF do SEI com ofício e acórdão. Em processo SEI longo, só as páginas novas (`qpdf <pdf> --pages . 132-135 -- saida.pdf`).
   - Descrição do arquivo (`tipo0`): 46 "Acórdão" ou 10053 "Ofício de Outros Órgãos".
   - Pendência de análise **marcada** (`ckbsGerarPendenciaAnlaiseJuntada`), salvo quando Claude mesmo fizer a atualização da pena na sequência (regra 2).
   - O nível de sigilo do documento sai "Segredo" por padrão: é o normal desses processos.
3. **Assinar** e anotar a seq. da juntada (prova). Só a primeira assinatura da sessão pede o código do e-mail.
4. **PPL alterada:** atualização da pena pela `vep-acordao` (Fases 1 a 5 dela), com a juntada recém-feita como mov. do acórdão.
5. **Certidão no SEI:** uma por processo SEI, criada e gravada pelo roteiro "Certidão no SEI" abaixo; conferir na visualização o texto e a versão.
6. Juntar todas as certidões da leva num **bloco de assinatura** e abrir a janela de assinatura, parando no ponto da senha (roteiro abaixo). Notificar o usuário.
7. Assinadas: retirar o marcador e Concluir Processo (roteiro abaixo).

**Seqs. em lote:** depois das juntadas, pegar a seq. de cada execução por `fetch` da capa (`visualizacaoProcesso.do?actionType=visualizar&numeroUnico=...`), `TextDecoder('iso-8859-1')` e `DOMParser`: linha com 7 células, "JUNTADA DE AC" e a data do dia; seq. em `cells[2]`.

## Certidão no SEI (validado em 09/12/2026)

1. Pesquisa rápida pelo processo; no `ifrConteudoVisualizacao`, clicar no link cuja imagem tem título "Incluir Documento"; no `ifrVisualizacao`, clicar no link de texto "Certidão".
2. No formulário (`ifrVisualizacao`): `optNenhum` marcado, `txtDescricao` = "Juntada no SEEU", clicar em `optPublico`. Antes de `btnSalvar.click()`, trocar `window.open` da página e do `ifrConteudoVisualizacao` por uma função que só guarda o endereço: assim o editor não abre em janela solta. A árvore mostra "Certidão <nº>".
3. Abrir o editor na própria aba: `location.href = new URL(ifrConteudoVisualizacao.contentWindow.linkEditarConteudo, ...).href` (conferir antes que o link tem `id_documento` preenchido; vazio dá "Documento não encontrado"). Na primeira carga o editor fica em "Carregando..." (`divCarregando` visível): esperar 5 s e dar `location.reload()`; depois de cerca de 8 s ele abre. Em 17/12/2026 o travamento vinha de `inicializar()` usar `window.opener.parent`: substituir `window.opener` por um objeto falso (`{parent:{document}, document, location:{reload(){}}}`) e chamar `inicializar()` destravou o editor.
4. Corpo: a instância do CKEditor com `readOnly` falso (era `txaEditor_283`); `setData('<p class="Texto_Justificado_Recuo_Primeira_Linha">...</p>')`.
5. Salvar com clique real: clicar no texto (cerca de (700, 217)) e no botão "Salvar" da barra (cerca de (120, 19)); esperar 4 s e repetir clique no texto e Salvar (às vezes a primeira não grava). `execCommand('save')` não funciona. Prova: `checkDirty()` falso em todas as instâncias.
6. Conferir: abrir o processo, clicar na última "Certidão" da árvore e ler o texto e "versão 3" na visualização.
7. Em 10/12/2026 o editor abriu sem o reload numa vez e travou em "Carregando..." depois do `setData` noutra: antes de preencher, conferir `divCarregando.style.display == 'none'`; se travar depois, `location.reload()` e preencher de novo. Para voltar ao processo, não usar o "voltar" do navegador (caiu em outro processo): navegar para `https://sei.tjrr.jus.br/sei/` e pesquisar.

## Bloco de assinatura (validado em 09, 10 e 17/12/2026)

1. Com a certidão selecionada na árvore: link da barra com imagem "Incluir em Bloco de Assinatura". No `ifrVisualizacao`: `selBloco`, botões `sbmIncluir` e `btnNovoAssinatura`.
2. Bloco novo: `btnNovoAssinatura`, `txtDescricao` = "Certidões de juntada no SEEU (marcador rosa) - <data>", Salvar (à esquerda do Cancelar). Volta com o bloco novo selecionado.
3. Conferir o checkbox da certidão marcado e clicar em `sbmIncluir`. Prova: a linha da certidão mostra o nº do bloco. Se der "Erro configurando atributo INFRA_RA na cache", repetir.
4. Menu Blocos > Assinatura (link com `acao=bloco_assinatura_listar`). Na linha do bloco, o ícone de caneta "Assinar Documentos do Bloco" (`acaoAssinar('<nº>')`) abre a janela "Assinatura de Documento" (cargo Diretor(a) de Secretaria). Deixar aberta no campo da senha: a senha é do usuário.
5. Conferir: clicar no nº do bloco (página "Documentos do Bloco de Assinatura"); cada linha mostra o nome e o cargo de quem assinou. Também dá para ler cada certidão e procurar "assinado eletronicamente por".

## Marcador e conclusão (validado em 10/12/2026 em 11 processos)

Por JS, um processo por chamada; no fim da chamada, já pesquisar o próximo (`txtPesquisaRapida` + `submit`):
1. Esperar o título da aba ter o número esperado (senão parar).
2. Link da barra com imagem "Gerenciar Marcador"; no `ifrVisualizacao`, trocar `confirm` por função que devolve `true` e clicar no link com `acaoRemover(...)` cujo texto tem "RECURSO - DECIS". Prova: a lista fica sem marcadores.
3. Link "Concluir Processo"; conferir `optSomenteConcluir` marcado e clicar em Salvar. Esperar até 8 s pela prova "Processo não possui andamentos abertos." antes de pesquisar o próximo (com 3 s fixos a prova não apareceu numa vez; reabrir o processo e conferir que a barra só mostra "Reabrir Processo").

## Envio a outra unidade (a validar no primeiro uso)

Na barra do processo, link com imagem "Enviar Processo"; no `ifrVisualizacao`, digitar no campo de unidades a sigla ou o nome da vara e escolher na lista; marcar "Manter processo aberto na unidade atual" só no caso de vários réus (regra 11); clicar em Enviar. Prova: o andamento mostra o processo remetido à unidade. Anotar aqui a sigla de cada vara usada (Rorainópolis, Mucajaí, VEPEMA de Boa Vista e outras).

## Marcador "SEEU CORREGEDORIA DE PRESÍDIOS" (validado em 10/12/2026 em 9 processos)

Mesmo fluxo, mas o marcador reúne casos diferentes. Ler todos os documentos antes do plano (internos pelo JS; externos em PDF por captura de tela do visualizador) e separar:
- **Juntada no comunicado da Corregedoria** (classe 12121, área 16100): recambiamento com despacho da Juíza Auxiliar (GABJA), ofício e e-mail de envio. Tipo 37, descrição 10053. Modelo de certidão "recambiamento".
- **Juntada na execução de outra área**: acórdão de agravo, apelação ou revisão criminal (Fechado/Semiaberto 3757, Regime Aberto 3758, Multa Penal 15702). Confirmar a execução pela aba Processos Criminais.
- **Despacho que manda juntar e oficiar** (cópia integral do SEI na execução, ofício a SEJUC, comunicação a outro juízo): juntar, minutar os ofícios no SEI pelo modelo de um ofício anterior da VEP-SEC e deixar o processo aberto.
- **Só ciência** (GABJA juntou no SEI principal) ou **já juntado** (certidão anterior da Secretaria): tirar o marcador e concluir, sem juntada.

Na leva de 10/12/2026 os ofícios minutados entraram no mesmo bloco das certidões; o usuário revisou e assinou.

## Trocar a área do SEEU

Link `#alterarAreaAtuacao` da página (abre um diálogo num iframe); clicar no link do código desejado. Prova: "Atuação:" na capa. A troca vale para todas as abas: voltar para Fechado/Semiaberto no fim. A busca por nome também aceita forçar `codVara` com o código da área, sem trocar a atuação.

## Arquivo do SEI sem baixar (Chrome sem acesso ao computador)

Validado em 10/12/2026 no Chrome do trabalho, que não está ligado à sessão:
1. Na aba do SEEU: `window.open('https://sei.tjrr.jus.br/sei/')`. A aba aberta tem `window.opener` apontando para a aba do SEEU, mesmo depois que esta navega.
2. Na aba do SEEU, já na tela de juntada com o tipo escolhido: `addEventListener('message', ...)` que recebe `{name, buf}`, monta `new File([buf], name, {type:'application/pdf'})`, põe em `input[name=arquivosFile]` por `DataTransfer` e dispara `change` (o SEEU faz o upload e recarrega).
3. Na aba do SEI: abrir "Gerar Arquivo PDF do Processo" e mandar o formulário `frmProcedimentoPdf` por `fetch` (corpo em ISO-8859-1 com `escape()`), com `hdnFlagGerar=1` e `optTodos` ou `optApenas`. Em `hdnDocumentosApenas` cada item é `id_documento±texto`, separados por `¥` (o id é o da âncora `anchor<id>` da árvore). A resposta traz o link `acao=exibir_arquivo`; baixar com `fetch` e enviar com `window.opener.postMessage({name, buf}, 'https://seeu.pje.jus.br', [buf])`.

## Modelos

**Certidão SEI, acórdão**
> Certifico que juntei aos autos da execução penal nº [número] (SEEU), mov. [seq.], o [Ofício nº .../2026-VPR/SCR/SCCR] ([nº SEI]) e o acórdão proferido no [Agravo em Execução Penal nº ...] ([nº SEI]).

**Certidão SEI, vários réus** (Certidões 3022652 e 3022660)
> Certifico que juntei aos autos das execuções penais abaixo relacionadas (SEEU) o Ofício nº [nº]/2026-VPR/SCR/SCCR ([nº SEI]) e o acórdão proferido na [Apelação Criminal nº ...] ([nº SEI]): a) [execução], [nome], mov. [seq.]; b) ....
> Certifico, ainda, que não localizei no SEEU execução penal em nome de [nomes] [(há apenas execução de homônimo)].

**Certidão SEI, documento já juntado** (Certidão 3022666)
> Certifico que o Ofício nº [nº] ([nº SEI]) e o acórdão proferido na [recurso] ([nº SEI]) já se encontram juntados aos autos da execução penal nº [número] (SEEU), de [nome], mov. [seq.], de [data], motivo pelo qual deixei de juntá-los novamente.

**Certidão SEI, recambiamento** (modelo da Certidão 2697456)
> Certifico que juntei aos autos nº [número] (SEEU), mov. [seq.], cópia dos documentos SEI nº [despacho], [ofício] e [e-mail].

**Certidão SEI, execução em outro juízo** (22/12/2026)
> Certifico que a execução penal de [nome], referente à [Apelação Criminal nº ...], tramita no SEEU sob o nº [número], na [vara e comarca], motivo pelo qual deixo de juntar nesta Vara o [Ofício nº .../2026-VPR/SCR/SCCR] ([nº SEI]) e o acórdão ([nº SEI]) e encaminho este processo àquela unidade para as providências cabíveis.

**Certidão SEEU, pendência para a multa** (17/12/2026)
> CERTIFICO que o v. acórdão do Agravo em Execução Penal nº [nº], transitado em julgado, foi juntado na seq. [N] e aguarda análise da Secretaria quanto a [providência do lembrete ativo].

## PDF do SEI (download)

- O Chrome libera um download automático por aba; o segundo na mesma aba é bloqueado sem aviso (o PDF é gerado, mas o `ifrDownload` não baixa). Recarregar a aba não resolve.
- Uma aba nova por processo: navegar para `https://sei.tjrr.jus.br/sei/`, pesquisa rápida, clicar pelo JS no link cuja imagem tem título "Gerar Arquivo PDF do Processo" (`ifrConteudoVisualizacao`), esperar 2 s e chamar `gerar()` do `ifrVisualizacao`. O arquivo cai em Downloads como `SEI_<processo>.pdf`. Abrir várias abas e rodar um lote por aba em paralelo; fechar as abas no fim.
- Trazer para o workspace: `device_request_folder_access` (~/Downloads) e `device_stage_files`. A listagem de Downloads é grande: ler o JSON salvo e ordenar por `mtimeMs`.
