/**
 * AETHER — contextual mode toolbar tool.
 * Fun modes (Cartoon/Editorial/Geometric/Pop) only exist while
 * language=fun; Glass modes (Liquid/Aero) only while language=glass.
 * In other languages the selector is not rendered at all.
 */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { addons, types, useGlobals } from 'storybook/manager-api';

const GLASS_MODES = [
  { value: 'liquid', title: 'Liquid', hint: 'Contained Liquid Glass (default)' },
  { value: 'aero', title: 'Aero', hint: 'Maximum glassmorphism, Aero spirit' },
];
const MODES = [
  { value: 'cartoon', title: 'Cartoon', hint: 'Bold blocks, hard shadows' },
  { value: 'editorial', title: 'Editorial', hint: 'Serif, rules, restraint' },
  { value: 'geometric', title: 'Geometric', hint: 'Grid, angles, zero radius' },
  { value: 'pop', title: 'Pop', hint: 'Saturated color, offset shadows' },
];

function FunModeTool() {
  const [globals, updateGlobals] = useGlobals();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const openedAtRef = useRef(0);
  const pointerToggleAtRef = useRef(0);
  const place = () => {
    const rect = buttonRef.current?.getBoundingClientRect?.();
    if (!rect) return;
    const width = 220;
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    setPos({ top: rect.bottom + 6, left });
  };
  // Menu não pode ficar preso aberto (parecia "travado"): fecha com
  // Escape e com clique fora do seletor. Mas NÃO fecha em scroll: em
  // página Docs o clique no botão faz o manager rolar a toolbar para
  // focar o botão, o scroll em captura disparava no mesmo gesto e o
  // menu fechava antes de ser visto ("não abre" no Docs, abria em
  // story). Scroll/resize só reposiciona; e há uma carência curta após
  // abrir para nenhum evento do próprio gesto fechar o menu.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onPointer = (e) => {
      if (Date.now() - openedAtRef.current < 350) return;
      const inside = (rootRef.current && rootRef.current.contains(e.target))
        || (menuRef.current && menuRef.current.contains(e.target));
      if (!inside) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open]);
  const isGlass = globals.language === 'glass';
  if (!isGlass && globals.language !== 'fun') return null;
  const modes = isGlass ? GLASS_MODES : MODES;
  const globalKey = isGlass ? 'glassMode' : 'mode';
  const current = modes.find((m) => m.value === globals[globalKey]) || modes[0];
  const btn = {
    display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, padding: '0 10px',
    borderRadius: 6, border: '1px solid rgba(148,197,183,0.25)', background: open ? 'rgba(110,231,183,0.14)' : 'transparent',
    color: '#a7f3d0', font: '600 12px Inter,system-ui,sans-serif', cursor: 'pointer',
  };
  // O menu NÃO pode viver dentro da toolbar: o container da toolbar do
  // manager clipa (overflow/altura fixa), então um dropdown absolute
  // abria no DOM (aria-expanded, focável) mas invisível na tela — o
  // "botão morto". Como os menus nativos, ele vai em portal para
  // document.body, position:fixed ancorado no retângulo do botão.
  const toggle = () => {
    if (open) { setOpen(false); return; }
    place();
    openedAtRef.current = Date.now();
    setOpen(true);
  };
  // Abrir no pointerdown (não esperar o click): o gesto inteiro fica
  // sob nosso controle e nenhum listener de clique-fora/scroll do
  // manager fecha o menu entre o pointerdown e o click. O click que
  // vem logo depois é suprimido; teclado (click sem pointerdown,
  // detail 0) continua togglando pelo onClick.
  const onButtonPointerDown = (e) => {
    e.preventDefault?.();
    pointerToggleAtRef.current = Date.now();
    toggle();
  };
  const onButtonClick = (e) => {
    if (Date.now() - pointerToggleAtRef.current < 500) return;
    toggle();
  };
  const menu = open && React.createElement('div', {
      ref: menuRef,
      role: 'menu',
      'data-aether-mode-menu': 'true',
      style: {
        position: 'fixed', top: pos?.top ?? 44, left: pos?.left ?? 8, zIndex: 2147483000, width: 220, padding: 6,
        background: '#0d151b', border: '1px solid rgba(148,197,183,0.25)', borderRadius: 10,
        boxShadow: '0 18px 44px rgba(0,0,0,0.55)',
      },
    }, modes.map((m) => React.createElement('button', {
      key: m.value, type: 'button', role: 'menuitemradio', 'aria-checked': m.value === current.value,
      onClick: () => { updateGlobals({ [globalKey]: m.value }); setOpen(false); },
      style: {
        display: 'block', width: '100%', textAlign: 'left', padding: '8px 10px', border: 0, borderRadius: 7,
        background: m.value === current.value ? 'rgba(110,231,183,0.14)' : 'transparent',
        color: '#e7f0ec', font: '600 13px Inter,system-ui,sans-serif', cursor: 'pointer',
      },
    }, m.title, React.createElement('span', {
      style: { display: 'block', fontWeight: 400, fontSize: 11, color: '#8fa8a0', marginTop: 2 },
    }, m.hint))));
  const menuNode = menu && typeof document !== 'undefined' && document.body
    ? createPortal(menu, document.body)
    : menu;
  return React.createElement('div', { ref: rootRef, style: { position: 'relative', display: 'inline-flex', alignItems: 'center' } },
    React.createElement('button', {
      ref: buttonRef,
      type: 'button', style: btn, title: isGlass ? 'Glass mode' : 'Fun mode', 'aria-haspopup': 'menu', 'aria-expanded': open,
      onPointerDown: onButtonPointerDown,
      onClick: onButtonClick,
    }, '★ ', current.title, ' ▾'),
    menuNode);
}

addons.register('aether/fun-mode', () => {
  addons.add('aether/fun-mode/tool', {
    type: types.TOOL,
    title: 'Language mode',
    match: ({ viewMode }) => viewMode === 'story' || viewMode === 'docs',
    render: FunModeTool,
  });
});
