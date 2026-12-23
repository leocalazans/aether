# AGENTS.md — AETHER

Contrato de trabalho para agentes de IA (e humanos) neste repositório.
O propósito do sistema: criar à mão ou com IA e sair bonito, consistente,
padronizado e fácil. Este arquivo é como isso se garante na prática.

## Contexto

AETHER é um design system de **um Core e quatro linguagens** — Glass (material e
profundidade), Fun (expressivo, modos cartoon/editorial/geometric/pop), MDL (inspirado
no Material vigente, sem copiar) e Minimal (monocromático) — com tema dark/light e
densidade como eixos ortogonais. Tokens DTCG + Web Components `aet-*`. Origem e visão:
`docs/ORIGEM-E-VISAO.md`. Princípios: `docs/PRINCIPLES.md`. Recusas por linguagem:
`docs/linguagens/`.

## Invariantes

1. **O JSON DTCG é a fonte da verdade.** `tokens/aether.tokens.json`
   (`$value`/`$type`/`$description`) manda; `tokens/aether.css` é **gerado** por
   `npm run build:tokens` e **nunca editado à mão**. O CI reprova divergência
   (`git diff --exit-code tokens/aether.css`).
2. **Componente só consome token semântico.** Nada de hex literal, valor cru ou token
   global direto em `src/` e nas telas: só papéis (`--aet-color-text-muted`, nunca
   `blue-500`). Nome de token descreve para que serve, não o que é.
3. **Contrato único nas quatro linguagens.** Mesmo componente, mesma API, mesmo
   comportamento e acessibilidade em Glass/Fun/MDL/Minimal; muda forma, superfície,
   feedback e identidade via tokens e atributos `data-aether-*`. Proibido componente
   duplicado por linguagem e proibida quinta linguagem.
4. **Contraste AA testado.** Texto normal ≥ 4.5:1, texto grande/ícones ≥ 3:1
   (WCAG 2.2 AA), em toda combinação linguagem × tema, provado por `npm test`.
   Estado nunca só por cor: cor + ícone + texto. Foco sempre visível.
   `prefers-reduced-motion` zera durações.
5. **Eixos ortogonais.** `data-aether-language` (glass/fun/mdl/minimal),
   `data-aether-mode` (cartoon/editorial/geometric/pop — só no Fun;
   liquid/aero — só no Glass, liquid é o padrão contido e aero o
   glassmorphism máximo),
   `data-aether-theme` (dark/light), `data-aether-density` (comfortable/compact).
   Linguagem não é tema; não misture os eixos.
6. **Recusas por linguagem são lei local.** Glass: um material só, contido — o
   único gradiente é a luz no vidro (sheen/rim especular); sem glow nem sombra
   colorida decorativa. Fun: expressivo, nunca infantil, tom direto em fluxo
   crítico. MDL: inspirado no Material, sem copiar. Minimal: monocromático,
   sem cor decorativa, sem vazio que remove informação.
6b. **Linguagem é sistema, não máscara.** Cada linguagem (e modo do Fun) define em
   tokens geometria, borda, elevação/material, tipografia (peso/tracking/caixa),
   motion (duração/curva/press/hover), ritmo e tratamento de navegação
   (`nav.*`/`layout.*`/`type.*`/`motion.*`). Componente consome o papel, sem ramo
   por linguagem. Menu não tem barra lateral genérica: Glass/Fun/MDL marcam o
   item atual por fundo (pílula de vidro, bloco, tonal); Minimal/Editorial, por
   fio de 2px. Trocar só a cor de uma linguagem é regressão.
7. **Token novo exige** papel semântico nomeável, uso real, contraste verificado nos
   temas e entrada no `CHANGELOG.md`. Token órfão sai no próximo minor. Renomear
   token/atributo publicado exige major — é contrato público.
8. **Escalas fechadas.** Espaço base 4px (não existe 13px); movimento de feedback
   120–200ms na curva da linguagem (`duration-normal` ≤ 280ms, `duration-slow`
   ≤ 320ms só para superfície grande/dialog, nunca para fazer o usuário esperar
   feedback). Se falta um degrau, o layout está errado, não a escala.

## Proibido

- Editar `tokens/aether.css` à mão ou commitar CSS divergente do JSON.
- Hex literal / valor cru em componente ou tela onde existe token semântico.
- Adicionar token "por simetria" (ex.: `radius.2xl` sem uso real).
- Tema, linguagem ou modo sem paridade de contraste AA verificada.
- Comunicar estado só por cor; remover label; esconder essencial em tooltip.
- Copiar componentes/tokens do Material Design no MDL.
- Renomear token, atributo `data-aether-*` ou evento publicado sem major.

## Comandos de verificação

```bash
npm ci                    # instala exatamente o lockfile
npm run build:tokens      # regenera tokens/aether.css a partir do JSON DTCG
git diff --exit-code tokens/aether.css   # paridade: CSS gerado == commitado
npm test                  # contratos dos componentes + contraste AA
npm run build-storybook   # documentação interativa compila
npm run storybook         # dev em http://localhost:6006 (toolbar: linguagem/modo/tema/densidade)
```

