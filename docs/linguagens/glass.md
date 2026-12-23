# Glass — material, transparência, profundidade

> _Liquid Glass. Timeless Elegance._

A linguagem que nasceu dos materiais. Premium, sofisticada e contida: superfícies
**Liquid Glass** — translúcidas, em camadas, com profundidade e adaptação ao fundo —
vidro como identidade, mas nem tudo transparente. Conquista pelo **impacto**; é a
linguagem em que o Leo mais investiu no desenho original (26/11/2026).

## Temperamento

- Sofisticação contida: o conteúdo vem primeiro, o vidro emoldura.
- Profundidade real e percebida: camadas, elevação, adaptação ao fundo.
- Elegância atemporal, sem moda passageira de efeito.

A regra central é **Glass Restraint** (contenção do vidro): Liquid Glass sofisticado e
contido, sem exagero estilo Aero/Vista. Sutileza, profundidade com propósito.

## Materiais

Escalas de material desenhadas na origem: Clear / Frosted / Tinted / Diffused, depois
Clear / Frosted / Liquid / Tinted / Ambient / Adaptive Glass, e a escala de contenção
Clear / Soft / Frosted / Liquid. Na prática do Core, a superfície é **Liquid Glass**:
translúcida com blur, opacidade controlada por token, raios generosos e sombra suave,
em camadas que se adaptam ao fundo sem perder legibilidade. É o oposto formal do Fun
(quadrado, de bloco): no Glass a forma é líquida e contínua; a contenção vem da
disciplina do material, não de achatar a superfície.

## Quando usar

- SaaS premium e dashboards de impacto.
- Produto que vende pela percepção de qualidade.
- Vitrine do ecossistema (a primeira impressão do AETHER).

## Recusas

- Exagero estilo Aero/Vista; transparência total.
- Efeito sem propósito; profundidade decorativa.
- Gradiente, glow e sombra colorida competindo com o conteúdo.
- Vidro sobre vidro até o contraste morrer: contraste AA é requisito do Core e não se
  negocia pela estética — se o fundo ameaça o texto, a superfície ganha opacidade.

## Eixos

`data-aether-language="glass"` combina com `data-aether-theme="dark|light"` e
`data-aether-density="comfortable|compact"`. O modo expressivo (`data-aether-mode`)
não afeta o Glass — é exclusivo do Fun.

## Sistema (tokens)

Vidro de verdade, não card translúcido — tudo em token, sem ramo no componente:

- **Geometria**: cantos contínuos (raio lg 24px), controles e itens de menu em
  cápsula, avatar circular.
- **Material**: superfícies translúcidas em camadas sobre profundidade colorida,
  refração simulada (blur 28px + saturate ~2 + brightness), rim especular
  completo (topo/lateral/base nos insets de `shadow.*`) e sheen diagonal
  (`effect.highlight-opacity`) que acende em hover. O único gradiente permitido
  é a luz no próprio material.
- **Tipografia**: display contido (700, tracking −0.02em), eyebrow em caixa alta
  espaçada, botão em caixa normal.
- **Motion**: fluido (180–320ms, curva longa), hover levanta 3px e acende o
  especular, press comprime (scale 0.98) em vez de transladar.
- **Navegação**: cápsula de vidro flutuante; item atual é pílula acesa com rim e
  sombra própria — **sem barra lateral**. Tabs e paginação falam a mesma língua.
- **Fallbacks**: sem `backdrop-filter`, com transparência reduzida ou
  forced-colors, o vidro vira superfície sólida (tokens de efeito zerados).
