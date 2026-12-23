/**
 * toast(message, variant?, options?) — atalho para notificações.
 *
 * Cria (uma vez) um <aet-toast> singleton no fim do <body> e mostra a
 * mensagem nele. variant: 'info' | 'success' | 'warning' | 'danger'.
 * options.duration: ms até sumir (padrão 5000; 0 = fica até fechar).
 * Retorna o item do toast (com .dismiss()).
 *
 *   import { toast } from '@aether/design-system/toast';
 *   toast('Ordem salva', 'success');
 *   toast('Ordem salva', { variant: 'success', duration: 3000 });
 */
import './components/aet-toast.js';

let singleton = null;

export function getToastRegion() {
  if (singleton?.isConnected) return singleton;
  singleton = document.querySelector('aet-toast');
  if (!singleton) {
    singleton = document.createElement('aet-toast');
    document.body.append(singleton);
  }
  return singleton;
}

export function toast(message, variant = 'info', options = {}) {
  if (variant && typeof variant === 'object') {
    options = variant;
    variant = options.variant ?? 'info';
  }
  return getToastRegion().show(message, variant, options);
}

export default toast;
