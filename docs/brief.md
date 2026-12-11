# Clínica Aurora | Proposta para o desafio AJA

Na sexta-feira, 11 de dezembro de 2026, às 21h, Helena quer encerrar a semana sem cruzar agenda, planilha e extrato. A proposta é que ela abra o **Dashboard**, entenda em um minuto como a clínica está e, dali, entre nas pendências de **Consultas** para resolver um recebimento.

## O que aconteceu em novembro

Helena percebeu a queda corretamente. O faturamento passou de **R$ 153.910,50 em outubro para R$ 143.914,00 em novembro**, uma redução de **R$ 9.996,50 (6,5%)**.

| Indicador | Outubro | Novembro | Dezembro até dia 11 |
| --- | ---: | ---: | ---: |
| Consultas com desfecho registrado | 253 | 215 | 78 |
| Consultas realizadas, incluindo gratuitas | 198 | 165 | 60 |
| Procedimentos realizados e pagos com valor positivo | 124 | 111 | 38 |
| Valor médio desses procedimentos | R$ 1.241,21 | R$ 1.296,52 | R$ 1.484,03 |
| Faturamento | R$ 153.910,50 | R$ 143.914,00 | R$ 56.393,00 |
| Realizadas sem baixa de pagamento | R$ 33.916,00 | R$ 25.331,00 | R$ 4.860,00 |

**O volume explica a queda.** Novembro teve 13 procedimentos pagos a menos, enquanto o valor médio subiu 4,5%. A indicação merece investigação pela Helena. Os agendamentos dessa origem caíram de 72 para 50 e o faturamento associado passou de R$ 58.574,00 para R$ 26.484,00. Outros canais compensaram parte dessa queda. O arquivo permite localizar a mudança, mas descobrir por que houve menos indicações exige ouvir a equipe.

## Por que priorizar os recebimentos

Em 11/12, **42 atendimentos de 34 pacientes** somavam **R$ 64.107,00 sem pagamento registrado**. Isso representa 15,3% dos R$ 418.324,50 em serviços realizados desde outubro. Em 29 desses casos, já se passaram mais de 30 dias desde o atendimento, somando R$ 41.314,00. O arquivo informa a data da consulta e o indicador de pagamento. O vencimento e a causa da pendência precisam ser confirmados.

Também houve 61 faltas e 62 cancelamentos até o corte, com R$ 130.247,50 em valor nominal de agenda. Estimar quanto desse valor seria recuperável exigiria saber se os horários foram repostos e se os pacientes reagendaram. **A conciliação é a prioridade porque o serviço já foi prestado, cada valor tem uma consulta identificável e Helena consegue resolver um caso durante a sessão.**

## Tela 1 – Dashboard

**Dezembro abre com o período explícito “1 a 11 de dezembro”.** No topo, Helena lê “A clínica faturou R$ 56.393,00, 21,2% acima de 1 a 11 de novembro”. Abaixo, vê 60 consultas realizadas, 9 faltas e 9 cancelamentos. Os 160 agendamentos de 12 a 31/12 aparecem à parte, com R$ 170.817,50 em valor de agenda futura.

O seletor de mês permite investigar a dúvida que a trouxe ao sistema. Ao escolher **Novembro**, Helena compara o mês completo com outubro. Em **Insights do mês**, vê que os procedimentos pagos por indicação passaram de 42 para 24 e que a clínica teve 13 procedimentos pagos a menos no total. Faltas e cancelamentos passaram de 21,7% para 23,3% das consultas com desfecho registrado. Os dois insights acompanham o mês selecionado e os recebimentos registrados.

O card **Recebimentos a conferir** destaca o total de **R$ 64.107,00** na base original. A linha abaixo mostra quanto desse total vem do mês selecionado, como **R$ 4.860,00 em dezembro** ou **R$ 25.331,00 em novembro**. O botão **Conferir recebimentos** abre a fila completa de pendências.

## Tela 2 – Consultas

Ao entrar, Helena vê as 42 pendências ordenadas da mais antiga à mais recente, com filtro por mês. Cada linha mostra paciente, data, procedimento, valor e dias desde o atendimento. No filtro **Tempo desde a consulta**, a opção **Mais de 30 dias** mostra os 29 casos mais antigos. **Todas** reúne as 706 consultas, com colunas separadas para o status do atendimento e do pagamento. O contador na navegação acompanha a fila geral.

Na linha da consulta, **Ver detalhes** abre o painel do atendimento. Em uma pendência, Helena confere o comprovante, escolhe a forma de pagamento e clica em **Registrar recebimento**. A confirmação aparece no topo da tela. A consulta sai de **Pendentes** e aparece como **Recebido** em **Todas**. O saldo é recalculado e o Dashboard atualiza o mês do atendimento. Na demonstração, a alteração persiste no navegador e a mesma consulta só pode ser baixada uma vez.

**Exemplo com a consulta c0491.** Em 03/12, o Paciente 138 realizou um bioestimulador de R$ 2.690,00. Se Helena confirmar esse recebimento, a fila passa de 42 para 41 consultas, o saldo cai para R$ 61.417,00 e o faturamento de dezembro sobe para R$ 59.083,00. São os resultados esperados da simulação, a partir da base original.

## Execução proposta em dois dias

| Quando | Entrega prevista |
| --- | --- |
| Dia 1 | Conferir as contas com o JSON, desenhar as duas telas no Figma em 1440 px e prototipar o caminho do resumo até a confirmação de um recebimento. |
| Dia 2 | Implementar as duas telas em Next.js e Tailwind, validar os números e o fluxo com a consulta c0491, publicar na Vercel e conferir os links de leitura do Figma, do código no GitHub e da aplicação. |

**Critério de sucesso.** Com a tela inicial, uma pessoa no papel de Helena deve conseguir dizer em até um minuto quanto entrou em dezembro, explicar a queda de novembro e localizar a próxima ação. Na segunda tela, deve conseguir conferir uma consulta, registrar o recebimento e verificar os novos totais após recarregar a página.

O README reúne a decisão de priorizar os recebimentos, o papel da IA no planejamento e um roteiro para testar a baixa de uma consulta. [README do projeto](../README.md)

## Fonte e regras de cálculo

Base fictícia fornecida com o desafio, com 706 IDs únicos de 01/10 a 31/12/2026. O corte inclui todo o dia 11/12. O faturamento soma `valor` quando `status = realizada` e `pago = true`, conforme o enunciado. Os totais mensais usam a data da consulta, pois o JSON não traz a data de recebimento. O valor médio usa somente realizadas e pagas de valor positivo. As pendências incluem realizadas de valor positivo com `pago = false`. [Enunciado do desafio AJA](https://claude.ai/artifact/DTm4abprtKNcUFNwKdScWz)
