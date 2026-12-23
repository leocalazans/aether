# AETHER + Engineering Blueprints — Documentação Completa

> **O que é este documento.** O registro integral das ideias do AETHER (design system) e do
> ecossistema `engineering-blueprints`, reunido em 23/12/2026 a pedido do Leo — *"preciso
> documentar tudo, todas as ideias, não somente uma parte como está agora"*.
>
> Ele existe porque o desenho original é muito maior que o que entrou nos repositórios:
> as 4 linguagens de design foram desenhadas em 26/11/2026, mas se perderam na tradução
> entre a conversa de desenho (ChatGPT) e a conversa de execução (OpenCode), e o repo
> `aether` nasceu com uma linhagem só. Este documento recupera tudo, separa autoria e
> marca o que foi construído, o que se perdeu e o que nunca foi decidido.
>
> **Este documento agora mora no repositório do AETHER** (`docs/ORIGEM-E-VISAO.md`),
> como registro permanente da origem e da visão do sistema.

## Como ler: etiquetas de autoria

Cada ideia carrega quem a originou. Sem isso, o documento viraria uma massa onde proposta
de IA parece decisão do Leo — foi exatamente esse o erro que apagou as 4 linguagens.

| Etiqueta | Significado |
|---|---|
| **[Leo]** | Pedido, decisão ou preferência expressa pelo Leo |
| **[ChatGPT]** | Proposta do ChatGPT nas conversas de 26/11 e 30/11/2026 |
| **[OpenCode]** | Decisão tomada pelo OpenCode (DeepSeek V4.1 Flash) executando em 30/11/2026 |
| **[Construído]** | Existe de verdade num repo, verificado por leitura de código |
| **[Jarvis]** | Análise ou sugestão do Jarvis em 22–23/12/2026 — não é ideia da origem |
| **[Aberto]** | Nunca decidido; aguarda o Leo |

---

## Sumário

