---
name: vep-guia-nova
description: Confere no SEEU da VEP de Boa Vista/RR guia de execução nova ou definitiva, certifica e dá o encaminhamento da Portaria (art. 21, 22, 24, 27, 28 e 30), sob plano e aprovação.
---

# Conferência de guia nova no SEEU

Usar para processo recém-distribuído, guia nova juntada em execução em curso, guia de condenação anterior ou guia definitiva que converte a provisória. Versão 0.4 (09/12/2026): guia distribuída como execução nova quando o apenado já tem execução em aberto: certidão e conclusão, sem conferência (Fase 1, item 8, e modelo próprio; validada no 1001496-93.2026.8.23.0010, movs. 10 e 11). Versão 0.3 (19/11/2026): devolução da guia só nos casos graves. Versão 0.2 (19/11/2026): a conferência dos dados da pena, as retificações e a certidão de saneamento passaram para a `vep-conferencia-cadastro`; esta skill fica com o enquadramento na Portaria e o encaminhamento. Versão 0.1 (16/11/2026), montada a partir das certidões de conferência lavradas em 05, 10 e 11/11/2026 (1001320-17.2026, 1001335-83.2026, 1001355-74.2026, 1001380-87.2026, 1001385-12.2026) e da triagem de 16/11/2026; o fluxo completo ainda não foi validado em campo com esta skill. Cópia no repositório da Secretaria: `skills/vep-guia-nova`.

## Regras

1. Conferir antes `normas/portaria-vigente.txt` (artigos da versão de 05/11/2026). A Portaria prevalece, salvo decisão judicial no caso concreto.
2. Escrita só no perfil Analista, sob plano, aprovação expressa, ato a ato e prova (Res. CNJ 615/2025). Claude clica em Assinar nas juntadas da leva aprovada; senha e códigos são do usuário.
3. Ao fim, conferir o cálculo de pena e informar inconsistências.
4. Não cadastrar nada que dependa de interpretação nova sem levar ao usuário (ex.: hediondez discutível, prescrição).

## Fase 1. Leitura e conferência (somente leitura)

Documentos: sentença, acórdão, certidão de trânsito, decisão de recebimento da denúncia, guia, relatório de situação processual, certidão carcerária. Anotar o EP de cada um.

1. **Conferência dos dados da pena (art. 21, I e II):** pela `vep-conferencia-cadastro`, que faz o relatório para aprovação, as retificações, a conferência do cálculo e a certidão de saneamento. Pequenos erros da guia só se constatam na certidão; devolução só nos casos graves (guia de outro apenado, PRD no lugar de PPL sem decisão de conversão, guia sem título correspondente nos autos ou outro erro grave), aprovada no relatório. Padrão do usuário de 19/11/2026, divergente da Portaria, art. 21, §§ 1º e 2º (ver `vep-conferencia-cadastro`, regra 8).
2. **Base legal:** frações, hediondez, reincidência e prescrição pela `vep-base-legal-execucao`.
3. **Conversão de restritiva (art. 21, § 3º):** sem a restritiva já cumprida no cadastro, devolver ao juízo que converteu.
4. **Reincidência (art. 22):** apurada na conferência, pelas datas, mesmo se a sentença disser primário (salvo o período depurador do § 1º); cadastrada, segue a ciência às partes da Fase 3.
5. **Prescrição:** apurada na conferência; havendo indício, vista ao MP e à defesa e conclusão (Fase 3). Não declarar nem descadastrar nada.
6. **Execução provisória convertida (art. 30, § 2º):** a Distribuição junta acórdão e trânsito com a guia definitiva; conferir se o acórdão alterou a pena (se sim, `vep-acordao`).
7. **Situação prisional:** preso (unidade pela última anotação da certidão carcerária) ou solto (endereço). Capa com "Não existe data de início de cumprimento" indica apenado solto ou cadastro de prisão faltando.
8. **Outros processos do apenado:** execução já em curso exige soma ou unificação; não instaurar progressão nem extinção com cálculo incompleto. Procurar na aba Outros Processos do Apenado e na busca por nome e CPF; o cadastro antigo pode ter outra grafia, outro RJI ou não ter CPF (no 1001496-93.2026: "Luis" com CPF na nova, "Luiz" sem CPF na antiga), e a identidade se confirma pela certidão carcerária do Canaimé. **Guia distribuída como execução nova quando o apenado já tem execução em aberto** (padrão do usuário, 09/12/2026): não conferir nem retificar o cadastro da execução nova; juntar nela certidão (modelo abaixo) e fazer conclusão para DECISÃO, agrupador GUIA NOVA E UNIFICAÇÃO (Res. CNJ 113/2010, art. 3º, § 1º: um só processo de execução por apenado; LEP, art. 111, parágrafo único: soma das penas para fixar o regime). O juiz manda cancelar a distribuição; a conferência e a reincidência (art. 22) se fazem depois, na execução antiga. Na certidão, apontar o que o juiz precisa saber: crime novo praticado no curso da execução antiga, benefício concedido lá sem a nova pena, detração da execução nova que coincide com o cumprimento da antiga.

