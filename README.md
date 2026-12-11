# Clínica Aurora

Desafio Product Builder da AJA. A Dra. Helena quer abrir o sistema, entender em um minuto como está sua clínica de estética e saber o que fazer quando algo precisa de atenção. Criei duas telas para isso. No **Dashboard**, ela entende o que mudou no mês. Em **Consultas**, ela pode conferir e registrar um recebimento. [Enunciado do desafio](https://claude.ai/artifact/DTm4abprtKNcUFNwKdScWz)

## Por que escolhi os recebimentos

Trabalhei com IA e um agente de planejamento para investigar as 706 consultas do desafio. Comparamos a queda de faturamento, as faltas e os pagamentos sem registro. Em 11 de dezembro de 2026, **42 atendimentos já realizados somavam R$ 64.107,00 sem baixa de pagamento**. Desses atendimentos, 29 tinham ocorrido havia mais de 30 dias.

Escolhi dar foco aos recebimentos porque a Helena consegue agir sobre cada caso. A fila mostra qual consulta conferir, de quem é e qual o valor. Com o comprovante em mãos, ela pode registrar o recebimento e ver o saldo pendente diminuir.

## Como refinei os insights com IA

Propus incluir insights no Dashboard para que a Helena pudesse entender o que mudou na clínica ao ver uma queda no gráfico. Com o agente de planejamento, refinei a ideia até chegar a duas leituras curtas, uma sobre faturamento e outra sobre agenda.

Em novembro, por exemplo, o faturamento caiu **6,5%** em relação a outubro. Ao comparar os atendimentos por origem, vimos que os procedimentos pagos que vieram por indicação passaram **de 42 para 24**. Isso dá à Helena um ponto concreto para investigar com a equipe. No cenário do desafio, hoje é 11 de dezembro. Por isso, o Dashboard compara os primeiros 11 dias de dezembro com o mesmo período de novembro.

Usei o Codex para implementar as telas e testar o que acontece na fila e no faturamento quando um recebimento é registrado.

## As duas telas

- **Dashboard** compara o faturamento em períodos equivalentes, explica as variações e mostra os próximos atendimentos no calendário.
- **Consultas** abre nas pendências de pagamento e permite consultar todos os agendamentos e atendimentos da base. **Ver detalhes** reúne os dados da consulta e dá acesso à baixa quando há um valor a conferir.

## Rodar localmente

Next.js, TypeScript, Tailwind CSS e shadcn/ui. Use Node.js 22.18 ou mais recente.

```sh
npm ci
npm run dev
```

Abra `localhost:3000` no navegador.

## Como testar um recebimento

Imagine que a recepção conferiu um Pix de **R$ 2.690,00** da consulta `c0491` e precisa registrar esse pagamento.

1. Em **Consultas**, abra a aba **Pendências** e busque `c0491`.
2. Clique em **Ver detalhes** e depois em **Registrar recebimento**.
3. Selecione **Pix** e clique em **Confirmar recebimento**.

A consulta sai de **Pendências** e aparece em **Pagas**. Ao voltar ao **Dashboard**, você vê que o saldo a conferir diminuiu em **R$ 2.690,00**. O registro fica salvo nesse navegador.

## Verificação

```sh
npm run lint
npm run typecheck
npm test
npm run build
```