1. [Linha do tempo da origem](#1-linha-do-tempo-da-origem)
2. [AETHER — propósito e evolução do conceito](#2-aether--propósito-e-evolução-do-conceito)
3. [As 4 linguagens de design](#3-as-4-linguagens-de-design)
4. [Os 4 modos expressivos do Fun](#4-os-4-modos-expressivos-do-fun)
5. [Core único — a arquitetura que sustenta as 4 linguagens](#5-core-único--a-arquitetura-que-sustenta-as-4-linguagens)
6. [Componentes e padrões](#6-componentes-e-padrões)
7. [Plataformas, distribuição e camadas transversais](#7-plataformas-distribuição-e-camadas-transversais)
8. [Engineering Blueprints — o ecossistema](#8-engineering-blueprints--o-ecossistema)
9. [Construído × perdido na tradução × nunca decidido](#9-construído--perdido-na-tradução--nunca-decidido)
10. [Problemas atuais do repo `aether`](#10-problemas-atuais-do-repo-aether)
11. [Experimento de validação](#11-experimento-de-validação)
12. [Roadmap consolidado](#12-roadmap-consolidado)
13. [Decisões abertas para o Leo](#13-decisões-abertas-para-o-leo)
14. [Sugestões do Jarvis (fora da origem)](#14-sugestões-do-jarvis-fora-da-origem)
15. [Fontes](#15-fontes)

---

## 1. Linha do tempo da origem

### 26/11/2026, 22:45 — nasce o design system (ChatGPT)

Conversa "Criar Design System Open Source". Atenção: no compartilhamento, quase todas as
mensagens do Leo não aparecem — veem-se 13 respostas do ChatGPT, 2 imagens e **uma**
mensagem do Leo, perto do fim. As intenções dele nessa conversa são, em parte, inferidas
pelas reformulações do ChatGPT, e este documento marca isso onde importa.

A evolução dentro da conversa **[ChatGPT, a partir de pedidos do Leo inferidos]**:

1. **NEXUS UI** — nome inicial: biblioteca React com tokens, temas claro/escuro,
   acessibilidade, Storybook, npm, MIT.
2. **LUME** — reformulação: não uma biblioteca React, mas sistema visual para Figma +
   Web Components, centrado em Liquid Glass.
3. **AETHER** — o nome surge como proposta do ChatGPT, ainda provisório, junto da virada
   **spatial first**: AR/VR, ultrawide, vertical, mobile; materiais antes de componentes.
4. **Multiplataforma** — desktop, mobile, spatial, telas grandes; camadas
   Core/Figma/Web/Spatial/Native/Playground; manifesto com princípios (platform-agnostic,
   spatial-first, material sobre decoração, acessibilidade, open source).
5. **Rust e C#/.NET entram** — o AETHER vira especificação universal (tokens, materiais,
   geometria, motion, interação, acessibilidade) com implementações por plataforma:
   Web Components; Slint/Iced em Rust; WinUI 3/Avalonia em .NET; Flutter/MAUI; WebXR.
   Tokens exportáveis em JSON/DTCG. Lançamento faseado: Core+Figma → Web → Rust → .NET → Spatial.
6. **Motor gráfico** — recomendação: motores nativos por plataforma + um
   *AETHER Material Engine* opcional como abstração de materiais, em vez de construir um
   motor gráfico completo. Consistência perceptiva, não pixels idênticos.
7. **Produto adotável** — reposicionamento: ferramenta de engenharia para adoção por
   desenvolvedores, não só peça de portfólio. Core, Components, Renderers, Studio/playground.
8. **Direção artística refinada** — Liquid Glass sofisticado e contido, sem exagero
   estilo Aero/Vista; manifesto de sutileza; princípio **"Glass Restraint"** (contenção do vidro).
9. **AETHER Spatial** — AR com câmera, VR com celular em headset, XR via
   WebXR/WebGL/Three.js/WebGPU; componentes espaciais com profundidade, âncora, orientação,
   distância, oclusão. MVP: "Spatial Playground".
10. **Separação de escopo** — o produto principal é o design system; o Spatial Playground
    é só demonstração. Prioridades: beleza, usabilidade, confiabilidade.
11. **Ecossistema completo** — Core, Figma, Web, Native (Rust/C#), **AI Skills**, **MCP**,
    Spatial; Windows nativo sem WebView; compatibilidade com Bootstrap e Tailwind sem
    quebrar o comportamento deles; plugin Figma de sincronização de tokens (DTCG);
    distribuição via GitHub, Figma Community, npm, Crates.io, NuGet, Skills e MCP.
12. **Três linguagens visuais** — dentro de um único Core: **AETHER-glass** (premium,
    Liquid Glass), **AETHER-fun** (expressivo, sem ser infantil) e **AETHER-mdl**
    (produtividade, Material Design atual, cores dinâmicas, componentes adaptativos).
    Tokens em três níveis (Global, Language, Semantic). Recomendação: começar pelo Core
    e provar com a mesma tela nas três linguagens.
13. **A quarta linguagem nasce de uma pergunta do Leo [Leo]** — a única mensagem dele
    visível no compartilhamento: ele pergunta se o Fun já traz pegada Cartoon e propõe
    uma quarta linguagem, **minimal, monocromática**. O ChatGPT aprova: Cartoon vira uma
    capacidade do Fun (ao lado de Editorial, Geometric e Pop), e nasce o
    **AETHER-minimal**. Fecha com as quatro linguagens no mesmo Core, mesmo contrato de
    componentes, e light/dark/densidade/contraste como eixos separados da linguagem.

### 26/11/2026, 23:36 — validação do 4 + 4 (ChatGPT, continuação)

Conversa "Criar Design System Open Source (1)": 6 mensagens do Leo, 7 respostas do ChatGPT.
O compartilhamento começa já numa resposta, sem a pergunta inicial.

1. **Quatro filosofias nomeadas [ChatGPT]**: Glass (material, transparência, profundidade),
   Fun (personalidade e expressão), MDL (familiaridade, produtividade, adaptação),
   Minimal (essencialidade, precisão, atemporalidade). Cartoon é expressão possível do
   Fun, não obrigação. Mesmo Core, contratos, acessibilidade, semântica e tokens
   compartilhados — não quatro bibliotecas independentes. Prova recomendada: uma mesma
   tela de referência nas quatro linguagens.
2. **Estrutura 4 + 4 validada a pedido do Leo [Leo + ChatGPT]** — hierarquia
   Core → 4 linguagens → 4 modos expressivos do Fun. Os modos não são temas nem novos
   design systems: são configurações de direção visual (forma, cor, tipografia,
   ilustração, motion, superfície, composição). Sugestão de congelar conceitualmente a
   arquitetura e formalizar uma "AETHER Visual Specification v1.0" — **este documento é,
   em parte, esse congelamento, feito um mês depois**.
3. **Preferência do Leo [Leo]** — ele investiu muito no Glass, mas **Fun e Minimal
   ganharam o coração dele**. Leitura do ChatGPT: Glass conquista pelo impacto, Fun pela
   emoção, Minimal pela maturidade, MDL pela familiaridade; o AETHER precisa ser maior
   que o Glass, e Fun/Minimal podem virar suas assinaturas mais reconhecíveis.
4. **Viabilidade e adoção [ChatGPT]** — pode funcionar, com alerta de escopo excessivo.
   Prioridades: Web Components, CSS/tokens e Tailwind primeiro; depois Bootstrap, Figma
   e AI Skills; MCP em prioridade média; Rust, .NET, Flutter/Swift/Kotlin e Spatial
   depois. Separar especificação, apresentação e implementação. Três níveis de adoção,
   um "AETHER Studio" visual, testes de conformidade, roadmap em fases começando pela Web.
5. **Propósito declarado pelo Leo [Leo]** — criar à mão ou com IA e o resultado ser
   **bonito, consistente, padronizado e fácil**. O ChatGPT reposiciona: sistema universal
   de interfaces, em que a pessoa descreve a necessidade, o AETHER define a aparência e a
   plataforma executa. Camadas de fundação/tokens, linguagens, componentes/padrões,
   geração/validação e implementações nativas; um "Design Intelligence" para a IA
   consultar componentes e tokens, construir por contratos, validar e corrigir; padrões
   completos (dashboard, dados, fluxos, desktop), não só componentes isolados; um arquivo
   "Blueprint" como contrato visual versionado do projeto.
6. **Nível Awwwards e prefixo [Leo pergunta, ChatGPT propõe]** — nada de quinta
   linguagem: uma camada transversal "AETHER Experience" (direção de arte, composição,
   storytelling, motion, interação), um "Creative Engine" de direção artística assistida
   por IA e um "Quality Standard" mensurável. Prefixo recomendado: **`aet-`** para Web
   Components (ex.: `<aet-button>`), com convenções próprias para CSS, tokens,
   React/Vue, Rust, .NET e pacotes npm.
7. **A dúvida do Leo [Leo]** — se o ChatGPT e outros devs realmente usariam e
   recomendariam. Resposta cautelosa: valor alto para dashboards, SaaS consistente e
   desenvolvimento com IA sem perder padrão, mas falta prova de execução e adoção.
   Condições de recomendação, crítica à universalidade prematura e um experimento de
   validação (seção 11). Conclusão: aposta no conceito, ainda não na execução completa;
   prioridade é fazer a comunidade querer usar o AETHER na Web antes de Rust/Spatial/MCP.
   A conversa termina sem decisão final do Leo sobre essas propostas.

### 30/11/2026, 10:06 — o ecossistema de blueprints (ChatGPT)

Conversa "Sugestões Para Boilerplates", duas trocas. O Leo pede **[Leo]**: boilerplates
de Laravel, Angular, React, Vue e Svelte preparados no GitHub; IaC para AWS, GCP, Oracle,
Azure e Alibaba; alguns arquiteturais; e que isso, somado ao AETHER, traga robustez ao
GitHub dele. Depois acrescenta **[Leo]**: uma camada de integração com IA, com
fundamentos de RAG, fine-tuning e multicanal via OpenRouter.

O ChatGPT propõe **[ChatGPT]** o enquadramento inteiro: não projetos iniciais isolados,
mas uma coleção de "Engineering Blueprints" formando um ecossistema de engenharia — uma
plataforma de padrões, não um catálogo de templates. Cinco famílias, depois seis com a
camada de IA (detalhe na seção 8).

**O ponto onde o MDL se perdeu:** nesse plano, o AETHER entra resumido como
"Glass · Fun · Minimal · Componentes · Templates". O MDL — uma das quatro linguagens
desenhadas quatro dias antes — já não aparece. Ninguém decidiu removê-lo; ele caiu num
resumo.

### 30/11/2026, 11:51–13:08 — a execução (OpenCode)

O Leo cola o plano do ChatGPT no OpenCode (DeepSeek V4.1 Flash) e pede sugestão **[Leo]**.
O OpenCode responde com a poda que salvou a ideia **[OpenCode]**: nada de ~30 repos
(repo de boilerplate abandonado é sinal negativo; repos separados divergem); um monorepo
`engineering-blueprints` com kernel compartilhado e CLI geradora, e o AETHER como repo
separado por ter ciclo de release próprio. Corrige também o plano de IA: OpenRouter não
serve de base de embeddings/RAG; fine-tuning deve exportar endpoint OpenAI-compatible;
multicanal exige um schema de mensagem único (`CanonicalMessage`); custo se lê do
`usage`, não se estima.

E executa sem parar, no mesmo dia **[Construído]**:

- 11:58–12:19 — monorepo, kernel com testes, ai-sdk, CLI `bp new`, template React,
  IaC AWS validada com Terraform, standards, ADRs, arquiteturas, camada de IA especificada;
  repo `aether` criado do zero com tokens e princípios.
- 12:20 — Leo: *"esses repos tem que ser publico"* **[Leo]**.
- 12:24 — os dois repos públicos no GitHub, com histórico, topics, MIT e CI.
- 12:48–12:51 — billing do GitHub Actions bloqueando a conta; Leo: *"to sem grana pra
  pagar, como é pra portfolio vamos para o item 2"* **[Leo]** — propósito de portfólio e
  orçamento zero declarados. Item 2: o gateway de IA funcional.
- 13:01 — Leo pergunta por CI grátis forte e online (Jenkins?) **[Leo]**; o OpenCode
  fecha o gateway e resolve o CI com Azure Pipelines.
- 13:08 — a sessão para. Depois só desvio: 02/12 um pedido de login da "oficina 1" na
  mesma conversa, 09/12 um restart. O ecossistema não foi retomado.

Detalhe de autoria importante: o OpenCode **nunca viu as conversas de 26/11**. Ele
recebeu o resumo de 30/11, onde o AETHER já era só "Glass · Fun · Minimal", e criou o
repo do zero a partir disso: uma linhagem implícita (dark glass), 43 tokens, princípios
e recusas escritos por ele executando, e **nenhum componente de propósito** — na frase
dele, token sem governança vira 14 tons de azul em 4 frameworks.

### 22–23/12/2026 — redescoberta (Jarvis)

- 22/12 à noite: checagem dos repos recentes do Leo; `engineering-blueprints` (4 commits)
  e `aether` (1 commit), ambos criados e parados em 30/11.
- 23/12 de manhã: análise detalhada do repo `aether` (seção 10). O Leo afirma que o
  AETHER deverá nascer com 4 linhagens e lembra que a quarta era baseada em MD3.
- O Leo traz as fontes: o export da sessão do OpenCode e os três compartilhamentos do
  ChatGPT. A genealogia fecha: **as 4 linguagens são da origem (26/11), o nome certo da
  quarta é MDL, e elas se perderam na tradução de 30/11** — não foram rejeitadas.
- 23/12: o Leo pede este documento — documentar tudo, não só uma parte.

### Estado atual dos repos **[Construído, verificado 22–23/12/2026]**

| Repo | Estado |
|---|---|
| `leocalazans/aether` | Público, 1 commit (`6223a0a`, 30/11/2026), 8 arquivos, 43 tokens JSON+CSS em paridade exata, nenhum componente, sem CI/testes, sem arquivo LICENSE |
| `leocalazans/engineering-blueprints` | Público, 4 commits (30/11/2026): kernel, ai-sdk, CLI `bp new`, template React e gateway de IA funcionais; resto especificação/stub assumido; CI em Azure Pipelines |

---

## 2. AETHER — propósito e evolução do conceito

### Propósito

Na formulação do Leo **[Leo, 26/11 23:36]**: criar interface **à mão ou com IA** e o
resultado sair **bonito, consistente, padronizado e fácil**. É esse o critério de sucesso
do AETHER — não é uma biblioteca de componentes, é a garantia de que qualquer caminho de
produção (humano, agente de IA, template, plataforma nativa) converge para o mesmo padrão
visual e de comportamento.

Desdobramentos propostos **[ChatGPT]**:

- **Sistema universal de interfaces**: a pessoa descreve a necessidade, o AETHER define a
  aparência, a plataforma executa.
- **Consistência para humanos e IA** como tese central: contratos, tokens e padrões que
  uma IA consegue consultar, seguir e validar — "Design Intelligence" (seção 7).
- **Produto adotável**, não peça de portfólio: instalação sem atrito, níveis de adoção,
  manutenção confiável. (O propósito de portfólio declarado em 30/11 **[Leo]** vale para
  o ecossistema de blueprints; nas conversas de 26/11 a ambição do AETHER era adoção real
  por desenvolvedores, open source.)
- Posicionamento final proposto: *"Build beautiful interfaces. Keep them beautiful."*

### Evolução do nome e do conceito **[ChatGPT, sobre pedidos do Leo]**

| Etapa | Nome | Conceito |
|---|---|---|
| 1 | NEXUS UI | Biblioteca React: tokens, temas, acessibilidade, Storybook |
| 2 | LUME | Sistema visual Figma + Web Components, centrado em Liquid Glass |
| 3 | AETHER (provisório) | "Spatial Design Language" — spatial first, materiais antes de componentes |
| 4 | AETHER | Multiplataforma e independente de plataforma; especificação universal com implementações por plataforma (Web, Rust, .NET, Flutter, Spatial) |
| 5 | AETHER | Produto/ferramenta de engenharia adotável: Core, Components, Renderers, Studio |
| 6 | AETHER | Um Core, três linguagens visuais (glass, fun, mdl) |
| 7 | AETHER | **Quatro linguagens** (glass, fun, mdl, minimal) + 4 modos do Fun; camada Experience transversal |

Slogans que circularam nas conversas: "Spatial Design Language", "Universal Interface
Design System", "Universal Liquid Design System", "One Core. Three Visual Languages…"
(depois quatro). Nenhum foi adotado formalmente **[Aberto]**.

### Princípios e recusas

Da origem (26/11) **[ChatGPT]**:

- **Platform-agnostic**: a especificação não pertence a nenhuma plataforma; cada
  plataforma a interpreta conforme suas capacidades.
- **Spatial-first** (na fase inicial do conceito): pensar materiais e profundidade para
  AR/VR, telas grandes, vertical e mobile desde o começo.
- **Material sobre decoração**: o material é a identidade; enfeite não.
- **Glass Restraint**: vidro sofisticado e contido, sem exagero estilo Aero/Vista;
  sutileza, conteúdo primeiro, profundidade com propósito, elegância atemporal.
  Nem tudo transparente.
- **Acessibilidade como requisito**: WCAG 2.2 AA citado desde o início.
- **Open source** (MIT citado desde a etapa NEXUS UI).
- **Consistência perceptiva, não pixels idênticos** entre plataformas.
- **Nenhuma das quatro linguagens pode ser visualmente mediana** — regra de qualidade
  registrada no fechamento da conversa de 26/11 22:45.
- **Divertido não significa infantil** (Fun).

Do repo atual (30/11) **[OpenCode, em `docs/PRINCIPLES.md` e `AGENTS.md`]** — a governança
que de fato entrou no código:

- Um design system é uma **sequência de recusas documentadas**.
- **Papel, não valor**: nome de token descreve para que serve
  (`--aether-color-text-muted`), nunca o valor (`blue-500`).
- **Um efeito, não dez**: o único efeito permitido é glass (superfície translúcida com
  blur). Gradiente, glow e sombra colorida não entram.
- **Contraste é requisito**: texto normal ≥ 4.5:1; texto grande e ícones ≥ 3:1; nunca
  comunicar estado só por cor.
- **Movimento curto e funcional**: 120–200ms, ease-out; acima de 250ms o usuário já
  percebeu e está esperando; `prefers-reduced-motion` zera as durações.
- **Escala fixa de espaço**: base 4px; não existe 13px, 17px, 22px.
- **Minimal não é vazio**: hierarquia clara com poucos elementos, sem remover informação
  necessária. Densidade é decisão do produto.
- **Fun é sutil**: microinteração e linguagem, não emoji em botão de pagamento. Em fluxo
  crítico (dinheiro, segurança, erro), tom direto.
- **Token órfão é dívida**: todo token precisa de uso real num template; sem consumidor,
  é removido no próximo minor.
- Critério de entrada de token: resolve problema que já apareceu ≥ 2 vezes, tem papel
  semântico nomeável, funciona em dark mantendo contraste, e não pode ser expresso por
  token existente.
- Invariantes do repo: o JSON de tokens é a fonte da verdade e o CSS é derivado; token
  novo exige papel semântico, uso real e entrada no changelog; nenhum componente antes da
  Fase 2; proibido token "por simetria", hex literal onde existe token, tema claro sem
  paridade de contraste verificada, renomear token publicado sem major.

**Tensão registrada [Jarvis]**: os princípios do repo (um efeito só, fun sutil) foram
escritos para uma linhagem única e vão precisar ser reescritos por linguagem — o Fun
expressivo e a camada Experience não cabem em "gradiente não entra" como regra global.
A governança certa é: princípios do Core valem para todas; cada linguagem tem suas
próprias recusas (seção 3).

---

## 3. As 4 linguagens de design

Tese central **[ChatGPT, validada com o Leo em 26/11]**: não são quatro bibliotecas
independentes nem quatro temas. São **quatro filosofias visuais sobre um mesmo Core** —
mesmos contratos de componente, mesma acessibilidade, mesma semântica, tokens
compartilhados. O mesmo componente (o exemplo recorrente é o Button) mantém o contrato e
muda forma, superfície, feedback e identidade conforme a linguagem.

Eixos que **não** são linguagem **[ChatGPT, 26/11]**: light/dark, densidade e contraste
são dimensões separadas, combináveis com qualquer linguagem. Trocar de linguagem não é
trocar de tema.

### 3.1 Glass — material, transparência, profundidade

- **Slogan da origem**: *"Liquid Glass. Timeless Elegance."*
- **Temperamento**: premium, sofisticado, contido. Conquista pelo impacto
  **[ChatGPT]**; é a linguagem em que o Leo mais investiu **[Leo]**.
- **Materiais**: a linguagem nasceu dos materiais. Escalas citadas nas conversas:
  Clear / Frosted / Tinted / Diffused, depois Clear / Frosted / Liquid / Tinted /
  Ambient / Adaptive Glass, e a escala de contenção Clear / Soft / Frosted / Liquid.
  Superfícies translúcidas com blur, profundidade com propósito, adaptação inteligente a
  fundo, tela, entrada e iluminação. O vidro é o material — mas nem tudo transparente.
- **Forma**: superfícies em camadas, profundidade real (elevação percebida), raios
  generosos. No repo atual **[Construído]**: raio sm 8 / md 12 / lg 14 / pill, blur de
  vidro 12px, opacidade de superfície 0.88.
- **Cor**: no repo atual **[Construído]**, dark azul-acinzentado com accent menta
  (#6ee7b7) — é a única linguagem com valores reais hoje, e mesmo assim só em dark.
- **Tipografia**: sem definição própria na origem além da escala do repo atual
  (fontes do sistema, tamanhos xs→display).
- **Motion**: curto e funcional no repo atual (120/200ms); na origem, motion faz parte da
  profundidade espacial.
- **Para que produto/usuário**: SaaS premium, dashboards de impacto, produto que vende
  pela percepção de qualidade; a vitrine do ecossistema.
- **O que recusa**: exagero estilo Aero/Vista, transparência total, efeito sem propósito,
  gradiente/glow/sombra colorida (recusas do repo atual), profundidade decorativa.

### 3.2 Fun — personalidade e expressão

- **Slogan da origem**: *"Creativity. Identity. Expression."*
- **Temperamento**: expressivo, identitário, emocional. Conquista pela emoção
  **[ChatGPT]**; junto do Minimal, ganhou o coração do Leo **[Leo]**.
- **Materiais/superfície**: cores fortes e pastel, geometria marcada, referências
  sociais e de quadrinhos — **sem ser infantil**. Superfície é palco de identidade, não
  neutralidade.
- **Forma**: geometria expressiva, formas com assinatura; varia por modo (seção 4).
- **Cor**: paleta viva como identidade; cor é protagonista, não acento.
- **Tipografia**: expressiva, parte da direção visual de cada modo.
- **Motion**: microinteração como linguagem; o movimento carrega personalidade.
- **Para que produto/usuário**: educação, consumo, comunidade, produto que precisa de
  marca e memória — no ecossistema do Leo, é a linguagem natural do Allexus
  **[Jarvis, mapeamento]**.
- **O que recusa**: ser infantil, ser genérico, neutralidade corporativa, diversão em
  fluxo crítico (dinheiro, segurança, erro pedem tom direto — regra do repo atual que
  vale também aqui).

### 3.3 MDL — familiaridade, produtividade, adaptação

- **Slogan da origem**: *"Material Design. Always Evolving."*
- **O que é**: linguagem **inspirada nas diretrizes evolutivas do Material Design, sem
  copiar o Material** **[ChatGPT]**. O nome é **MDL** (AETHER-mdl); em nenhuma conversa
  aparece "Material Design 3" ou "MD3" literalmente — a referência é ao "Material Design
  atual", acompanhando sua evolução pública. A memória do Leo de "baseado no MD3"
  **[Leo, 23/12]** é compatível com isso: o MDL acompanha o Material vigente, seja qual
  for a versão.
- **Temperamento**: familiaridade e produtividade. Conquista pelo costume **[ChatGPT]** —
  o usuário já sabe usar porque se comporta como o que ele conhece.
- **Materiais/superfície**: superfícies tonais em camadas, componentes adaptativos,
  elevação e estados no espírito do Material.
- **Cor**: tokens e **cores dinâmicas** (paleta derivada de seed, no espírito do Material
  atual) citados na origem.
- **Forma/motion**: shape e movimento no espírito do Material vigente, traduzidos para os
  contratos do AETHER — mapeamento de papéis, não importação do sistema do Google
  **[Jarvis, leitura da regra "sem copiar"]**.
- **Para que produto/usuário**: produtividade, app Android, usuário final que já vive no
  ecossistema Google; confiança pelo costume, treinamento quase zero.
- **O que recusa**: copiar a implementação do Material, virar "mais um Material" sem
  identidade AETHER, ficar congelado numa versão antiga das diretrizes.

### 3.4 Minimal — essencialidade, precisão, atemporalidade

- **Slogan da origem**: *"Essence. Precision. Timelessness."*
- **Origem**: proposta do Leo **[Leo, 26/11 22:45]** — quarta linguagem, **minimal
  monocromática**, aprovada e detalhada pelo ChatGPT.
- **Temperamento**: maturidade. Conquista pela maturidade **[ChatGPT]**; junto do Fun,
  ganhou o coração do Leo **[Leo]**.
- **Materiais/superfície**: preto, branco e cinzas; espaço negativo como material;
  superfícies quietas.
- **Forma**: geometria rigorosa, precisão, nada decorativo.
- **Cor**: monocromática; cores semânticas (erro, sucesso, atenção) só quando necessárias.
- **Tipografia**: protagonista — hierarquia tipográfica carrega a interface.
- **Motion**: interações silenciosas; movimento mínimo e preciso.
- **Para que produto/usuário**: corporativo que precisa de confiança, produto editorial,
  ferramenta de trabalho séria, longevidade visual (atemporalidade).
- **O que recusa**: cor decorativa, efeito, ruído, moda passageira — e também o vazio
  que remove informação necessária ("minimal não é vazio", regra do repo atual).

### Resumo comparativo

| | Glass | Fun | MDL | Minimal |
|---|---|---|---|---|
| Filosofia | Material e profundidade | Personalidade e expressão | Familiaridade e produtividade | Essencialidade e precisão |
| Conquista por | Impacto | Emoção | Costume | Maturidade |
| Superfície | Vidro translúcido em camadas | Palco de identidade | Tonal adaptativa | Quieta, espaço negativo |
| Cor | Dark + accent (hoje) | Viva, protagonista | Dinâmica por seed | Monocromática |
| Motion | Curto, profundidade | Microinteração expressiva | Espírito Material | Silencioso |
| Produto típico | SaaS premium, vitrine | Educação, consumo, comunidade | Produtividade, Android | Corporativo, editorial, longevidade |
| Estado hoje | 43 tokens dark **[Construído]** | Só desenho | Só desenho (caiu do resumo de 30/11) | Só desenho |

---

## 4. Os 4 modos expressivos do Fun

Estrutura 4 + 4 **[ChatGPT, validada com o Leo]**: Core → 4 linguagens → 4 modos
expressivos dentro do Fun. Os modos **não são temas nem novos design systems** — são
configurações de direção visual: forma, cor, tipografia, ilustração, motion, superfície
e composição. O mesmo contrato de componente, quatro direções de arte.

| Modo | Direção | Origem |
|---|---|---|
| **Cartoon** | Pegada de quadrinhos, traço e humor visual; capacidade do Fun, não identidade obrigatória | Pergunta/proposta do Leo **[Leo]**; formalizado pelo ChatGPT |
| **Editorial** | Direção de revista: tipografia forte, grade editorial, composição de publicação | **[ChatGPT]** |
| **Geometric** | Geometria como assinatura: formas básicas, construção visível, ritmo matemático | **[ChatGPT]** |
| **Pop** | Cor e energia pop: contraste alto, referências de cultura pop/social | **[ChatGPT]** |

Regras registradas:

- Cartoon é **capacidade/direção**, não obrigação: um produto Fun pode não ser cartoon.
- Modo não muda contrato: componente, acessibilidade e semântica são os do Core.
- "Divertido não significa infantil" vale para os quatro modos.
- Nenhum modo foi detalhado além do nome e da direção geral **[Aberto]** — paleta,
  tipografia e regras de cada modo não existem em documento nenhum ainda.

---

## 5. Core único — a arquitetura que sustenta as 4 linguagens

A tese que amarra tudo **[ChatGPT, 26/11]**: **um Core, quatro linguagens**. Não quatro
bibliotecas independentes. O que é compartilhado e o que muda:

### O que é do Core (igual nas 4 linguagens)

- **Contratos de componente**: mesmo componente, mesma API, mesmo comportamento,
  mesma acessibilidade — muda forma, superfície, feedback e identidade.
- **Semântica**: papéis de cor e de interface significam a mesma coisa em qualquer
  linguagem (ação primária, erro, texto secundário…).
- **Acessibilidade**: WCAG 2.2 AA como piso; contraste, foco, estado nunca só por cor.
- **Tokens globais**: a fundação compartilhada (escala de espaço, por exemplo, pode ser
  uma só; o que muda é o valor que cada linguagem atribui aos papéis).
- **Comportamento e interação**: estados, teclado, foco, feedback — o contrato de uso.

### Tokens em três níveis **[ChatGPT, 26/11 22:45]**

1. **Global** — valores primitivos compartilhados (escalas, paletas-base).
2. **Language** — o que cada linguagem faz com os globais (sua direção visual).
3. **Semantic** — papéis com significado (`color.text-muted`, `color.accent`), que é o
   que componente consome. Componente nunca consome valor cru.

Regras associadas:

- Tokens e contratos são a referência; cada plataforma os interpreta conforme suas
  capacidades **[ChatGPT]**.
- Exportação em JSON/DTCG; formatos por plataforma (CSS/SCSS, XAML, Rust) e sincronização
  com Figma **[ChatGPT]**.
- Nome por papel, nunca por valor; renomear token publicado exige major **[OpenCode,
  repo atual]**.
- Token órfão é dívida; token novo exige uso real **[OpenCode, repo atual]**.

### Eixos separados da linguagem **[ChatGPT, 26/11]**

Light/dark, densidade e contraste são dimensões **ortogonais** à linguagem: qualquer
linguagem pode ser clara ou escura, densa ou espaçosa, contraste normal ou alto. Isso
implica, na prática, que cada linguagem precisa de valores para cada combinação que
decidir suportar — e contraste testado em cada uma **[Jarvis, consequência]**.

### Acessibilidade

- WCAG 2.2 (AA) citado desde a primeira etapa do conceito **[ChatGPT]**.
- Contraste mínimo 4.5:1 texto normal, 3:1 texto grande/ícones; estado nunca só por cor
  **[OpenCode, repo atual]** — e provado por cálculo nos tokens atuais (seção 10).
- `prefers-reduced-motion` zera durações **[Construído]**.
- Tema claro só com paridade de contraste verificada **[OpenCode, repo atual]**.

### Prefixo e convenções **[ChatGPT, 26/11 23:36]**

- Web Components: prefixo **`aet-`** — `<aet-button>`, `<aet-card>`.
- Convenções próprias por superfície: CSS, tokens (exemplo da origem:
  `--aet-color-primary`), React/Vue, Rust, .NET e pacotes npm.
- Pacotes citados na origem: `@aether/core`, tokens, e pacotes por linguagem
  (`glass`, `fun`, `mdl`…); imports para Tailwind/Bootstrap.
- **Divergência com o repo atual [Jarvis]**: o repo usa `--aether-*` e pacote
  `@aether/tokens`. A convenção `aet-`/`--aet-*` da origem nunca foi aplicada nem
  rejeitada formalmente **[Aberto]**.

### Especificação × apresentação × implementação **[ChatGPT]**

Separar três coisas: a **especificação** (contratos, tokens, regras — a verdade), a
**apresentação** (como cada linguagem se manifesta) e a **implementação** (cada
plataforma). É o que permite o mesmo AETHER existir em Web, Rust, .NET e Figma sem virar
quatro produtos.

---

## 6. Componentes e padrões

### Princípio

Um componente, um contrato, quatro identidades. O exemplo recorrente nas conversas é o
**Button**: mesmo contrato em Glass, Fun, MDL e Minimal; mudam forma, superfície,
feedback e identidade. Não se criam quatro componentes diferentes por linguagem
**[ChatGPT]**.

### Grupos e componentes citados na origem **[ChatGPT]**

Evolução das listas ao longo de 26/11:

- Primeira lista: Button, Input, Select, Modal, Drawer, Toast, Table, Tabs.
- Etapa Glass: GlassButton, GlassPanel, GlassNavigation, GlassDialog, GlassInput,
  GlassDock, GlassCard, GlassToolbar, GlassNotification, GlassOverlay.
- Biblioteca completa por grupos: **Foundation, Materials, Controls, Navigation,
  Containers, Feedback, Spatial, Data, Composition**.
- Espaciais: SpatialPanel, SpatialDock, SpatialNotification, SpatialControls — com
  propriedades de profundidade, âncora, orientação, distância, billboard, oclusão e modo
  de interação.
- Exemplos no trecho de IA: `<AetherCard>`, `<AetherMetric>` (exemplos, não pacotes
  existentes — a própria conversa marca isso).

### Padrões completos, não só componentes **[ChatGPT, a partir do propósito do Leo]**

A ambição registrada vai além de componente isolado: **padrões compostos** — dashboard,
visualização de dados, fluxos completos, layout desktop — para que humano ou IA monte
uma tela inteira consistente, não só peças soltas. É a diferença entre biblioteca e
sistema.

### Estado real **[Construído]**

Nenhum componente existe. O repo tem 43 tokens e uma classe utilitária (`.aether-glass`).
O roadmap do repo coloca componentes headless (button, input, card, badge, dialog) na
Fase 2 e adaptadores React/Vue na Fase 3 — decisão do OpenCode executando, coerente com
"tokens primeiro, componentes depois" do README atual.

---

## 7. Plataformas, distribuição e camadas transversais

Tudo nesta seção é desenho da origem **[ChatGPT, sobre pedidos do Leo]**, salvo marcação
contrária. Nada disto foi construído, exceto onde indicado.

### Plataformas e prioridades

Ordem de prioridade registrada em 26/11 23:36:

1. **Web primeiro**: Web Components, CSS/tokens, Tailwind.
2. Depois: Bootstrap, Figma, AI Skills.
3. MCP em prioridade média.
4. Depois: Rust, .NET, Flutter/Swift/Kotlin, Spatial.

Detalhes por plataforma:

- **Figma**: biblioteca Figma como superfície de design; plugin de sincronização de
  tokens (DTCG) ligando Figma e engenharia.
- **Web Components**: implementação web principal, prefixo `aet-`.
- **Tailwind / Bootstrap**: integração sem quebrar o comportamento deles; instalação e
  uso facilitados; exemplos de pacotes/imports citados na origem.
- **React/Vue**: adaptadores com a mesma API (no repo atual, Fase 3 do roadmap
  **[OpenCode]**).
- **Rust**: Slint/Iced citados; Windows nativo sem WebView; distribuição via Crates.io.
- **.NET/C#**: WinUI 3/Avalonia citados; Windows nativo sem WebView, separado do Rust;
  distribuição via NuGet.
- **Flutter/MAUI, Swift, Kotlin**: implementações nativas futuras.
- **Spatial/AR/VR**: WebXR/WebGL/Three.js/WebGPU, câmera e orientação, com ressalvas de
  rastreamento; **Spatial Playground é demonstração/showcase, não o produto**. MVP
  espacial citado como playground.
- **Renderização**: motores nativos por plataforma + Material Engine opcional;
  renderização híbrida nativa/customizada com fallback; consistência perceptiva acima de
  pixels idênticos.

### Distribuição e adoção

- Canais citados: GitHub, Figma Community, npm, Crates.io, NuGet, AI Skills, MCP.
- Pacotes instaláveis separadamente (core, tokens, linguagens).
- **Três níveis de adoção** (da especificação/tokens até implementação completa).
- **AETHER Studio**: ferramenta visual (playground/editor) para montar, exportar tokens
  e ver as linguagens.
- Testes de conformidade: uma implementação só é "AETHER" se passa no contrato.
- Práticas de engenharia citadas: SemVer, CI/CD, regressão visual, WCAG 2.2 AA,
  contratos de API, ADRs, SBOM, governança aberta, monorepo modular.
- Licença MIT citada desde o início. **[Construído]** O repo declara MIT mas não tem o
  arquivo LICENSE (seção 10).

### Camada de IA do AETHER

- **AI Skills**: habilidades para agentes de IA usarem o AETHER corretamente.
- **MCP**: servidor MCP para agentes consultarem componentes, tokens e regras.
- **Design Intelligence**: a IA consulta componentes/tokens, constrói por contratos,
  valida o resultado e corrige — o mecanismo por trás do propósito do Leo (criar com IA
  e sair consistente).
- **Blueprint (arquivo)**: contrato visual versionado do projeto — o que uma IA ou humano
  lê para saber qual linguagem, tokens e padrões aquele projeto usa.
- Projetos "AI-agent-friendly" desde a origem: AGENTS.md, contratos, schemas, exemplos,
  comandos verificáveis, testes, regras do que não modificar. (O repo atual já tem
  AGENTS.md **[Construído]**.)

### Camada Experience (Awwwards) **[Leo pergunta, ChatGPT propõe]**

Para sites nível Awwwards, **não** uma quinta linguagem: uma camada transversal
**AETHER Experience** — direção de arte, composição, storytelling, motion e interação —
mais um **Creative Engine** (direção artística assistida por IA) e um **Quality
Standard** mensurável. A linguagem define a identidade; a camada Experience define a
ambição da peça.

---

## 8. Engineering Blueprints — o ecossistema

O ecossistema nasceu em 30/11/2026: pedido do Leo **[Leo]**, enquadramento do ChatGPT
**[ChatGPT]**, forma final e execução do OpenCode **[OpenCode]**. A frase que resume:
**uma plataforma de padrões de engenharia, não um catálogo de templates** — template
entrega arquivos; plataforma entrega decisões, convenções, qualidade e previsibilidade.

### As 6 famílias

| # | Família | Resolve | Origem |
|---|---|---|---|
| 0 | **Foundation** (`standards/`) | Convenções, qualidade, governança, CI reutilizável | ChatGPT (engineering-standards) → OpenCode (standards/ no monorepo) |
| 1 | **Application** (`templates/`) | Laravel, Angular, React, Vue, Svelte prontos para produção | Leo |
| 2 | **Architecture** (`architecture/`) | Modular monolith, hexagonal, event-driven, SaaS multitenant, serverless, microservices | Leo + ChatGPT |
| 3 | **Infrastructure** (`infra/`) | AWS, GCP, Azure, OCI, Alibaba — módulos + stacks | Leo |
| 4 | **Intelligence** (`ai/`) | Gateway, RAG, fine-tuning, agentes, multicanal | Leo (camada de IA) |
| 5 | **Design** (`aether`, repo próprio) | Linguagem visual, tokens, componentes | Leo (AETHER) + ChatGPT (família) |

Na proposta original do ChatGPT eram 5 famílias (AETHER, Framework, Infrastructure,
Architecture, Toolkits/DevEx) e a IA entrou como sexta a pedido do Leo. A numeração
0–5 acima é a do repo atual **[Construído]**.

### Decisões de forma **[OpenCode]**

- **Um monorepo, não ~30 repos**: repos separados divergem e repo abandonado é sinal
  negativo. AETHER separado porque design system tem ciclo de release próprio.
- **O diferencial é o gerador + kernel, não o template**: ninguém clona 12 templates;
  o produto é `bp new` gerando projeto que já nasce no padrão.
- **Stub honesto**: módulo sem teste verde é marcado como especificado/stub, nunca como
  pronto. "Stub honesto vale mais que scaffold quebrado."
- **ADRs de "quando NÃO usar"**: cada arquitetura documenta custo, limitação e quando
  evitá-la.
- **AI-friendly por construção**: AGENTS.md, estrutura previsível, comandos verificáveis,
  limites explícitos para agentes.
- **Sem lock-in de fornecedor**: OpenRouter é um adaptador; o contrato é o mesmo para
  qualquer provider, incluindo modelo local.
- **Contrato antes de código**: se dois módulos falam, existe schema versionado.

### Kernel — o centro do sistema **[OpenCode; Construído]**

`packages/kernel`: contratos compartilhados por todos os templates — **envelope de erro**
único, **health check** único, **env** validado, **auth** (claims `sub`, `tenant_id`,
`scopes`), **log** estruturado, **result**. Cada template implementa o adaptador da sua
linguagem, nunca um formato novo. Provado com 34 testes e typecheck limpo na origem;
erro interno não vaza mensagem, `assertTenant` responde not_found contra IDOR, env agrega
todos os erros no boot, log redige segredo em profundidade.

`packages/ai-sdk` **[Construído]**: contrato do gateway de IA + cliente de streaming
(SSE), incluindo o contrato `CanonicalMessage` do multicanal.

### CLI `bp new` **[OpenCode; Construído]**

- `bp list` lista templates e features; `bp new <dir> --template react --with-ai` gera
  projeto a partir do template, aplica overlay de IA sem copiar a pasta de overlays,
  substitui tokens de nome/título/slug e recusa diretório ocupado sem `--force`.
- Roadmap da CLI: `--arch`, `--cloud`, `--features auth,ai,obs`.
- Demo de 30 segundos vale mais que 300 READMEs — a CLI é a vitrine executável.

### Templates **[Leo + ChatGPT; estado Construído]**

- Stacks sugeridas na origem: Laravel (PHP, PostgreSQL, Redis, Pest), Angular
  (TypeScript, RxJS, Signals), React (TypeScript, Vite), Vue (Vue 3, Pinia, Vite),
  Svelte (SvelteKit, TypeScript).
- Base comum de qualidade: autenticação/autorização, ambiente, erro global, validação,
  logging estruturado, testes, docs de API, Docker, CI/CD, health checks, segurança e
  dependências, integração com AETHER.
- Ideia original de duas versões por framework (Starter mínima × Production completa)
  **[ChatGPT]** — não entrou no repo **[Aberto]**.
- Estado: **React funcional** (Vite + TS + envelope de erro + health, build provado na
  origem); Vue, Svelte, Angular e Laravel como stubs documentados (manifesto + AGENTS.md,
  sem app). Ordem de construção registrada: Vue → Svelte → Laravel → Angular, por
  custo/benefício.

### Arquiteturas de referência **[ChatGPT + OpenCode; estado Construído como spec]**

Modular monolith (prioridade máxima, o default recomendado), hexagonal/clean,
event-driven (outbox, idempotência, DLQ), SaaS multitenant (isolamento, RBAC, billing,
limites por plano), serverless, microservices (por último — só quando o monólito modular
doer de verdade), CQRS/event sourcing citado na proposta original. Cada uma com ADR,
custos, limitações e quando não usar. Estado: README + ADR por padrão; exemplos
executáveis são fase futura.

### IaC multicloud **[Leo + ChatGPT; estado parcial Construído]**

- Terraform/OpenTofu como primeira linguagem; módulos reutilizáveis separados de stacks
  de implantação; três níveis (Foundation: rede/IAM/segurança/DNS; Application:
  containers/banco/cache/storage; Production: HA, backup, monitoramento, recuperação).
- **Mesma interface de módulo nas 5 clouds** (`network`, `database`, `object_storage`,
  `container_runtime`) para stacks portáveis: AWS (VPC, ECS/EKS, RDS, S3, Lambda),
  GCP (VPC, GKE, Cloud Run, Cloud SQL, GCS), Azure (VNet, AKS, Container Apps, Azure SQL,
  Blob), OCI (VCN, OKE, Autonomous DB, Object Storage), Alibaba (VPC, ACK, RDS, OSS).
- Ressalva do OpenCode: Alibaba + OCI têm retorno baixo de audiência e custo alto de
  manutenção — stub documentado até as três primeiras existirem.
- Estado: módulo AWS de rede (VPC 2 AZs, subnets, NAT, flow logs) validado com
  `terraform validate` na origem; demais clouds com interface definida.

### Camada de IA — Intelligence **[Leo pede; ChatGPT desenha; OpenCode corrige e constrói parte]**

Pedido do Leo: integração com IA com fundamentos de RAG, fine-tuning e multicanal
(OpenRouter). Desenho do ChatGPT: sexta família, engenharia para aplicações AI-Native —
LLM Gateway, RAG Engine, Fine-tuning, Agent Engineering (tools, workflows, MCP, memória),
Multimodal, AI Observability (tracing, avaliação, custos, qualidade). Correções técnicas
do OpenCode, que viraram decisão:

- **OpenRouter não é base de embeddings/RAG**: é roteador de inferência. RAG exige
  abstração própria de embedding, porque o modelo fica gravado no índice e trocar exige
  reindexação.
- **Fine-tuning fecha em endpoint OpenAI-compatible**: treino fora (LoRA/QLoRA, PEFT,
  Unsloth), serving padronizado (vLLM/Ollama), e o gateway enxerga o modelo tunado como
  só mais um provider.
- **Multicanal exige schema único**: um `CanonicalMessage` versionado (papel, conteúdo
  tipado texto/imagem/áudio/arquivo, canal, conversa, tenant); WhatsApp, Telegram, Web,
  mobile, desktop e voz são adaptadores tradutores, não casos especiais. Multicanal em
  duas dimensões: provedores e interação.
- **Custo se lê, não se estima**: `usage`/`cost` por requisição, gravado por
  tenant/app/tarefa/modelo. Orçamento por tenant, fallback entre modelos e providers,
  seleção por tarefa, streaming, function calling, structured outputs, privacidade e
  retenção.
- **Eval como credibilidade**: dataset dourado em JSONL rodando no CI com score mínimo.
- **RAG × fine-tuning são especialidades distintas**: RAG é conhecimento externo
  recuperável (ingestão, chunking, embeddings, busca híbrida, reranking; pgvector e
  afins); fine-tuning é especialização de comportamento (dataset, SFT, LoRA/QLoRA/DPO,
  registry, deploy).
- **AI-Ready Blueprints**: cada template nasce preparado para IA de forma opcional,
  seguindo os mesmos contratos (overlay `--with-ai` no React **[Construído]**).

Estado **[Construído]**: `ai/gateway` funcional (`/v1/chat` + SSE, fallback, orçamento por
tenant, usage); `ai/rag-engine`, `ai/channels`, `ai/eval` especificados (pipeline e
contrato documentados); fine-tuning-lab como desenho.

### Standards e governança **[ChatGPT + OpenCode; Construído]**

`standards/` com convenções (naming, commits, git-flow, versionamento), qualidade
(testes, segurança, code review), documentação (templates de README/AGENTS/ADR) e
governança (contributing, release-policy). Critérios de publicação da origem:
documentação completa, diagrama + ADR, lint/testes/análise estática, segurança, pipeline
executável, SemVer, instalação reproduzível e testada, IA-friendly.

### CI e o bloqueio de billing **[Construído]**

GitHub Actions bloqueado por billing da conta desde o nascimento (repo público teria
Actions grátis; o bloqueio é da conta). Leo declarou orçamento zero e propósito de
portfólio. Saída do OpenCode: **Azure Pipelines** (minutos grátis sem cartão) como gate,
Actions desativado sem apagar. Jenkins foi descartado por exigir servidor ligado 24/7.

### Como o AETHER se conecta ao ecossistema

No desenho: templates consomem os tokens do AETHER e nenhum template inventa cor; o
kernel é o ponto único de verdade de contratos de engenharia, e o AETHER é o ponto único
de verdade visual. Na prática atual **[Construído]**: o template React copia um
subconjunto de tokens com nomes diferentes e hex literais — a conexão é intenção, ainda
não mecanismo (seção 10).

---

## 9. Construído × perdido na tradução × nunca decidido

### Construído de verdade **[Construído, verificado 22–23/12/2026]**

**Repo `aether`** (1 commit, 30/11/2026): 43 tokens em JSON + CSS em paridade exata
(cor 12, tipografia 11, espaço 8, raio 4, sombra 2, blur/opacidade/motion 6), classe
`.aether-glass`, `prefers-reduced-motion`, princípios e governança escritos
(`docs/PRINCIPLES.md`, `AGENTS.md`, `CHANGELOG.md`), pacote `@aether/tokens` v0.1.0 com
exports CSS/JSON. Contraste calculado forte: texto/fundo 16,37:1, muted 7,34:1, accent
12,75:1, texto sobre accent 10,91:1, danger 7,03:1 — tudo acima do piso que o próprio
repo exige, mesmo no pior fundo.

**Repo `engineering-blueprints`** (4 commits, 30/11/2026): kernel com testes, ai-sdk com
contrato `CanonicalMessage` e cliente SSE, CLI `bp new` funcional, template React que
builda, gateway de IA funcional com fallback/orçamento/streaming, módulo AWS de rede
validado, standards/ADRs/arquiteturas/camada de IA documentados, CI em Azure Pipelines.

### Perdido na tradução

| Ideia | Onde nasceu | Onde se perdeu |
|---|---|---|
| **MDL** (linguagem Material) | 26/11 22:45, três linguagens | Resumo de 30/11 10:06 listou só "Glass · Fun · Minimal" |
| **4 linguagens como sistema** | 26/11 (Minimal proposto pelo Leo) | OpenCode recebeu o resumo sem MDL nem estrutura 4+4; criou 1 linhagem |
| **4 modos do Fun** (Cartoon/Editorial/Geometric/Pop) | 26/11 | Nunca chegaram ao paste de execução |
| **Tokens em 3 níveis** (Global/Language/Semantic) | 26/11 | Repo tem nível único de papéis, sem camada de linguagem |
| **Light/dark/densidade/contraste ortogonais** | 26/11 | Repo é dark-only, sem estrutura de tema |
| **Prefixo `aet-`** | 26/11 23:36 | Repo usa `--aether-*` / `@aether/tokens` |
| **Design Intelligence, Blueprint, Studio, Experience** | 26/11 | Não entraram em repo nenhum |
| **Spatial, Rust, .NET, Figma, MCP, AI Skills** | 26/11 | Não entraram; roadmap do repo é só web |
| **Starter × Production por template** | 30/11 10:06 | Template único por framework |
| **Catálogo `awesome-engineering-blueprints`** | 30/11 10:06 | Monorepo assumiu o papel de porta de entrada |

Nada disso foi rejeitado por decisão. Foi compressão de contexto entre conversas: cada
resumo guardou a manchete e perdeu a estrutura.

### Nunca decidido **[Aberto]**

- Se o AETHER é produto open source para adoção, vitrine de portfólio, ou os dois em
  fases — as conversas de 26/11 falam adoção; a de 30/11 fala portfólio.
- Nome final/slogan, e se "AETHER" fica (nasceu provisório).
- Valores reais de Fun, MDL e Minimal (nenhum token dessas linguagens existe).
- Regras concretas dos 4 modos do Fun além do nome e da direção.
- Se spatial/Rust/.NET continuam no escopo ou são cortados conscientemente.
- Publicação real dos pacotes (npm etc.) e versionamento público.
- Qual linguagem estreia primeiro em produto de verdade do Leo.

---

## 10. Problemas atuais do repo `aether`

Da análise detalhada de 23/12/2026 **[Jarvis]** (relatório completo:
`analise-aether-2026-12-23.md`, na mesma pasta deste documento):

1. **Exemplo do README quebrado**: usa `--aether-surface`, `--aether-border` e
   `--aether-blur`, que não existem; as variáveis reais são `--aether-color-surface`,
   `--aether-color-border` e `--aether-blur-glass`.
2. **Não é DTCG consumível**: declara o schema do padrão, mas usa `value`/`role` em vez
   de `$value`/`$type`/`$description`; ferramentas do ecossistema não leem como está.
3. **CSS derivado à mão**: sem gerador, sem teste de paridade, sem CI — a "fonte da
   verdade" é protegida por checklist manual, num ecossistema cuja regra é teste verde.
4. **Dark-only**: um `:root` só; sem estrutura de tema; o accent menta não passaria em
   fundo claro.
5. **Faltam tokens de produto real**: foco, hover/active/disabled, `info`, link,
   overlay de modal, fundo de input, z-index, breakpoints, pesos de fonte, cores de
   gráfico, decisão de densidade.
6. **Accent ≈ success**: dois verdes vizinhos; ação primária e sucesso se confundem.
7. **`.aether-glass` sem fallback**: `color-mix` + `backdrop-filter` sem prefixo; e é um
   componente antes da fase de componentes.
8. **Sem arquivo LICENSE**, apesar do MIT declarado.
9. **Adoção divergente no dia 1**: o template React do blueprints copia subconjunto com
   nomes diferentes, hex literais e um gradiente que as regras do AETHER proíbem.

Notas da análise: conceito/governança 8, tokens centrais 7, contraste 9,
implementação/distribuição 3, completude para produto 4, adoção/prova 1.
Veredito: fase 1 honesta como contrato; ainda documento com CSS, não design system em uso.

---

## 11. Experimento de validação

Proposto nas conversas de 26/11 **[ChatGPT]**, nunca executado:

- **Uma mesma tela de referência** (um produto/dashboard realista) implementada nas
  **quatro linguagens**, sobre o mesmo Core e os mesmos contratos.
- Testadores: desenvolvedores de perfis diferentes (citados: Bootstrap, Tailwind) e um
  **agente de IA** construindo a partir dos contratos.
- Medir: tempo, quantidade de código, personalizações necessárias, consistência,
  qualidade percebida e custo de manutenção.
- Pergunta que o experimento responde: dev de verdade usaria e recomendaria? Em quais
  contextos cada linguagem vence?
- Condições de recomendação registradas: qualidade visual excepcional, adoção sem
  atrito, IA integrada, manutenção confiável, liberdade sem fragmentação.

É o experimento que transforma o desenho de 26/11 em prova — e a tela de referência é,
ao mesmo tempo, o primeiro consumidor fiel que o AETHER nunca teve.

---

## 12. Roadmap consolidado

Fusão dos roadmaps da origem (26/11 e 30/11), do roadmap dos repos e da ordem barata da
análise de 23/12. **Sequência proposta, não decisão do Leo [Aberto]** — e subordinada à
prioridade atual dele, que é o AutoControl; nada aqui deve furar essa fila sem ele mandar.

### Fase 0 — Registrar e corrigir a base (barato, sem código novo de produto)

1. Este documento como registro de origem; decidir o que dele vira documento nos repos.
2. Corrigir o exemplo do README do `aether`; adicionar arquivo LICENSE.
3. Gerador JSON → CSS com teste de paridade e de contraste no CI (Azure Pipelines).
4. Template React consumindo os tokens de verdade, com os nomes reais, sem hex literal
   nem gradiente proibido.

### Fase 1 — As 4 linguagens em tokens

5. Estrutura de tokens em 3 níveis (Global / Language / Semantic) e formato DTCG real.
6. Valores das linguagens Fun, MDL e Minimal; Glass ganha tema claro com paridade de
   contraste; eixos light/dark, densidade e contraste como dimensões separadas.
7. Tokens de estado/produto (foco, hover/active/disabled, info, overlay, input) puxados
   por uso real, pela regra do próprio repo.
8. Tela de referência nas 4 linguagens (experimento da seção 11) — prova antes de
   componente.

### Fase 2 — Componentes

9. Componentes headless do Core (button, input, card, badge, dialog…) com contrato único
   e identidade por linguagem; prefixo decidido (`aet-` da origem ou o atual).
10. Padrões compostos: dashboard, dados, fluxos completos.
11. Modos do Fun detalhados (Cartoon/Editorial/Geometric/Pop) sobre os mesmos contratos.

### Fase 3 — Plataformas e IA

12. Adaptadores React/Vue; integração Tailwind/Bootstrap; biblioteca Figma com sync de
    tokens.
13. AI Skills + MCP + Design Intelligence: IA consultando contratos, construindo,
    validando e corrigindo; arquivo Blueprint como contrato visual do projeto.
14. AETHER Studio; camada Experience/Creative Engine/Quality Standard para peças de
    alto padrão visual.

### Fase 4 — Expansão (só com adoção provada na Web)

15. Rust, .NET, Flutter/Swift/Kotlin; Spatial/AR/VR como showcase.
16. Ecossistema blueprints: templates Vue/Svelte/Laravel/Angular reais, arquiteturas com
    exemplo executável, clouds além da AWS, RAG/eval/agentes funcionais.

---

## 13. Decisões abertas para o Leo

Sem resposta inventada — cada item aguarda o Leo:

1. **Propósito**: produto open source para adoção, vitrine de portfólio, ou fases dos dois?
2. **Escopo**: spatial, Rust e .NET continuam no desenho ou são cortados conscientemente?
3. **Nome e slogan**: AETHER fica? Qual posicionamento oficial?
4. **Prefixo**: `aet-` (origem) ou `--aether-*`/`@aether/*` (repo atual)?
5. **Ordem das linguagens**: qual estreia primeiro em produto real — Fun e Minimal, que
   ganharam seu coração, ou Glass, onde já há tokens?
6. **MDL**: acompanhar o Material vigente como mapeamento de papéis, e com que grau de
   identidade própria por cima?
7. **Modos do Fun**: os quatro ficam? Qual estreia primeiro?
8. **Publicação**: publicar pacotes (npm etc.) e assumir manutenção pública, ou manter
   como fundação interna dos seus produtos primeiro?
9. **Onde este documento mora**: só local, ou entra nos repos (ex.: especificação visual
   no `aether`, visão do ecossistema no `engineering-blueprints`)?
10. **Quando**: o que, se algo, entra na fila antes do AutoControl estar vendável?

---

## 14. Sugestões do Jarvis (fora da origem)

Marcadas como minhas, para não contaminar o registro:

- **Forge** — na conversa de 23/12 eu propus uma quinta ideia, uma linguagem operacional/
  industrial (superfície sólida, contraste máximo, densidade alta, alvo de toque grande)
  para PDV, oficina e obra. **Não é da origem e não substitui nenhuma das quatro.** Se um
  dia fizer sentido, ela pode nascer como modo denso do MDL ou do Minimal, em vez de
  quinta linguagem — o desenho original já tem eixos de densidade e contraste separados.
- **Gerador antes de linguagem nova**: com 4 linguagens × light/dark × contraste, manter
  CSS na mão é inviável; o gerador com testes de paridade/contraste é pré-requisito da
  Fase 1, não refinamento.
- **Um consumidor real antes de componente**: usar uma tela de produto seu (AutoControl ou
  CommerceCTRL) como tela de referência do experimento amarra o AETHER a uso de verdade e
  evita o destino "design system sem cliente".
- **Governança por linguagem**: reescrever os princípios do repo como princípios do Core
  + recusas de cada linguagem, para o Fun expressivo não violar regra escrita para o Glass.

---

## 15. Fontes

| Fonte | Data | O que prova |
|---|---|---|
| ChatGPT — "Criar Design System Open Source" — https://chatgpt.com/share/6b08ee1e-ed9c-83e8-9197-2cf2fdcb3fad | 26/11/2026 22:45 | Nascimento do AETHER, evolução NEXUS→LUME→AETHER, 3 linguagens, Leo propõe a 4ª minimal e pergunta do Cartoon |
| ChatGPT — "Criar Design System Open Source (1)" — https://chatgpt.com/share/6b2bbe67-2330-83b2-812a-512668473ef4 | 26/11/2026 23:36 | Validação 4+4, preferência do Leo, propósito humano+IA, Experience, prefixo `aet-`, experimento de adoção |
| ChatGPT — "Sugestões Para Boilerplates" — https://chatgpt.com/share/6b2bbe3a-b15c-83af-bee9-f4e204c24f9a | 30/11/2026 10:06 | Ecossistema de blueprints, 6 famílias, camada de IA; MDL já ausente do resumo |
| Sessão OpenCode "Ecossistema de blueprints com IA" — export `~/workspace/user/files/conversa_ecosistema.bin`; transcrição limpa em `~/workspace/aether-review/origem/conversa-limpa.txt` | 30/11/2026 11:51–13:08 | Execução: monorepo, kernel, CLI, gateway, repos públicos; AETHER criado do zero com 1 linhagem |
| Repo `leocalazans/aether` (leitura integral) | commit `6223a0a`, 30/11/2026 | 43 tokens, governança, nenhum componente |
| Repo `leocalazans/engineering-blueprints` (leitura de estrutura e status) | 4 commits, 30/11/2026 | Kernel/ai-sdk/CLI/template React/gateway funcionais; resto spec/stub |
| Análise detalhada do AETHER — `~/workspace/aether-review/analise-aether-2026-12-23.md` | 23/12/2026 | Problemas atuais, contraste calculado, notas, ordem barata de retomada |
| Memória de trabalho — `~/memory/topics/engineering-blueprints-aether.md` | 22–23/12/2026 | Genealogia consolidada e estado atual |

*Limites das fontes*: nos compartilhamentos do ChatGPT, parte das mensagens do Leo não
aparece (sobretudo na conversa de 26/11 22:45); intenções dele ali são marcadas como
inferidas quando vêm de reformulação do ChatGPT. Citações neste documento são curtas e só
onde a frase é a decisão; o resto é síntese.
