# Fun — personalidade e expressão

> _Creativity. Identity. Expression._

Expressivo, identitário e emocional — **sem ser infantil**. Cor protagonista, geometria
quadrada e de bloco, tipografia expressiva, microinteração como linguagem. Conquista
pela **emoção**; junto do Minimal, ganhou o coração do Leo. Superfície é palco de
identidade, não neutralidade.

## Temperamento

- Personalidade antes de neutralidade: o produto tem cara, voz e memória.
- Cor é protagonista, não acento; forma tem assinatura.
- Movimento carrega personalidade — dentro do orçamento do Core (curto, funcional,
  `prefers-reduced-motion` zera).

## Forma: quadrada, de bloco

A assinatura formal do Fun é o **canto quadrado**: componentes e superfícies são
blocos de cantos retos (radius zerado/mínimo), não formas arredondadas nem "pill".
É o que separa o Fun do Glass (superfícies líquidas, raios generosos) e do MDL
(tons e cantos do Material) à primeira vista, sem mudar nenhum contrato do Core:
mesmo componente, mesma API, outra geometria. Arredondar o Fun "para ficar
amigável" apaga a identidade — amigável aqui vem de cor, tipografia e movimento,
não de canto redondo.

## Os 4 modos expressivos

Estrutura 4 + 4 da origem: Core → 4 linguagens → 4 modos dentro do Fun. Modo **não é
tema nem novo design system**: é configuração de direção visual (forma, cor, tipografia,
ilustração, motion, superfície, composição) sobre o mesmo contrato de componente.
Ativa-se com `data-aether-mode` junto de `data-aether-language="fun"`.

| Modo | Direção |
|---|---|
| **Cartoon** | Pegada de quadrinhos, traço e humor visual. Capacidade do Fun, não obrigação: um produto Fun pode não ser cartoon. (Nasceu de pergunta/proposta do Leo.) |
| **Editorial** | Direção de revista: tipografia forte, grade editorial, composição de publicação. |
| **Geometric** | Geometria como assinatura: formas básicas, construção visível, ritmo matemático. |
| **Pop** | Cor e energia pop: contraste alto, referências de cultura pop/social. |

Regras dos modos:

- Modo não muda contrato: componente, acessibilidade e semântica são os do Core.
- "Divertido não significa infantil" vale para os quatro modos.
- Trocar de modo não pode quebrar contraste AA nem esconder estado só em cor.

## Quando usar

- Educação, consumo, comunidade.
- Produto que precisa de marca e memória (no ecossistema do Leo, é a linguagem natural
  do Allexus).
- Superfícies de aquisição e onboarding, onde emoção converte.

## Recusas

- Ser infantil; ser genérico; neutralidade corporativa.
- Canto arredondado/pill como padrão: a forma do Fun é quadrada, de bloco.
- Diversão em fluxo crítico: dinheiro, segurança e erro pedem tom direto, em qualquer
  modo. Nada de emoji no botão de pagamento.
- Expressão que custa acessibilidade: contraste, foco e label são do Core.

## Sistema (tokens)

Bloco impresso, até o fim — tudo em token, sem ramo no componente:

- **Geometria**: quadrada (raios 2/4/6), avatar/badge/switch quadrados, traço
  grosso (borda 2–3px). Pill só em círculo natural (radio, spinner).
- **Material**: cor chapada, sombra dura offset com blur zero em toda elevação;
  hover desliza contra a sombra que cresce, press afunda o bloco e a sombra
  colapsa (`motion.press-*` + `shadow.pressed`).
- **Tipografia**: display 800, botão em caixa alta; cada modo tem caixa/tracking
  próprios (Cartoon caixa normal arredondada, Editorial serifado com eyebrow
  muito espaçado, Geometric caixa alta espaçada, Pop sticker).
- **Motion**: spring elástico contido (140–280ms); Editorial é a exceção plana e
  precisa, Geometric é rápido e exato, Pop é o mais elástico.
- **Navegação**: menu em bloco com traço grosso e sombra dura; item atual
  preenchido de accent com sombra própria — **sem barra lateral**. Editorial
  vira índice de revista: sem caixa, fio de 2px no item atual.
- **Modos**: Cartoon (traço mais grosso, mais elástico), Editorial (serifado,
  plano, regras), Geometric (raio zero, caixa alta espaçada), Pop (sombra dura
  colorida). Modo muda o sistema inteiro, não só a paleta.