## Fase 2. Plano

Por processo: inconsistências achadas e retificação proposta, texto da certidão, encaminhamento e destinatários. Aguardar "aprovo".

## Fase 3. Atos

1. **Retificações e certidão de saneamento:** já feitas pela `vep-conferencia-cadastro` (Fases 4 a 6); não repetir aqui.
2. **Devolução da guia:** só nos casos graves aprovados no relatório; ofício ao juízo da condenação (art. 21, § 1º) ou devolução ao Setor de Distribuição (§ 2º), conforme a origem do erro.

3. **Encaminhamento conforme o regime e a situação:**

| Situação | Ato |
|---|---|
| Fechado, preso | Vista às partes para requererem o que entenderem de direito; sem requerimento, aguardar o lapso (art. 28) |
| Semiaberto, solto | Mandado de intimação para apresentar-se em 5 dias à Cadeia Pública de Boa Vista (homem) ou à Cadeia Pública Feminina (mulher) (art. 27); depois, art. 24, § 2º a § 5º |
| Semiaberto, preso | Vista às partes e comunicação à unidade |
| Aberto | É da Vara do Regime Aberto: mandado do art. 24 com o modelo do Anexo II (domiciliar) |
| Reincidência cadastrada | Ciência à defesa e ao MP (art. 22, § 2º); impugnação: vista à parte contrária e conclusão (§ 3º) |
| Indício de prescrição | Vista ao MP e à defesa e conclusão (`vep-atos-ordinatorios` C) |
| Guia com erro grave (aprovado no relatório) | Ofício de devolução ao juízo da condenação (art. 21, § 1º) ou devolução ao Setor de Distribuição (§ 2º) |
| Guia distribuída como execução nova, com execução do mesmo apenado em aberto | Certidão (modelo abaixo) e conclusão para DECISÃO, agrupador GUIA NOVA E UNIFICAÇÃO (Fase 1, item 8); o juiz manda cancelar a distribuição |

4. **Atestado de pena:** emitir em até 60 dias do início ou reinício do cumprimento (art. 5º).
5. **Prova:** sequenciais da certidão, retificações e remessas; cálculo conferido.

## Modelo de certidão: guia nova com execução em aberto

> CERTIFICO que a guia de execução [provisória/definitiva] da Ação Penal nº ... ([vara de origem]; [crime] praticado em DD/MM/AAAA; pena de ..., regime ...; sentença de DD/MM/AAAA), juntada no mov. N, foi distribuída como nova execução. O reeducando NOME, contudo, já cumpre pena na Execução nº ..., em trâmite nesta Vara[, onde está cadastrado como NOME2] (Ação Penal nº ...; [crime] praticado em DD/MM/AAAA; pena de ...; trânsito em julgado em DD/MM/AAAA).
>
> CERTIFICO que a identidade foi confirmada pela certidão carcerária do sistema Canaimé (CPF ..., nascido em DD/MM/AAAA), que vincula o reeducando àquela execução.
>
> [CERTIFICO, ainda, que ... (o que o juiz precisa saber: crime novo no curso da execução antiga; benefício concedido lá sem a nova pena; detração em duplicidade).]
>
> Diante disso, considerando que o processo de execução deve ser único e reunir todas as condenações do reeducando (Resolução CNJ nº 113/2010, art. 3º, § 1º), faço os autos conclusos para deliberação quanto à distribuição desta guia e à soma das penas (art. 111, parágrafo único, da LEP).

A certidão vai com a pendência de análise de juntada marcada; no primeiro caso (1001496-93.2026), a pendência da guia ficou para depois da decisão.

## Entrega

Tabela com processo, apenado, inconsistências, retificações, encaminhamento e sequenciais. Apontar o que ficou para o usuário decidir.

## Técnicas de tela

- As mesmas da `vep-atos-ordinatorios` (remessa, intimação, concluso) e da `vep-instrucao-incidentes` (juntada com modelo e editor CKEditor, Salvar na prévia, nunca Voltar).
- Cálculo dos Requisitos Temporais: aba Informações Adicionais, clique real (não vem no `fetch`).
- Enviar Concluso (validado em 09/12/2026, 1001496-93.2026): depois de assinar a certidão, na tela Movimentar Processo, link "Enviar Concluso"; o diálogo `enviarConcluso.do` fica num frame (percorrer `window.frames`); `codTipoConclusao` 15 (DECISÃO), `idAgrupador` 295327 (GUIA NOVA E UNIFICAÇÃO), `idLogonResponsavel` do juiz da Vara, `flagUrgente` Não, salvo ordem do usuário; reler os três campos e o número do processo antes de `enviarConclusoButton`. Prova: "CONCLUSOS PARA DECISÃO" e, na capa, "Pré-Analisar Conclusão: DECISÃO (Ref. JUNTADA DE CERTIDÃO ...)".
- Sessão nova do SEEU: a primeira assinatura pede o código do e-mail (notificar o usuário com o número do processo e esperar); as seguintes passam sozinhas.
- Retornos de JS curtos, sem URL, `=`, `?` ou CPF.