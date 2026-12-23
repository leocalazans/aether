# Minimal — essencialidade, precisão, atemporalidade

> _Essence. Precision. Timelessness._

A quarta linguagem, proposta pelo Leo em 26/11/2026: **minimal monocromática**. Preto,
branco e cinzas; espaço negativo como material; tipografia protagonista; geometria
rigorosa; movimento silencioso. Conquista pela **maturidade**; junto do Fun, ganhou o
coração do Leo.

## Temperamento

- Essencialidade: cada elemento justifica a própria presença.
- Precisão: grade, alinhamento e hierarquia tipográfica carregam a interface.
- Atemporalidade: nada que date a tela na próxima moda.

## Cor

Monocromática por princípio. Cores semânticas (erro, sucesso, atenção, informação) só
quando necessárias — e, quando aparecem, significam; nunca decoram. Estado continua
nunca sendo só cor: cor + ícone + texto, como manda o Core.

## Quando usar

- Corporativo que precisa de confiança.
- Produto editorial e ferramenta de trabalho séria.
- Superfícies de longevidade visual, onde redesenho frequente é custo, não feature.

## Recusas

- Cor decorativa, efeito, ruído visual, moda passageira.
- O vazio que remove informação necessária: **minimal não é vazio**. Hierarquia clara
  com poucos elementos, sem esconder o que o usuário precisa. Densidade é decisão do
  produto (eixo `data-aether-density`), não desculpa para sumir com conteúdo.
- Foco invisível em nome da limpeza: foco perceptível é requisito do Core, também —
  e principalmente — no monocromático.

## Sistema (tokens)

Precisão por subtração — tudo em token, sem ramo no componente:

- **Geometria**: cantos quase retos (raios 2/3/4), fios de 1px, avatar quase
  quadrado.
- **Material**: **sombra zero** em toda elevação, efeito zero, cor só semântica.
  Hierarquia é espaço (`layout.stack-gap`/`card-pad-*` maiores) e peso tipográfico.
- **Tipografia**: display 600 com tracking fechado (−0.04em), eyebrow muito
  espaçado (0.16em), botão em caixa normal peso 500.
- **Motion**: quase invisível (120–200ms, curva neutra); nada levanta, nada
  quica, press não translada nem escala — só o state layer responde.
- **Navegação**: **sem caixa nenhuma** (fundo transparente, padding zero): texto,
  espaço e um fio de 2px no item atual — a única linguagem com indicador
  lateral, e é um fio, não uma barra. Aba selecionada é fio sobre a linha.
- **Foco**: outline preciso com offset maior (4px) — visível sem gritar.
