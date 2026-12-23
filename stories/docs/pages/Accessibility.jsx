import React, { useRef, useState } from 'react';
import { useGlobalsFromUrl, DocsPage, Hero, Section, CardGrid, Card, Code } from './DocsShell.jsx';
import './accessibility.css';

/**
 * AETHER — Accessibility.
 *
 * Demonstrações vivas, não só texto: foco para tabular, contraste com
 * ratios reais, alerts/badges de verdade, tabs e dialog reais.
 *
 * Ratios: derivados dos tokens DTCG com a mesma matemática de
 * tests/tokens.test.mjs (luminância relativa WCAG 2.x sobre os valores
 * resolvidos de tokens/aether.tokens.json). A suíte prova 38 pares
 * (29 diretos + 8 com camada translúcida composta + navegação) em 20
 * combinações linguagem/modo × tema = 760 checagens, todas ≥ 4.5:1;
 * o pior par de todos é danger sobre danger-soft no Fun claro: 4.51:1.
 * A tabela mostra 6 pares representativos na combinação atual da
 * toolbar. Se um token mudar, npm test reprova antes desta página
 * ficar errada em silêncio — e os números aqui devem ser regenerados.
 */

const PAIRS = [
  ['text', 'bg'],
  ['text-muted', 'bg'],
  ['on-accent', 'accent'],
  ['link', 'bg'],
  ['danger', 'danger-soft'],
  ['success', 'success-soft'],
];

/* Ratios por linguagem × tema, na ordem de PAIRS (ver cabeçalho). */
const RATIOS = {
  'glass-dark': [16.37, 7.98, 10.91, 10.78, 5.77, 8.71],
  'glass-light': [15.53, 6.84, 5.48, 5.92, 5.30, 6.52],
  'fun-dark': [16.40, 10.15, 9.17, 9.33, 6.22, 7.68],
  'fun-light': [14.13, 6.83, 7.10, 6.34, 4.51, 4.71],
  'mdl-dark': [14.57, 9.56, 8.11, 10.85, 8.56, 7.99],
  'mdl-light': [15.91, 7.05, 6.76, 6.31, 5.14, 5.52],
  'minimal-dark': [18.97, 7.85, 18.97, 18.97, 6.24, 9.12],
  'minimal-light': [19.80, 7.81, 19.80, 19.80, 5.30, 6.49],
};