Antes de dizer "pronto": os cinco primeiros comandos verdes e a tela conferida no
Storybook nas quatro linguagens e nos dois temas. Prove, não afirme.

## Usando o AETHER (agentes consumidores)

Regras globais para qualquer agente gerando UI **com** o AETHER (num produto
consumidor ou neste repo). A versão completa e em inglês vive em
`llms-full.txt` / `skills/aether-ds/SKILL.md` / tool `get_usage_rules` do MCP —
todas geradas da mesma fonte (`scripts/build-manifest.mjs`); se divergirem,
o manifesto manda e o gerador é corrigido.

1. **Não invente API.** Só existem os 83 componentes `aet-*` (+ itens filhos como `aet-tab`, `aet-heading`, `aet-kanban-column/card`) do
   `src/manifest.json`, com os atributos/variantes/eventos listados lá. Se não
   está no manifesto, não existe: escolha o componente real mais próximo.
   Antes de gerar UI, consulte o MCP (`get_usage_rules`, `list_components`,
   `get_component`, `get_tokens`) ou leia `llms-full.txt`.
2. **Instale uma vez, do jeito documentado.** `npm install aether-ds`; importar
   `aether-ds/css`, `aether-ds/components.css` e `aether-ds` (registra os
   elementos). São Web Components: use como tags HTML em qualquer framework.
3. **Escolha uma linguagem por superfície** via
   `data-aether-language="glass|fun|mdl|minimal"` no `<html>` (ou subárvore):
   Glass = material premium/impacto; Fun = expressivo (modos
   cartoon/editorial/geometric/pop via `data-aether-mode`, só no Fun);
   MDL = familiar/produtividade; Minimal = monocromático/maturidade.
   Tema (`dark|light`) e densidade (`comfortable|compact`) são eixos
   ortogonais — linguagem não é tema, e identidade nunca se simula
   reestilizando componente ou trocando cor na mão.
4. **Mesmo componente, mesma API nas quatro linguagens.** Para mudar a
   identidade, mude o atributo de linguagem. Proibido fork de componente por
   linguagem e proibido "imitar" outra linguagem com CSS local.
5. **Layout próprio só com token semântico.** `var(--aet-color-surface)`,
   `var(--aet-color-text-muted)`, `var(--aet-space-4)`, `var(--aet-radius-lg)`.
   Proibido hex/rgb/raio/sombra/espaço literal onde existe token, e proibido
   token global de paleta (`blue-500`) em CSS de produto. Escala de espaço é
   fechada (base 4px; não existe 13px).
6. **Acessibilidade é contrato, não enfeite.** Contraste WCAG 2.2 AA, foco
   visível, estado nunca só por cor (cor + ícone + texto), label visível em
   todo campo (placeholder não é label), essencial nunca escondido em
   tooltip, `prefers-reduced-motion` respeitado, feedback em 120–200ms.
7. **Formulário pelo contrato.** Controles são form-associated: `name` +
   `label`, valor via `FormData` ou `host.value`/`host.checked`, eventos
   nativos `input`/`change` no host, erro via atributo `error`, ajuda via
   `hint`.
8. **Prefira o padrão documentado ao markup customizado.** `<table>` real
   dentro de `aet-table`, links reais em `aet-nav`/`aet-breadcrumb`,
   `<option>` reais em `aet-select`, `toast()` para notificação,
   `aet-dialog` `show()`/`close()` para modal, `aet-empty-state` com ação
   para lista vazia, `aet-skeleton` + `aria-busy` no pai enquanto carrega.
   Um botão primário por tela/seção; botão é ação, link é navegação.

## Camada para agentes (manutenção)

A descoberta por IAs é parte do produto, em cinco camadas geradas/mantidas
juntas: `llms.txt` (índice curto), `llms-full.txt` (docs completas),
`src/manifest.json` (manifesto legível por máquina), servidor MCP em `mcp/`
(tools ao vivo via stdio) e `skills/aether-ds/SKILL.md` (skill instalável).

- `src/manifest.json`, `llms.txt` e `llms-full.txt` são **gerados** por
  `node scripts/build-manifest.mjs` a partir de `src/components/` +
  `tokens/aether.tokens.json` + curadoria no próprio script. Nunca edite os
  três à mão; mudou componente/token/versão, rode o gerador e commite junto.
  `tests/ai-layer.test.mjs` reprova manifesto fora de sincronia com a fonte.
- O MCP (`mcp/server.mjs`, pacote próprio `aether-ds-mcp`) lê o manifesto e os
  tokens; não duplique spec de componente dentro dele. Decisão registrada em
  `mcp/README.md`: `@storybook/addon-mcp` não serve aqui (toolset de docs exige
  manifesto que só React/Angular-Vite/Vue3-Vite geram; o Storybook é
  html-vite) — revisitar se o suporte chegar a Web Components.
- Componente novo só está "pronto" com curadoria no gerador (descrição EN,
  exemplo copiável, do/don't) e manifesto regenerado.
