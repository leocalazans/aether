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
import './components/aet-accordion.js'; // registra aet-accordion + aet-accordion-item
import './components/aet-avatar-group.js';
import './components/aet-banner.js';
import './components/aet-bottom-navigation.js';
import './components/aet-calendar.js';
import './components/aet-carousel.js';
import './components/aet-chip.js';
import './components/aet-combobox.js';
import './components/aet-command-palette.js';
import './components/aet-date-picker.js';
import './components/aet-drawer.js';
import './components/aet-dropdown-menu.js';
import './components/aet-file-upload.js';
import './components/aet-icon-button.js';
import './components/aet-list.js'; // registra aet-list + aet-list-item
import './components/aet-menu.js';
import './components/aet-number-input.js';
import './components/aet-popover.js';
import './components/aet-rating.js';
import './components/aet-segmented-control.js';
import './components/aet-slider.js';
import './components/aet-spinner.js';
import './components/aet-stepper.js'; // registra aet-stepper + aet-step
import './components/aet-tag.js';
import './components/aet-time-picker.js';
import './components/aet-toggle-group.js';
import './components/aet-tree.js'; // registra aet-tree + aet-tree-item
import './components/aet-kbd.js';
import './components/aet-stat.js';
import './components/aet-timeline.js'; // registra aet-timeline + aet-timeline-item
import './components/aet-chart.js';
import './components/aet-code-block.js';
import './components/aet-color-picker.js';
import './components/aet-context-menu.js';
import './components/aet-data-grid.js';
import './components/aet-form-field.js';
import './components/aet-image.js';
import './components/aet-kanban.js'; // registra aet-kanban + aet-kanban-column + aet-kanban-card
import './components/aet-link.js';
import './components/aet-qr-code.js';
import './components/aet-rich-text.js';
import './components/aet-scroll-area.js';
import './components/aet-signature-pad.js';
import './components/aet-split-pane.js';
import './components/aet-text.js'; // registra aet-text + aet-heading

import './components/aet-otp-input.js';
import './components/aet-password-field.js';
import './components/aet-transfer-list.js';
import './components/aet-cascader.js';
import './components/aet-mentions.js';
import './components/aet-tour.js';
import './components/aet-map.js';
import './components/aet-video-player.js';
import './components/aet-audio-player.js';
import './components/aet-pdf-viewer.js';
import './components/aet-gantt.js';
import './components/aet-org-chart.js';
import './components/aet-image-cropper.js';
import './components/aet-diff-viewer.js';
import './components/aet-markdown-editor.js';

export { toast, getToastRegion } from './toast.js';

/** Nomes registrados por este módulo (83 componentes + itens filhos). */
export const AET_COMPONENTS = [
  'aet-button', 'aet-input', 'aet-textarea', 'aet-select', 'aet-checkbox',
  'aet-switch', 'aet-radio', 'aet-card', 'aet-badge', 'aet-alert',
  'aet-dialog', 'aet-tabs', 'aet-tab', 'aet-table', 'aet-nav',
  'aet-breadcrumb', 'aet-pagination', 'aet-progress', 'aet-skeleton',
  'aet-avatar', 'aet-tooltip', 'aet-toast', 'aet-divider', 'aet-empty-state',
  'aet-accordion', 'aet-avatar-group', 'aet-banner', 'aet-bottom-navigation',
  'aet-calendar', 'aet-carousel', 'aet-chip', 'aet-combobox',
  'aet-command-palette', 'aet-date-picker', 'aet-drawer', 'aet-dropdown-menu',
  'aet-file-upload', 'aet-icon-button', 'aet-list', 'aet-menu',
  'aet-number-input', 'aet-popover', 'aet-rating', 'aet-segmented-control',
  'aet-slider', 'aet-spinner', 'aet-stepper', 'aet-tag',
  'aet-time-picker', 'aet-toggle-group', 'aet-tree', 'aet-kbd',
  'aet-stat', 'aet-timeline', 'aet-accordion-item', 'aet-list-item',
  'aet-step', 'aet-timeline-item', 'aet-tree-item',
  'aet-chart', 'aet-code-block', 'aet-color-picker', 'aet-context-menu', 'aet-data-grid', 'aet-form-field', 'aet-image', 'aet-kanban', 'aet-link', 'aet-qr-code', 'aet-rich-text', 'aet-scroll-area', 'aet-signature-pad', 'aet-split-pane', 'aet-text', 'aet-heading', 'aet-kanban-column', 'aet-kanban-card',
  'aet-otp-input', 'aet-password-field', 'aet-transfer-list', 'aet-cascader', 'aet-mentions', 'aet-tour', 'aet-map', 'aet-video-player', 'aet-audio-player', 'aet-pdf-viewer', 'aet-gantt', 'aet-org-chart', 'aet-image-cropper', 'aet-diff-viewer', 'aet-markdown-editor',
];
