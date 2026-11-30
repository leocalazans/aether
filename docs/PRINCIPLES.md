# Princípios — AETHER

Um design system é uma sequência de **recusas** documentadas. Estes são os critérios.

## 1. Papel, não valor

`--aether-color-text-muted` descreve **para que serve**. `#93a0b5` descreve o que é.
Nomear por valor impede tema, impede dark/light e envelhece na primeira rebranding.

## 2. Um efeito, não dez

O único efeito permitido é **glass** (superfície translúcida com blur). Gradiente, glow e
sombra colorida não entram: competem com o conteúdo e saem do controle de contraste.

## 3. Contraste é requisito, não preferência

- Texto normal: **≥ 4.5:1**
- Texto grande (≥ 24px ou ≥ 18.66px bold) e ícones: **≥ 3:1**
- Nunca comunicar estado **só** por cor — sempre cor + ícone + texto.

## 4. Movimento curto e funcional

120–200ms, `ease-out`. Movimento existe para explicar mudança de estado. Além de 250ms, o
usuário já percebeu e está esperando. `prefers-reduced-motion` zera as durações — não
"reduz para 50ms".

## 5. Escala fixa de espaço

base 4px (`space-1 = 0.25rem`). Não existe 13px, 17px, 22px. Se falta um degrau, o layout
está errado, não a escala.

## 6. Minimal não é vazio

Minimal = hierarquia clara com poucos elementos. Não é remover informação que o usuário
precisa. Densidade é decisão do produto; o token de espaço não decide por ele.

## 7. Fun é sutil

`Fun` no AETHER significa microinteração e linguagem, não emoji em botão de pagamento.
Em fluxo crítico (dinheiro, segurança, erro), o tom é direto.

## 8. Token órfão é dívida

Todo token precisa de uso real em um template. Token sem consumidor é removido no próximo
release minor, sem cerimônia.

## Como decidir se algo entra

| Pergunta | Se "não" |
|---|---|
| Resolve um problema que já apareceu ≥ 2 vezes? | não entra |
| Tem papel semântico nomeável? | não entra |
| Funciona em dark **e** mantém contraste? | não entra |
| Pode ser expresso com token existente? | use o existente |
