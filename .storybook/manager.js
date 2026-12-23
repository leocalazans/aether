import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';

const logo = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="220" height="40" viewBox="0 0 220 40">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#6ee7b7"/><stop offset="1" stop-color="#22d3ee"/>
  </linearGradient></defs>
  <rect x="2" y="6" width="28" height="28" rx="9" fill="none" stroke="url(#g)" stroke-width="2.5"/>
  <path d="M16 12 L23 28 L19.5 28 L16 19 L12.5 28 L9 28 Z" fill="url(#g)"/>
  <text x="40" y="27" font-family="Inter,system-ui,sans-serif" font-size="19" font-weight="700" letter-spacing="3.5" fill="#f2f7f5">AETHER</text>
</svg>`)}`;

addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: 'AETHER — One core. Four design languages.',
    brandUrl: 'https://aether-ten-hazel.vercel.app/',
    brandImage: logo,
    brandTarget: '_self',
    colorPrimary: '#6ee7b7',
    colorSecondary: '#22d3ee',
    appBg: '#070b0e',
    appContentBg: '#0b1116',
    appPreviewBg: '#0b1116',
    appBorderColor: 'rgba(148,197,183,0.16)',
    appBorderRadius: 10,
    fontBase: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    fontCode: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
    textColor: '#e7f0ec',
    textInverseColor: '#06231a',
    textMutedColor: '#8fa8a0',
    barBg: 'rgba(10,16,20,0.92)',
    barTextColor: '#b9cdc6',
    barSelectedColor: '#6ee7b7',
    barHoverColor: '#a7f3d0',
    inputBg: '#101a20',
    inputBorder: 'rgba(148,197,183,0.22)',
    inputTextColor: '#e7f0ec',
    inputBorderRadius: 8,
    buttonBg: '#101a20',
    buttonBorder: 'rgba(148,197,183,0.22)',
    booleanBg: '#101a20',
    booleanSelectedBg: '#134e3a',
  }),
  sidebar: { showRoots: true },
  toolbar: { title: { hidden: false }, zoom: { hidden: false }, eject: { hidden: true }, copy: { hidden: false }, fullscreen: { hidden: false } },
});
