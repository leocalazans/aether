/**
 * AETHER — Web Components `aet-*` (sem framework).
 *
 * Uso:
 *   <link rel="stylesheet" href="tokens/aether.css">   (tokens --aet-*)
 *   <link rel="stylesheet" href="src/components.css"> (hosts + light DOM)
 *   <script type="module" src="src/index.js"></script>
 *
 * Importar registra todos os elementos; importar de novo é idempotente
 * (define() ignora nomes já registrados). Linguagem (glass/fun/mdl/minimal),
 * tema e densidade são escolhidos nos tokens — nenhum componente conhece
 * cor/raio/sombra literais.
 */
import './components/aet-button.js';
import './components/aet-input.js';
import './components/aet-textarea.js';
import './components/aet-select.js';
import './components/aet-checkbox.js';
import './components/aet-switch.js';
import './components/aet-radio.js';
import './components/aet-card.js';
import './components/aet-badge.js';
import './components/aet-alert.js';
import './components/aet-dialog.js';
import './components/aet-tabs.js'; // registra aet-tabs + aet-tab
import './components/aet-table.js';
import './components/aet-nav.js';
import './components/aet-breadcrumb.js';
import './components/aet-pagination.js';
import './components/aet-progress.js';
import './components/aet-skeleton.js';
import './components/aet-avatar.js';
import './components/aet-tooltip.js';
import './components/aet-toast.js';
import './components/aet-divider.js';
import './components/aet-empty-state.js';

export { toast, getToastRegion } from './toast.js';

/** Nomes registrados por este módulo (23 componentes + aet-tab). */
export const AET_COMPONENTS = [
  'aet-button', 'aet-input', 'aet-textarea', 'aet-select', 'aet-checkbox',
  'aet-switch', 'aet-radio', 'aet-card', 'aet-badge', 'aet-alert',
  'aet-dialog', 'aet-tabs', 'aet-tab', 'aet-table', 'aet-nav',
  'aet-breadcrumb', 'aet-pagination', 'aet-progress', 'aet-skeleton',
  'aet-avatar', 'aet-tooltip', 'aet-toast', 'aet-divider', 'aet-empty-state',
];
