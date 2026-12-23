import React from 'react';
import { useGlobalsFromUrl, DocsPage, Hero, Section, CardGrid, Card, Code } from './DocsShell.jsx';
import './ai-usage.css';

/**
 * AETHER — AI Usage.
 *
 * A página veste a linguagem/tema da toolbar (DocsShell) e usa os
 * componentes aet-* de verdade no do/don't: o "do" é vivo, o "don't"
 * é um div fingindo — propositalmente sem foco nem papel.
 * EN padrão, pt-BR pelo locale dos globals da URL.
 */

const COPY = {
  en: {
    copy: 'Copy',
    copied: 'Copied',
    kicker: 'AI Usage — for agents and the humans who prompt them',
    title: 'Built to be consumed by agents.',
    lede: (
      <>
        AETHER was designed so an AI can build on it without guessing: explicit contracts,
        semantic tokens, verifiable rules. Create by hand or with AI and get results that are{' '}
        <strong>beautiful, consistent, standardized and easy</strong> — the same{' '}
        <code>&lt;aet-button&gt;</code> in Glass, Fun, MDL and Minimal, with the identity
        carried by one attribute. This page is already wearing the language from the toolbar.
      </>
    ),
    meta: ['83 aet-* Web Components', 'Machine-readable manifest', 'MCP server + llms.txt', 'WCAG 2.2 AA'],
    rulesTitle: 'The contract in six rules',
    rulesLede:
      'Everything an agent needs to land on the system instead of next to it. The full, binding version lives in AGENTS.md and in the MCP tool get_usage_rules.',
    rules: [
      ['Read AGENTS.md first', <>Invariants, prohibitions and verification commands — before generating a single tag. If a component, attribute or variant is not in <code>src/manifest.json</code>, it does not exist: pick the nearest real one, never invent API.</>],
      ['aet-* components, never divs', <>Never recreate button, input or card with divs. Changing language means changing <code>data-aether-language</code>, not markup — no per-language forks, no imitating another language with local CSS.</>],
      ['Semantic tokens only', <>Layout CSS consumes roles: <code>var(--aet-color-surface)</code>, <code>var(--aet-space-4)</code>. Literal hex where a token exists is a defect; propose the missing token instead of inventing a color.</>],
      ['Never edit generated CSS', <><code>tokens/aether.css</code> is generated from the DTCG JSON. Edit <code>tokens/aether.tokens.json</code> and regenerate — the same goes for <code>llms.txt</code>, <code>llms-full.txt</code> and the manifest.</>],
      ['Respect each language’s refusals', <>Glass refuses decorative glow, Fun refuses to be childish, MDL refuses to copy Material, Minimal refuses decorative color (<code>docs/linguagens/*.md</code>). A refusal is local law, not a suggestion.</>],
      ['Prove, don’t claim', <><code>npm test</code> plus a visual pass in all four languages and both themes before calling anything done. “It should work” is not evidence.</>],
    ],
    sourcesTitle: 'Point your agent at the source',
    sourcesLede:
      'Five entry points, generated from the same source (scripts/build-manifest.mjs) so they cannot drift apart. If they ever disagree, the manifest wins and the generator gets fixed.',
    sources: [
      ['llms.txt', 'Short machine-readable map of the whole system, served at the site root. Start here.', 'https://aether-ten-hazel.vercel.app/llms.txt'],
      ['llms-full.txt', 'Complete docs in one file: install, languages, tokens, every component with copyable examples and do/don’t.', 'https://aether-ten-hazel.vercel.app/llms-full.txt'],
      ['mcp/', 'Live MCP server (stdio) with 5 tools — list_components, get_component, list_languages, get_tokens, get_usage_rules. It answers the real API and refuses invented components.', 'https://github.com/leocalazans/aether/tree/main/mcp'],
      ['skills/aether-ds/', 'Installable Agent Skill: when and how to build with AETHER, step by step.', 'https://github.com/leocalazans/aether/tree/main/skills/aether-ds'],
      ['src/manifest.json', 'Machine-readable manifest of the 83 components: attributes, variants, events, slots, examples.', 'https://raw.githubusercontent.com/leocalazans/aether/main/src/manifest.json'],
      ['AGENTS.md', 'The contract itself: invariants, prohibitions, verification commands, consumer rules.', 'https://github.com/leocalazans/aether/blob/main/AGENTS.md'],
    ],
    open: 'Open ↗',
    codeTitle: 'Copy, paste, ship',
    codeLede: 'Install once, set the axes on <html>, use the tags. Framework-free: plain HTML, React, Vue, Svelte — custom elements work everywhere.',
    codeInstallLabel: 'Install + imports (npm / bundler)',
    codeHtmlLabel: 'Usage (HTML)',
    codeHtmlNote: 'One primary button per screen or section. Button is an action; link is navigation.',
    codeLangLabel: 'Switch language = switch attribute',
    codeLangNote: 'Same markup, same components, same API. Theme and density are orthogonal axes — language is not theme.',
    codeMcpLabel: 'Connect the MCP server (.mcp.json)',
    codeMcpNote: 'From a clone: cd aether/mcp && npm install once. Claude Code: claude mcp add aether -- node /path/to/aether/mcp/server.mjs. Cursor and OpenCode configs are in mcp/README.md.',
    verdictDo: '✓ Do — the real components',
    verdictDont: '✕ Don’t — divs pretending',
    doDontTitle: 'Do / don’t, live',
    doDontLede: 'Both panels below render on this page, in the language from the toolbar. Try tabbing through them: the difference is not taste, it is behavior.',
    doAlertTitle: 'Estimate approved',
    doAlert: 'The customer approved the brake service. Parts reserved.',
    doInputLabel: 'Customer name',
    doInputHint: 'As it appears on the work order.',
    doButton: 'New work order',
    doBadge: 'Active',
    doWhy: [
      'Real <aet-button>, <aet-input>, <aet-alert> and <aet-badge> — focus, keyboard, labels and states come with the contract.',
      'State is color + icon + text (“Active”, “Estimate approved”), never color alone.',
      'Swap the toolbar language: this panel re-skins with zero markup changes.',
    ],
    fakeButton: 'Save',
    fakePlaceholder: 'Customer name',
    dontWhy: [
      'A <div> with cursor: pointer is not focusable, has no role and no pressed state — keyboard and screen-reader users get nothing.',
      'Placeholder pretending to be a label: it vanishes as soon as typing starts.',
      'A literal hex in a style attribute freezes one language’s color into every language and theme.',
    ],
    proveTitle: 'Prove, don’t claim',
    proveLede: 'Before an agent — or a human — calls anything done:',
    prove: [
      ['npm test green', ' — component contracts plus AA contrast over token pairs in every language × theme combination.'],
      ['Visual pass', ' — the screen checked in Glass, Fun, MDL and Minimal, dark and light. One language looking right proves nothing about the other three.'],
      ['Generated files in sync', ' — tokens, manifest and llms files regenerated from source, never hand-edited.'],
      ['No invented API', ' — every tag, attribute and variant checked against the manifest or the MCP, not against the model’s memory.'],
    ],
    footer: [
      ['GitHub — leocalazans/aether', 'https://github.com/leocalazans/aether'],
      ['npm — aether-ds', 'https://www.npmjs.com/package/aether-ds'],
      ['Landing', 'https://aether-ten-hazel.vercel.app/'],
      ['Live Storybook', 'https://aether-ten-hazel.vercel.app/storybook/'],
    ],
  },
  'pt-BR': {
    copy: 'Copiar',
    copied: 'Copiado',
    kicker: 'AI Usage — para agentes e para os humanos que os comandam',
    title: 'Feito para ser consumido por agentes.',
    lede: (
      <>
        O AETHER foi desenhado para uma IA construir sobre ele sem adivinhar: contratos
        explícitos, tokens semânticos, regras verificáveis. Criar à mão ou com IA e sair{' '}
        <strong>bonito, consistente, padronizado e fácil</strong> — o mesmo{' '}
        <code>&lt;aet-button&gt;</code> em Glass, Fun, MDL e Minimal, com a identidade
        carregada por um atributo. Esta página já está vestindo a linguagem da toolbar.
      </>
    ),
    meta: ['83 Web Components aet-*', 'Manifesto legível por máquina', 'Servidor MCP + llms.txt', 'WCAG 2.2 AA'],
    rulesTitle: 'O contrato em seis regras',
    rulesLede:
      'Tudo que um agente precisa para pousar no sistema, e não ao lado dele. A versão completa e vinculante vive no AGENTS.md e na tool get_usage_rules do MCP.',
    rules: [
      ['Leia o AGENTS.md primeiro', <>Invariantes, proibições e comandos de verificação — antes de gerar uma única tag. Se um componente, atributo ou variante não está no <code>src/manifest.json</code>, ele não existe: escolha o real mais próximo, nunca invente API.</>],
      ['Componentes aet-*, nunca divs', <>Nunca recrie botão, input ou card com divs. Mudar de linguagem é mudar <code>data-aether-language</code>, não o markup — sem fork por linguagem, sem imitar outra linguagem com CSS local.</>],
      ['Só tokens semânticos', <>O CSS de layout consome papéis: <code>var(--aet-color-surface)</code>, <code>var(--aet-space-4)</code>. Hex literal onde existe token é defeito; proponha o token que falta em vez de inventar a cor.</>],
      ['Nunca edite CSS gerado', <><code>tokens/aether.css</code> é gerado a partir do JSON DTCG. Edite <code>tokens/aether.tokens.json</code> e regenere — o mesmo vale para <code>llms.txt</code>, <code>llms-full.txt</code> e o manifesto.</>],
      ['Respeite as recusas de cada linguagem', <>Glass recusa glow decorativo, Fun recusa ser infantil, MDL recusa copiar o Material, Minimal recusa cor decorativa (<code>docs/linguagens/*.md</code>). Recusa é lei local, não sugestão.</>],
      ['Prove, não afirme', <><code>npm test</code> e conferência visual nas quatro linguagens e nos dois temas antes de dizer que está pronto. “Deve funcionar” não é evidência.</>],
    ],
    sourcesTitle: 'Aponte seu agente para a fonte',
    sourcesLede:
      'Cinco entradas geradas da mesma fonte (scripts/build-manifest.mjs), para não divergirem. Se um dia divergirem, o manifesto manda e o gerador é corrigido.',
    sources: [
      ['llms.txt', 'Mapa curto legível por máquina de todo o sistema, servido na raiz do site. Comece por aqui.', 'https://aether-ten-hazel.vercel.app/llms.txt'],
      ['llms-full.txt', 'Docs completas em um arquivo: instalação, linguagens, tokens, todos os componentes com exemplos copiáveis e do/don’t.', 'https://aether-ten-hazel.vercel.app/llms-full.txt'],
      ['mcp/', 'Servidor MCP ao vivo (stdio) com 5 tools — list_components, get_component, list_languages, get_tokens, get_usage_rules. Responde a API real e recusa componente inventado.', 'https://github.com/leocalazans/aether/tree/main/mcp'],
      ['skills/aether-ds/', 'Agent Skill instalável: quando e como construir com o AETHER, passo a passo.', 'https://github.com/leocalazans/aether/tree/main/skills/aether-ds'],
      ['src/manifest.json', 'Manifesto legível por máquina dos 83 componentes: atributos, variantes, eventos, slots, exemplos.', 'https://raw.githubusercontent.com/leocalazans/aether/main/src/manifest.json'],
      ['AGENTS.md', 'O contrato em si: invariantes, proibições, comandos de verificação, regras do consumidor.', 'https://github.com/leocalazans/aether/blob/main/AGENTS.md'],
    ],
    open: 'Abrir ↗',
    codeTitle: 'Copie, cole, entregue',
    codeLede: 'Instale uma vez, defina os eixos no <html>, use as tags. Sem framework: HTML puro, React, Vue, Svelte — custom elements funcionam em qualquer lugar.',
    codeInstallLabel: 'Instalação + imports (npm / bundler)',
    codeHtmlLabel: 'Uso (HTML)',
    codeHtmlNote: 'Um botão primário por tela ou seção. Botão é ação; link é navegação.',
    codeLangLabel: 'Trocar de linguagem = trocar o atributo',
    codeLangNote: 'Mesmo markup, mesmos componentes, mesma API. Tema e densidade são eixos ortogonais — linguagem não é tema.',
    codeMcpLabel: 'Conectar o servidor MCP (.mcp.json)',
    codeMcpNote: 'A partir de um clone: cd aether/mcp && npm install uma vez. Claude Code: claude mcp add aether -- node /caminho/para/aether/mcp/server.mjs. Configs de Cursor e OpenCode estão no mcp/README.md.',
    verdictDo: '✓ Faça — os componentes reais',
    verdictDont: '✕ Não faça — divs fingindo',
    doDontTitle: 'Do / don’t, ao vivo',
    doDontLede: 'Os dois painéis abaixo renderizam nesta página, na linguagem da toolbar. Tente tabular por eles: a diferença não é gosto, é comportamento.',
    doAlertTitle: 'Orçamento aprovado',
    doAlert: 'O cliente aprovou o serviço de freios. Peças reservadas.',
    doInputLabel: 'Nome do cliente',
    doInputHint: 'Como aparece na ordem de serviço.',
    doButton: 'Nova ordem de serviço',
    doBadge: 'Ativo',
    doWhy: [
      '<aet-button>, <aet-input>, <aet-alert> e <aet-badge> reais — foco, teclado, labels e estados vêm com o contrato.',
      'Estado é cor + ícone + texto (“Ativo”, “Orçamento aprovado”), nunca só cor.',
      'Troque a linguagem na toolbar: este painel se re-veste sem mudar uma linha de markup.',
    ],
    fakeButton: 'Salvar',
    fakePlaceholder: 'Nome do cliente',
    dontWhy: [
      'Um <div> com cursor: pointer não é focável, não tem papel nem estado pressionado — quem usa teclado ou leitor de tela fica sem nada.',
      'Placeholder fingindo ser label: some assim que a digitação começa.',
      'Um hex literal no atributo style congela a cor de uma linguagem em todas as linguagens e temas.',
    ],
    proveTitle: 'Prove, não afirme',
    proveLede: 'Antes de um agente — ou um humano — dizer que está pronto:',
    prove: [
      ['npm test verde', ' — contratos dos componentes e contraste AA nos pares de tokens em toda combinação linguagem × tema.'],
      ['Conferência visual', ' — a tela vista em Glass, Fun, MDL e Minimal, escuro e claro. Uma linguagem certa não prova nada sobre as outras três.'],
      ['Gerados em sincronia', ' — tokens, manifesto e arquivos llms regenerados da fonte, nunca editados à mão.'],
      ['Nenhuma API inventada', ' — toda tag, atributo e variante conferidos no manifesto ou no MCP, não na memória do modelo.'],
    ],
    footer: [
      ['GitHub — leocalazans/aether', 'https://github.com/leocalazans/aether'],
      ['npm — aether-ds', 'https://www.npmjs.com/package/aether-ds'],
      ['Landing', 'https://aether-ten-hazel.vercel.app/'],
      ['Storybook ao vivo', 'https://aether-ten-hazel.vercel.app/storybook/'],
    ],
  },
};

const CODE_INSTALL = `npm install aether-ds

import 'aether-ds/css';            // tokens (--aet-*)
import 'aether-ds/components.css'; // component styles
import 'aether-ds';                // registers the aet-* elements`;

const CODE_HTML = `<html data-aether-language="glass" data-aether-theme="dark">
  <body>
    <aet-alert variant="success" title="Estimate approved">
      The customer approved the brake service.
    </aet-alert>
    <aet-input label="Customer name" name="customer" required></aet-input>
    <aet-button variant="primary" type="submit">New work order</aet-button>
  </body>
</html>`;

const CODE_LANGUAGE = `<!-- identity changes here, nowhere else -->
<html data-aether-language="glass"  data-aether-mode="liquid">
<html data-aether-language="fun"    data-aether-mode="cartoon">
<html data-aether-language="mdl">
<html data-aether-language="minimal">

<!-- orthogonal axes, combine freely -->
<html data-aether-theme="light" data-aether-density="compact">`;

const CODE_MCP = `{
  "mcpServers": {
    "aether": {
      "command": "node",
      "args": ["/path/to/aether/mcp/server.mjs"]
    }
  }
}`;

export default function AIUsage() {
  const globals = useGlobalsFromUrl();
  const c = COPY[globals.locale] ?? COPY.en;
  const codeProps = { copyLabel: c.copy, copiedLabel: c.copied };

  return (
    <DocsPage globals={globals}>
      <Hero kicker={c.kicker} title={c.title} lede={c.lede} meta={c.meta} />

      <Section title={c.rulesTitle} lede={c.rulesLede}>
        <CardGrid>
          {c.rules.map(([title, body], i) => (
            <Card key={title} title={title}>
              <span className="aet-ai-rule-num" aria-hidden="true">{i + 1}</span>
              <p>{body}</p>
            </Card>
          ))}
        </CardGrid>
      </Section>

      <Section title={c.sourcesTitle} lede={c.sourcesLede}>
        <CardGrid>
          {c.sources.map(([title, body, href]) => (
            <a key={title} className="aet-doc-card aet-ai-link-card" href={href} target="_blank" rel="noreferrer">
              <h3>{title}</h3>
              <p>{body}</p>
              <p><span className="aet-ai-link-arrow">{c.open}</span></p>
            </a>
          ))}
        </CardGrid>
      </Section>

      <Section title={c.codeTitle} lede={c.codeLede}>
        <div className="aet-ai-code-grid">
          <div>
            <Code code={CODE_INSTALL} label={c.codeInstallLabel} {...codeProps} />
          </div>
          <div>
            <Code code={CODE_HTML} label={c.codeHtmlLabel} {...codeProps} />
            <p className="aet-ai-code-note">{c.codeHtmlNote}</p>
          </div>
          <div>
            <Code code={CODE_LANGUAGE} label={c.codeLangLabel} {...codeProps} />
            <p className="aet-ai-code-note">{c.codeLangNote}</p>
          </div>
          <div>
            <Code code={CODE_MCP} label={c.codeMcpLabel} {...codeProps} />
            <p className="aet-ai-code-note">{c.codeMcpNote}</p>
          </div>
        </div>
      </Section>

      <Section title={c.doDontTitle} lede={c.doDontLede}>
        <CardGrid>
          <Card tone="do">
            <p className="aet-ai-verdict aet-ai-verdict--do">{c.verdictDo}</p>
            <div className="aet-ai-stage">
              {/* variant via ref: aet-alert expõe `variant` como getter sem
                  setter e o React 19 tenta setar a propriedade (ver Intro). */}
              <aet-alert ref={(el) => el?.setAttribute('variant', 'success')} title={c.doAlertTitle}>
                {c.doAlert}
              </aet-alert>
              <aet-input label={c.doInputLabel} hint={c.doInputHint}></aet-input>
              <div className="aet-ai-stage-row">
                <aet-button variant="primary">{c.doButton}</aet-button>
                <aet-badge variant="success" dot>{c.doBadge}</aet-badge>
              </div>
            </div>
            <ul className="aet-ai-why">
              {c.doWhy.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </Card>

          <Card tone="dont">
            <p className="aet-ai-verdict aet-ai-verdict--dont">{c.verdictDont}</p>
            <div className="aet-ai-stage">
              <div className="aet-ai-stage-row">
                <div className="aet-ai-fake-button">{c.fakeButton}</div>
              </div>
              <input
                className="aet-ai-fake-input"
                type="text"
                placeholder={c.fakePlaceholder}
                aria-label={c.fakePlaceholder}
              />
              <Code
                code={'<div class="btn" style="background: /* literal hex */">Save</div>'}
                label="HTML"
                {...codeProps}
              />
            </div>
            <ul className="aet-ai-why">
              {c.dontWhy.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </Card>
        </CardGrid>
      </Section>

      <Section title={c.proveTitle} lede={c.proveLede}>
        <ul className="aet-ai-checklist">
          {c.prove.map(([head, rest]) => (
            <li key={head}>
              <span className="aet-ai-check" aria-hidden="true">✓</span>
              <span><strong>{head}</strong>{rest}</span>
            </li>
          ))}
        </ul>
      </Section>

      <footer className="aet-ai-footer">
        {c.footer.map(([label, href]) => (
          <a key={href} href={href} target="_blank" rel="noreferrer">{label} ↗</a>
        ))}
      </footer>
    </DocsPage>
  );
}
