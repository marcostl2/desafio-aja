---
name: Clínica Aurora
description: Interface de gestão de uma clínica de estética, com Dashboard mensal e conferência de recebimentos.
colors:
  primary: "#5545C9"
  primary-foreground: "#FFFFFF"
  foreground: "#201E2C"
  workspace: "#FAF9FC"
  card: "#FFFFFF"
rounded:
  md: 8px
  lg: 12px
  xl: 16px
---

# Design da Clínica Aurora

A Dra. Helena abre o Dashboard para entender como foi o mês. O faturamento recebe o primeiro destaque. Os insights explicam o que mudou, e o card **Pagamentos pendentes** dá acesso à ação que ela pode tomar ali mesmo. A tela de **Consultas** leva essa tarefa até o registro do recebimento. [Dashboard](docs/screenshots/dashboard.png) · [Consultas](docs/screenshots/consultas.png)

## Cor e temas

O violeta identifica o faturamento, a seleção ativa e as ações primárias. O âmbar reúne valores que precisam de conferência. Verde e rosa indicam o sentido da variação do faturamento, acompanhado de seta, sinal e percentual.

| Token CSS | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| `--workspace` | `#FAF9FC` | `#181623` | Fundo da área de conteúdo |
| `--card` | `#FFFFFF` | `#211E2E` | Superfície dos painéis |
| `--foreground` | `#201E2C` | `#F0ECFA` | Texto principal |
| `--muted-foreground` | `#625E71` | `#B9B1C9` | Rótulos e contexto |
| `--primary` | `#5545C9` | `#DFB2FF` | Ação ou seleção em destaque |
| `--primary-foreground` | `#FFFFFF` | `#160D27` | Texto e ícones sobre a cor primária |
| `--pending-background` | `#FCF2E1` | `#3C2C21` | Fundo de pendências |
| `--pending-border` | `#EDDFC0` | `#603F2D` | Contorno de pendências |
| `--pending-foreground` | `#794D17` | `#FFD49B` | Ícone do card e texto dos badges de pendência |
| `--ring` | `#6552D8` | `#BCABFF` | Contorno de foco por teclado |

No Figma, as coleções **Colors** (tema claro) e **Dark colors** usam os mesmos nomes em inglês, em `kebab-case`. Os 26 tokens de cor de cada coleção têm a variável CSS indicada no campo de sintaxe Web do Figma. Por exemplo, `action-primary-bg` indica `var(--primary)` e `state-pending-bg` indica `var(--pending-background)`. No código, a classe `.dark` troca os valores dos tokens. O gráfico tem cores próprias para distinguir o mês selecionado do anterior. [Figma](https://www.figma.com/design/ZFjghPAtnbLPoJ72CQ7q9k/Clinica-Aurora?node-id=1-3&t=AaCRlN64n0LzYzwf-1) · [Tema da aplicação](app/globals.css) · [Estilos do gráfico](app/styles/dashboard.css)

## Marca, tipografia e números

A assinatura **Brisa** aparece no topo da sidebar e tem uma versão para cada tema. O símbolo isolado é o favicon. A interface usa **Geist Sans**. No desktop, o título da página varia de 26 a 34 px, os valores dos indicadores de 22 a 32 px e os rótulos dos cards usam 13 px. Títulos e valores têm peso 650. Os algarismos tabulares mantêm os valores alinhados nas comparações. [Marca](public/brand/aurora-brisa.svg) · [Indicadores](app/styles/metrics.css)

Valores e datas seguem o português do Brasil, como **R$ 4.860,00** e **11/12/2026**. O período fica junto do número que ele qualifica. Em **Pagamentos pendentes**, o valor maior é o saldo acumulado. A linha abaixo informa a parcela do mês selecionado. Em **Consultas**, o título **Acumulado desde outubro** e a data de corte valem para os três indicadores.

## Composição e navegação

| Espaço disponível | Comportamento |
| --- | --- |
| Desktop de referência, 1440 px | Sidebar de 218 px em altura total. A moldura tem 8 px de padding e 8 px entre a sidebar e o conteúdo. Só o conteúdo da direita rola. Breadcrumb e página compartilham o recuo de 16 px. |
| Janela de até 950 px | A navegação passa para a barra inferior de 56 px, com rótulos de 10 px e Dashboard ao centro. O Menu reúne perfil e tema. Em Consultas, a busca ocupa a linha abaixo das abas e o botão de filtros fica à direita. |
| Janela de até 685 px | Os indicadores passam a duas colunas. Em Consultas, **Valor pendente** ocupa a linha inteira. No Dashboard, os painéis abaixo dos indicadores passam a uma coluna. |
| Painel de Consultas com menos de 800 px | A tabela vira uma lista. Cada item mantém paciente, procedimento, data e valor visíveis e abre os detalhes ao toque. A troca depende da largura do painel. |

## Componentes e interação

- **Indicadores.** Reutilize `MetricCard` para manter rótulo, ícone, valor e contexto na mesma ordem. No Dashboard, apenas o faturamento recebe a superfície primária. Os painéis têm contorno fino e sombra leve. Botões primários e abas selecionadas recebem luz difusa no topo e sombra interna. [MetricCard](components/metric-card.tsx) · [Controles](app/styles/controls.css)
- **Pagamentos pendentes.** O saldo tem destaque sobre fundo âmbar. O botão **Conferir recebimentos** usa a cor da navegação ativa no tema claro e fundo branco com texto escuro no tema escuro. A Agenda futura usa superfície neutra e divide com esse card a coluna lateral de até 340 px no desktop.
- **Calendário.** O dia de hoje usa a cor primária. Um ponto abaixo do número identifica dias com agendamento. O tooltip mostra quantidade e valor em linhas separadas. Ao tocar ou ativar o dia pelo teclado, os mesmos detalhes aparecem abaixo do calendário. [Agenda futura](components/future-agenda.tsx)
- **Fila e filtros.** Consultas abre em **Pendentes**, ao lado de **Pagas** e **Todas**, com dez registros por página. Os seletores têm menu próprio e indicam a opção selecionada com um check. No celular, os filtros ficam em um painel inferior e entram em vigor ao tocar em **Aplicar filtros**. O estado vazio diferencia uma busca sem resultados de uma fila com todos os recebimentos conferidos. [Filtros de consultas](components/consultation-filters.tsx)
- **Registro.** **Ver detalhes** abre os dados da consulta. Para um atendimento com pagamento pendente, a pessoa confere o comprovante, escolhe a forma de pagamento e ativa **Registrar recebimento**. A confirmação aparece no topo e o saldo é atualizado. [Fluxo de Consultas](components/consultations.tsx)

O foco por teclado tem contorno visível de 2 px. Na paginação, as setas ocupam botões de 30 × 30 px com alvo de toque de 44 × 44 px. O painel de filtros devolve o foco ao fechar, e as transições respeitam a preferência por movimento reduzido.
