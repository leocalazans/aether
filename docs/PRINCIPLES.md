# Princípios — AETHER

Um design system é uma sequência de **recusas** documentadas. Estes são os critérios.

O AETHER é **um Core, quatro linguagens** (Glass, Fun, MDL, Minimal — ver
[`docs/linguagens/`](./linguagens/) e a origem em
[`docs/ORIGEM-E-VISAO.md`](./ORIGEM-E-VISAO.md)). A governança tem dois andares:

- **Princípios do Core** — valem para todas as linguagens, temas e densidades.
  Nenhuma linguagem pode negociá-los.
- **Recusas por linguagem** — cada linguagem tem as suas. O que é proibido no Glass
  pode ser a alma do Fun, e vice-versa.

## Princípios do Core

### 1. Um contrato, quatro identidades

Mesmo componente, mesma API, mesmo comportamento, mesma acessibilidade — mudam forma,
superfície, feedback e identidade. Não existem quatro componentes por linguagem, nem
uma quinta linguagem para resolver o que o Core deveria resolver. Tema (dark/light) e
densidade (comfortable/compact) são eixos ortogonais à linguagem.

### 2. Papel, não valor

`--aet-color-text-muted` descreve **para que serve**. `#93a0b5` descreve o que é.
Nomear por valor impede tema, impede linguagem e envelhece na primeira rebranding.
Tokens em três níveis — Global, Language, Semantic — e componente só consome o nível
semântico. Nunca valor cru, nunca hex literal onde existe token.

### 3. Contraste é requisito, não preferência

- Texto normal: **≥ 4.5:1** (WCAG 2.2 AA)
- Texto grande (≥ 24px ou ≥ 18.66px bold) e ícones: **≥ 3:1**
- Nunca comunicar estado **só** por cor — sempre cor + ícone + texto.
- Vale em toda combinação linguagem × tema, provado por teste automatizado.
  Tema claro só entra com paridade de contraste verificada.

### 4. Movimento curto e funcional

Feedback em 120–200ms, `ease-out`. Movimento existe para explicar mudança de estado.
`duration-slow` (320ms) existe só para superfície grande/dialog entrando em cena —
nunca para atrasar feedback de ação; além disso, o usuário já percebeu e está esperando. `prefers-reduced-motion` zera as
durações — não "reduz para 50ms". O Fun pode ter microinteração expressiva, dentro
desse orçamento.

### 5. Escala fixa de espaço

Base 4px (`space-1 = 0.25rem`). Não existe 13px, 17px, 22px. Se falta um degrau, o
layout está errado, não a escala. Densidade muda o respiro via token, não via número
mágico no componente.

### 6. Nenhuma linguagem pode ser mediana

Regra de qualidade da origem: se uma tela fica "ok" nas quatro linguagens mas não fica
**boa** em nenhuma, o problema é do Core. Corrija o Core; não dilua as linguagens até
virarem temas com nomes bonitos.

### 7. Token órfão é dívida

Todo token precisa de uso real. Token sem consumidor é removido no próximo release
minor, sem cerimônia. Token novo exige papel semântico nomeável, uso real, contraste
verificado e entrada no `CHANGELOG.md`. Renomear token publicado exige major — é
contrato público.

### 8. Consistência perceptiva, não pixels idênticos

A especificação não pertence a nenhuma plataforma; cada plataforma a interpreta
conforme suas capacidades. O que se garante é o mesmo significado, o mesmo contrato e
a mesma percepção — não o mesmo pixel.

## Recusas por linguagem

### Glass — um efeito, contido

No Glass, o único efeito sancionado é o vidro: superfície translúcida com blur e
profundidade com propósito (**Glass Restraint**). Gradiente, glow e sombra colorida
não entram: competem com o conteúdo e saem do controle de contraste. Nem tudo
transparente; nada de exagero Aero/Vista.

### Fun — expressivo, nunca infantil

Cor protagonista, geometria com assinatura, microinteração como linguagem — e os
quatro modos (Cartoon, Editorial, Geometric, Pop) como direções de arte. Recusa:
infantilizar, ser genérico e fazer graça em fluxo crítico. Dinheiro, segurança e erro
pedem tom direto em qualquer modo.

### MDL — inspirado, sem copiar

Espírito do Material vigente (superfícies tonais, cores dinâmicas, componentes
adaptativos) traduzido para os contratos do AETHER. Recusa: copiar a implementação do
Google, virar "mais um Material" sem identidade e congelar numa versão antiga das
diretrizes.

### Minimal — essencial, não vazio

Monocromático, tipografia protagonista, espaço negativo como material; cor semântica
só quando necessária. Recusa: cor decorativa, efeito, ruído, moda — e o vazio que
remove informação necessária. Minimal é hierarquia clara com poucos elementos;
densidade é decisão do produto.

## A tensão resolvida: "um efeito só" × Fun expressivo

A versão 0.1.0 tinha uma linhagem só e, com ela, uma regra global: "o único efeito
permitido é glass; gradiente não entra" e "Fun é sutil". Como regra **global**, isso
estrangula o Fun expressivo e a camada de experiência desenhados na origem. A
resolução da 1.0.0: **a regra desce um andar**. "Um efeito só" continua valendo —
dentro do Glass, onde é identidade. No Fun, expressão é identidade, limitada pelo Core
(contraste, movimento, tom direto em fluxo crítico), não pela contenção do vidro. Cada
linguagem recusa o que a descaracteriza; o Core recusa o que exclui, quebra contrato
ou inventa valor onde existe papel.

## Como decidir se algo entra

| Pergunta | Se "não" |
|---|---|
| Resolve um problema que já apareceu ≥ 2 vezes? | não entra |
| Tem papel semântico nomeável? | não entra |
| Funciona nas 4 linguagens e nos 2 temas mantendo contraste AA? | não entra |
| Pode ser expresso com token/componente existente? | use o existente |
| É identidade de uma linguagem só? | entra como recusa/regra daquela linguagem, não do Core |
