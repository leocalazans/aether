/**
 * Helpers de layout das stories AETHER.
 * Só tokens semânticos (--aet-*), nenhum hex literal — igual aos componentes.
 */

export const stack = (inner, gap = 'var(--aet-space-4, 1rem)') =>
  `<div style="display:flex;flex-direction:column;gap:${gap};max-width:56rem">${inner}</div>`;

export const row = (inner, gap = 'var(--aet-space-3, 0.75rem)') =>
  `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:${gap}">${inner}</div>`;

export const section = (title, inner) => `
  <section>
    <h3 style="margin:0 0 var(--aet-space-3,0.75rem);font-size:var(--aet-size-sm,0.875rem);
               letter-spacing:var(--aet-tracking-wide,0.16em);text-transform:uppercase;
               color:var(--aet-color-text-muted,var(--aether-color-text-muted))">${title}</h3>
    ${inner}
  </section>`;

export const note = (text) =>
  `<p style="margin:0;color:var(--aet-color-text-muted,var(--aether-color-text-muted));
             font-size:var(--aet-size-sm,0.875rem);max-width:42rem">${text}</p>`;

/**
 * Cria um nó DOM a partir de HTML e roda `setup(root)` para ligar eventos
 * (dialog, toast, pagination…) antes de devolver para o Storybook.
 */
export function el(html, setup) {
  const root = document.createElement('div');
  root.innerHTML = html;
  if (setup) setup(root);
  return root;
}