const COPY = {
  en: {
    copy: 'Copy',
    copied: 'Copied',
    kicker: 'Accessibility — a Core requirement, not a language feature',
    title: 'No language buys beauty with exclusion.',
    lede: (
      <>
        Accessibility is identical in Glass, Fun, MDL and Minimal, in both themes and both
        densities: <strong>WCAG 2.2 AA as the floor</strong>, proven by automated tests over
        token pairs — not promised in a README. Everything below is live on this page, wearing
        the language from the toolbar. Tab through it.
      </>
    ),
    meta: ['WCAG 2.2 AA floor', '760 contrast checks in npm test', 'Worst pair anywhere: 4.51:1', 'State never by color alone'],
    contrastTitle: 'Contrast, with real numbers',
    contrastLede:
      'Normal text ≥ 4.5:1, large text and icons ≥ 3:1. The test suite resolves every semantic token pair from the DTCG source — including translucent state layers composited over their surface — in every language, Fun mode, Glass mode and theme. Change the toolbar: the table follows.',
    stats: [
      ['4.5:1', 'minimum for normal text (WCAG 2.2 AA), enforced per pair'],
      ['760', 'contrast checks: 38 pairs × 20 language/mode × theme combinations'],
      ['4.51:1', 'the worst pair in the whole system — danger on danger-soft, Fun light'],
      ['20', 'combinations proven: 4 languages + 4 Fun modes + 2 Glass modes, × dark/light'],
    ],
    tableHead: ['Sample', 'Token pair', 'Ratio', 'Verdict'],
    pass: 'AA pass',
    combo: (language, theme) => `Showing ${language} · ${theme} (from the toolbar).`,
    contrastSource:
      'Source: tests/tokens.test.mjs over tokens/aether.tokens.json — 29 direct pairs, 8 layered pairs (hover/pressed/selected state layers, current nav item, selected tab) and the nav composition. Ratios here are derived from those same resolved token values; npm test fails if any pair drops below 4.5:1.',
    focusTitle: 'Visible focus — try it',
    focusLede:
      'Press Tab and walk through the controls below. Every interactive element shows a focus ring from the --aet-color-focus token in every language; under forced colors the ring becomes the system Highlight color. Focus is never removed, only designed.',
    focusPrimary: 'Save order',
    focusSecondary: 'Cancel',
    focusInput: 'Customer name',
    focusSwitch: 'Notify via WhatsApp',
    focusCheckbox: 'I accept the terms',
    focusNote: 'Shift+Tab walks back. Nothing here traps you — trapping is the dialog’s job, below.',
    stateTitle: 'State is never color alone',
    stateLede:
      'Color + icon + text, always. Remove the color mentally: the icon and the words still carry the meaning. Badges write the status as text; alerts never rely on hue to say what happened.',
    alerts: [
      ['info', 'Scheduled maintenance', 'The shop system updates tonight at 11 PM.'],
      ['success', 'Estimate approved', 'The customer approved the brake service.'],
      ['warning', 'Low stock', 'Front brake pads below the minimum: 3 sets remaining.'],
      ['danger', 'Payment failed', 'The card was declined. The work order was not charged.'],
    ],
    badges: [
      ['success', 'Active'],
      ['warning', 'Waiting for parts'],
      ['danger', 'Overdue'],
      ['info', 'Scheduled'],
      ['neutral', 'Draft'],
    ],
    keyboardTitle: 'Full keyboard, real components',
    keyboardLede:
      'Tabs follow the APG pattern with roving tabindex and automatic activation; the dialog traps focus, closes on Esc and returns focus to the button that opened it. Both are the production components, not mockups.',
    tabsLabel: 'Work order detail',
    tabs: [
      ['Summary', 'Brake pad replacement and brake inspection. Delivery expected today, 5 PM.'],
      ['Parts & services', 'Front brake pads (set), DOT 4 brake fluid, 1.5h of labor.'],
      ['History', 'Job opened at 8:12 AM, estimate approved at 9:03 AM, work started at 10:20 AM.'],
    ],
    tabKeys: [['Tab', 'reach the tab list'], ['← →', 'move between tabs'], ['Home / End', 'first / last tab']],
    openDialog: 'Open the dialog',
    dialogLabel: 'Complete work order',
    dialogTitle: 'Complete work order #1042?',
    dialogBody: 'The customer will be notified via WhatsApp and the job leaves the execution queue. Press Esc, or Tab around: focus stays inside until you close, then returns to the button.',
    dialogBack: 'Back',
    dialogConfirm: 'Complete job',
    labelsTitle: 'Real labels, real errors',
    labelsLede:
      'Placeholder is not a label. Every field carries a visible label; hint explains the format before the mistake, error says what to fix after it — in text, attached to the field, not in a toast that disappears.',
    emailLabel: 'Email',
    emailHint: 'We send the estimate here.',
    emailErrorLabel: 'Plate',
    emailError: 'Use the Mercosul format: ABC1D23.',
    motionTitle: 'Motion, transparency, forced colors',
    motionLede:
      'Preferences are respected at the token level, so every component inherits them — no per-component opt-in.',
    motionCards: [
      ['prefers-reduced-motion', 'Durations are zeroed (0ms), not merely shortened, and transitions/animations are switched off in the shared base styles. If your system already asks for reduced motion, the dot below is standing still — that is the feature working.'],
      ['prefers-reduced-transparency', 'Glass surfaces become solid: blur, saturation and highlight go to zero and opacities return to 1. The material steps aside; the content stays.'],
      ['forced-colors', 'Windows High Contrast gets system colors: borders in CanvasText, focus in Highlight, glass flattened to solid. State still reads through icon and text, because it never depended on color.'],
    ],
    simulate: 'Simulate reduced motion',
    simulating: 'Reduced motion simulated — dot stopped',
    verifyTitle: 'How to verify',
    verifyLede: 'Three layers, from automated to human:',
    verify: [
      ['Addon a11y (axe)', 'Runs axe on every story — open the Accessibility panel in this Storybook and read violations per component, language and theme.'],
      ['npm test', 'Proves the 760 contrast checks and the component contracts. A token change that breaks AA fails the suite, and the deploy build runs the tests first.'],
      ['Keyboard pass', 'Tab through the screen you built: visible focus everywhere, logical order, Esc where a dialog or menu is open, focus returning to the trigger.'],
    ],
    verifyCodeLabel: 'Run the proof',
  },
  'pt-BR': {
    copy: 'Copiar',
    copied: 'Copiado',
    kicker: 'Acessibilidade — requisito do Core, não recurso de linguagem',
    title: 'Nenhuma linguagem compra beleza pagando com exclusão.',
    lede: (
      <>
        A acessibilidade é idêntica em Glass, Fun, MDL e Minimal, nos dois temas e nas duas
        densidades: <strong>WCAG 2.2 AA como piso</strong>, provado por testes automatizados
        nos pares de tokens — não prometido num README. Tudo abaixo está vivo nesta página,
        vestindo a linguagem da toolbar. Tabule por ela.
      </>
    ),
    meta: ['Piso WCAG 2.2 AA', '760 checagens de contraste no npm test', 'Pior par do sistema: 4,51:1', 'Estado nunca só por cor'],
    contrastTitle: 'Contraste, com números reais',
    contrastLede:
      'Texto normal ≥ 4,5:1, texto grande e ícones ≥ 3:1. A suíte resolve cada par de tokens semânticos a partir da fonte DTCG — incluindo camadas translúcidas compostas sobre a superfície — em toda linguagem, modo do Fun, modo do Glass e tema. Mude a toolbar: a tabela acompanha.',
    stats: [
      ['4,5:1', 'mínimo para texto normal (WCAG 2.2 AA), imposto par a par'],
      ['760', 'checagens de contraste: 38 pares × 20 combinações linguagem/modo × tema'],
      ['4,51:1', 'o pior par de todo o sistema — danger sobre danger-soft, Fun claro'],
      ['20', 'combinações provadas: 4 linguagens + 4 modos do Fun + 2 modos do Glass, × escuro/claro'],
    ],
    tableHead: ['Amostra', 'Par de tokens', 'Ratio', 'Veredito'],
    pass: 'Passa AA',
    combo: (language, theme) => `Mostrando ${language} · ${theme === 'dark' ? 'escuro' : 'claro'} (da toolbar).`,
    contrastSource:
      'Fonte: tests/tokens.test.mjs sobre tokens/aether.tokens.json — 29 pares diretos, 8 pares com camada (state layers de hover/pressed/selected, item atual da navegação, aba selecionada) e a composição do menu. Os ratios aqui derivam dos mesmos valores resolvidos; o npm test reprova se qualquer par cair abaixo de 4,5:1.',
    focusTitle: 'Foco visível — teste',
    focusLede:
      'Aperte Tab e caminhe pelos controles abaixo. Todo elemento interativo mostra o anel de foco do token --aet-color-focus em qualquer linguagem; em forced colors o anel vira a cor Highlight do sistema. Foco nunca é removido, só desenhado.',
    focusPrimary: 'Salvar OS',
    focusSecondary: 'Cancelar',
    focusInput: 'Nome do cliente',
    focusSwitch: 'Avisar por WhatsApp',
    focusCheckbox: 'Aceito os termos',
    focusNote: 'Shift+Tab volta. Nada aqui prende você — prender é trabalho do diálogo, abaixo.',
    stateTitle: 'Estado nunca só por cor',
    stateLede:
      'Cor + ícone + texto, sempre. Tire a cor mentalmente: o ícone e as palavras continuam carregando o significado. Badges escrevem o status em texto; alerts nunca dependem do matiz para dizer o que aconteceu.',
    alerts: [
      ['info', 'Manutenção programada', 'O sistema da oficina atualiza hoje às 23h.'],
      ['success', 'Orçamento aprovado', 'O cliente aprovou o serviço de freios.'],
      ['warning', 'Estoque baixo', 'Pastilha de freio dianteira abaixo do mínimo: restam 3 jogos.'],
      ['danger', 'Pagamento recusado', 'O cartão foi recusado. A ordem de serviço não foi cobrada.'],
    ],
    badges: [
      ['success', 'Ativo'],
      ['warning', 'Aguardando peça'],
      ['danger', 'Vencido'],
      ['info', 'Agendado'],
      ['neutral', 'Rascunho'],
    ],
    keyboardTitle: 'Teclado completo, componentes reais',
    keyboardLede:
      'As tabs seguem o padrão APG com roving tabindex e ativação automática; o diálogo prende o foco, fecha com Esc e devolve o foco ao botão que o abriu. Os dois são os componentes de produção, não mockups.',
    tabsLabel: 'Detalhe da ordem de serviço',
    tabs: [
      ['Resumo', 'Troca de pastilhas e revisão de freios. Entrega prevista para hoje, 17h.'],
      ['Peças e serviços', 'Pastilha dianteira (jogo), fluido de freio DOT 4, mão de obra 1,5h.'],
      ['Histórico', 'OS aberta às 8h12, orçamento aprovado às 9h03, execução iniciada às 10h20.'],
    ],
    tabKeys: [['Tab', 'chega à lista de abas'], ['← →', 'move entre as abas'], ['Home / End', 'primeira / última aba']],
    openDialog: 'Abrir o diálogo',
    dialogLabel: 'Concluir ordem de serviço',
    dialogTitle: 'Concluir a OS #1042?',
    dialogBody: 'O cliente será avisado por WhatsApp e a OS sai da fila de execução. Aperte Esc, ou tabule: o foco fica dentro até fechar, e depois volta ao botão.',
    dialogBack: 'Voltar',
    dialogConfirm: 'Concluir OS',
    labelsTitle: 'Labels reais, erros reais',
    labelsLede:
      'Placeholder não é label. Todo campo carrega label visível; o hint explica o formato antes do erro, o error diz o que corrigir depois — em texto, preso ao campo, não num toast que some.',
    emailLabel: 'E-mail',
    emailHint: 'Enviamos o orçamento para cá.',
    emailErrorLabel: 'Placa',
    emailError: 'Use o formato Mercosul: ABC1D23.',
    motionTitle: 'Movimento, transparência, cores forçadas',
    motionLede:
      'As preferências são respeitadas no nível dos tokens, então todo componente as herda — sem opt-in por componente.',
    motionCards: [
      ['prefers-reduced-motion', 'As durações são zeradas (0ms), não apenas encurtadas, e transições/animações são desligadas nos estilos base compartilhados. Se o seu sistema já pede movimento reduzido, o ponto abaixo está parado — é o recurso funcionando.'],
      ['prefers-reduced-transparency', 'As superfícies Glass viram sólidas: blur, saturação e highlight vão a zero e as opacidades voltam a 1. O material sai da frente; o conteúdo fica.'],
      ['forced-colors', 'O Alto Contraste do Windows recebe cores do sistema: bordas em CanvasText, foco em Highlight, vidro achatado para sólido. O estado continua legível por ícone e texto, porque nunca dependeu da cor.'],
    ],
    simulate: 'Simular movimento reduzido',
    simulating: 'Movimento reduzido simulado — ponto parado',
    verifyTitle: 'Como verificar',
    verifyLede: 'Três camadas, do automatizado ao humano:',
    verify: [
      ['Addon a11y (axe)', 'Roda o axe em cada story — abra o painel Accessibility neste Storybook e leia as violações por componente, linguagem e tema.'],
      ['npm test', 'Prova as 760 checagens de contraste e os contratos dos componentes. Mudança de token que quebra o AA reprova a suíte, e o build de deploy roda os testes antes.'],
      ['Passada de teclado', 'Tabule pela tela que você construiu: foco visível em tudo, ordem lógica, Esc onde houver diálogo ou menu aberto, foco voltando ao gatilho.'],
    ],
    verifyCodeLabel: 'Rode a prova',
  },
};

