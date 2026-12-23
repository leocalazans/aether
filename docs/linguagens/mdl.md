# MDL — familiaridade, produtividade, adaptação

> _Material Design. Always Evolving._

Linguagem **inspirada nas diretrizes evolutivas do Material Design, sem copiar o
Material**. O nome é MDL (AETHER-mdl): a referência é ao Material vigente, acompanhando
sua evolução pública — seja qual for a versão atual das diretrizes. Conquista pelo
**costume**: o usuário já sabe usar, porque se comporta como o que ele conhece.

> Nota de origem: o MDL foi uma das três linguagens originais de 26/11/2026 e se perdeu
> num resumo de 30/11/2026 que listou só "Glass · Fun · Minimal". Nunca foi rejeitado —
> foi compressão de contexto. A 1.0.0 o restaura.

## Temperamento

- Familiaridade e produtividade acima de assinatura visual.
- Superfícies tonais em camadas, componentes adaptativos, elevação e estados no espírito
  do Material.
- Cores dinâmicas: paleta derivada de seed, no espírito do Material atual, mapeada para
  os papéis semânticos do AETHER.

## Mapeamento, não importação

O MDL traduz papéis: forma, movimento e estados seguem o espírito do Material vigente,
mas os contratos, tokens e componentes são os do Core AETHER. Não importamos o sistema
do Google, não dependemos dos componentes dele e não prometemos paridade pixel a pixel
com nenhuma versão específica.

## Quando usar

- Produtividade e ferramentas de trabalho diário.
- App Android e usuário final que já vive no ecossistema Google.
- Produto onde treinamento quase zero vale mais que identidade visual forte.

## Recusas

- Copiar a implementação do Material.
- Virar "mais um Material" sem identidade AETHER.
- Congelar numa versão antiga das diretrizes: o MDL acompanha a evolução pública do
  Material — "always evolving" é compromisso, não slogan.
- Quebrar o contrato do Core para imitar um componente do Google: se não cabe no
  contrato `aet-*`, o problema se resolve no Core, para as quatro linguagens.

## Sistema (tokens)

Familiar por sistema, não por cópia — tudo em token, sem ramo no componente:

- **Geometria**: cantos tonais generosos (raio lg 24px), navegação e avatar em
  pílula/círculo, borda fina só onde estrutura.
- **Material**: superfícies tonais em camadas (bg → surface → raised → sunken),
  elevação difusa em duas camadas (ambiente + chave), sem traço de bloco.
- **Estados**: hover/pressed são **state layers** (`color.state-hover/pressed`,
  véu translúcido sobre a cor base), nunca troca brusca de cor nem sombra dura.
- **Tipografia**: display 600 contido, botão em caixa normal, eyebrow espaçado.
- **Motion**: curvas padrão sem bounce (150–300ms); press só escurece o state
  layer e escala 0.99 — nada teatral.
- **Navegação**: contêiner tonal **sem borda e sem sombra**; item atual é pílula
  tonal (`accent-soft` + accent), hover é state layer — **sem barra lateral**.
  Aba selecionada é indicador tonal sobre a linha de base.