const LANGUAGE_NAMES = { glass: 'Glass', fun: 'Fun', mdl: 'MDL', minimal: 'Minimal' };

export default function Accessibility() {
  const globals = useGlobalsFromUrl();
  const c = COPY[globals.locale] ?? COPY.en;
  const pt = globals.locale === 'pt-BR';
  const ratios = RATIOS[`${globals.language}-${globals.theme}`] ?? RATIOS['glass-dark'];
  const fmt = (n) => (pt ? n.toFixed(2).replace('.', ',') : n.toFixed(2));
  const dialogRef = useRef(null);
  const [still, setStill] = useState(false);

  return (
    <DocsPage globals={globals}>
      <Hero kicker={c.kicker} title={c.title} lede={c.lede} meta={c.meta} />

      <Section title={c.contrastTitle} lede={c.contrastLede}>
        <div className="aet-a11y-stats">
          {c.stats.map(([value, label]) => (
            <div key={label} className="aet-a11y-stat">
              <p className="aet-a11y-stat-value">{value}</p>
              <p className="aet-a11y-stat-label">{label}</p>
            </div>
          ))}
        </div>

        <div className="aet-a11y-table-wrap">
          <table className="aet-a11y-table">
            <caption className="aet-a11y-source" style={{ textAlign: 'left', captionSide: 'top', marginTop: 0, marginBottom: 'var(--aet-space-3)' }}>
              {c.combo(LANGUAGE_NAMES[globals.language], globals.theme)}
            </caption>
            <thead>
              <tr>{c.tableHead.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
            </thead>
            <tbody>
              {PAIRS.map(([fg, bg], i) => (
                <tr key={`${fg}-${bg}`}>
                  <td>
                    <span
                      className="aet-a11y-swatch"
                      aria-hidden="true"
                      style={{ color: `var(--aet-color-${fg})`, background: `var(--aet-color-${bg})` }}
                    >
                      Aa
                    </span>
                  </td>
                  <td className="aet-a11y-pair">--aet-color-{fg} / --aet-color-{bg}</td>
                  <td className="aet-a11y-ratio">{fmt(ratios[i])}:1</td>
                  <td><aet-badge variant="success" dot>{c.pass}</aet-badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="aet-a11y-source">{c.contrastSource}</p>
      </Section>

      <Section title={c.focusTitle} lede={c.focusLede}>
        <div className="aet-a11y-stage">
          <div className="aet-a11y-row">
            <aet-button variant="primary">{c.focusPrimary}</aet-button>
            <aet-button variant="secondary">{c.focusSecondary}</aet-button>
            <aet-switch label={c.focusSwitch} checked></aet-switch>
            <aet-checkbox label={c.focusCheckbox}></aet-checkbox>
          </div>
          <div className="aet-a11y-form-grid">
            <aet-input label={c.focusInput}></aet-input>
          </div>
          <p className="aet-a11y-source" style={{ marginTop: 0 }}>{c.focusNote}</p>
        </div>
      </Section>

      <Section title={c.stateTitle} lede={c.stateLede}>
        <div className="aet-a11y-stage">
          {c.alerts.map(([variant, title, body]) => (
            /* variant via ref: getter sem setter no aet-alert (ver Intro). */
            <aet-alert key={variant} ref={(el) => el?.setAttribute('variant', variant)} title={title}>
              {body}
            </aet-alert>
          ))}
          <div className="aet-a11y-row">
            {c.badges.map(([variant, label]) => (
              <aet-badge key={label} variant={variant} dot>{label}</aet-badge>
            ))}
          </div>
        </div>
      </Section>

      <Section title={c.keyboardTitle} lede={c.keyboardLede}>
        <div className="aet-a11y-stage">
          <aet-tabs label={c.tabsLabel}>
            {c.tabs.map(([label, body]) => (
              <aet-tab key={label} label={label}>
                <p>{body}</p>
              </aet-tab>
            ))}
          </aet-tabs>
          <div className="aet-a11y-keys">
            {c.tabKeys.map(([key, desc]) => (
              <span key={key}><aet-kbd>{key}</aet-kbd> {desc}</span>
            ))}
          </div>
          <div className="aet-a11y-row">
            <span onClick={() => dialogRef.current?.show()}>
              <aet-button variant="primary">{c.openDialog}</aet-button>
            </span>
            <span className="aet-a11y-keys">
              <span><aet-kbd>Esc</aet-kbd> {pt ? 'fecha e devolve o foco' : 'closes and returns focus'}</span>
            </span>
          </div>
          <aet-dialog ref={dialogRef} label={c.dialogLabel}>
            <h2 slot="header">{c.dialogTitle}</h2>
            <p>{c.dialogBody}</p>
            <div slot="footer">
              <span onClick={() => dialogRef.current?.close()}>
                <aet-button variant="ghost">{c.dialogBack}</aet-button>
              </span>
              <span onClick={() => dialogRef.current?.close()}>
                <aet-button variant="primary">{c.dialogConfirm}</aet-button>
              </span>
            </div>
          </aet-dialog>
        </div>
      </Section>

      <Section title={c.labelsTitle} lede={c.labelsLede}>
        <div className="aet-a11y-stage">
          <div className="aet-a11y-form-grid">
            <aet-input label={c.emailLabel} type="email" hint={c.emailHint}></aet-input>
            <aet-input label={c.emailErrorLabel} error={c.emailError}></aet-input>
          </div>
        </div>
      </Section>

      <Section title={c.motionTitle} lede={c.motionLede}>
        <div className="aet-a11y-stage">
          <div className={`aet-a11y-motion-track${still ? ' aet-a11y-motion-track--still' : ''}`} aria-hidden="true">
            <span className="aet-a11y-motion-dot" />
          </div>
          <div className="aet-a11y-row">
            <span onClick={() => setStill((v) => !v)}>
              <aet-switch label={still ? c.simulating : c.simulate}></aet-switch>
            </span>
          </div>
        </div>
        <CardGrid>
          {c.motionCards.map(([title, body]) => (
            <Card key={title} title={title}><p>{body}</p></Card>
          ))}
        </CardGrid>
      </Section>

      <Section title={c.verifyTitle} lede={c.verifyLede}>
        <CardGrid>
          {c.verify.map(([title, body]) => (
            <Card key={title} title={title}><p>{body}</p></Card>
          ))}
        </CardGrid>
        <Code code={'npm test   # contracts + 760 AA contrast checks'} label={c.verifyCodeLabel} copyLabel={c.copy} copiedLabel={c.copied} />
      </Section>
    </DocsPage>
  );
}
