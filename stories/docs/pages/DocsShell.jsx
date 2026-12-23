import React, { useEffect, useState } from 'react';
import './docs.css';

/**
 * Casca compartilhada das páginas de docs (AI Usage, Accessibility,
 * Languages, Tokens). Mesmo padrão da Introduction: hooks do preview-api
 * não rodam em MDX, então lemos o parâmetro `globals` da URL que a
 * toolbar mantém. A página carrega data-aether-language/mode/theme e
 * re-veste com a toolbar — a página é a demo.
 */
const LANGUAGES = ['glass', 'fun', 'mdl', 'minimal'];
const MODES = ['cartoon', 'editorial', 'geometric', 'pop'];
const GLASS_MODES = ['liquid', 'aero'];

export function readGlobals() {
  const out = { language: 'glass', mode: 'cartoon', glassMode: 'liquid', theme: 'dark', locale: 'en' };
  if (typeof window === 'undefined') return out;
  const raw = new URLSearchParams(window.location.search).get('globals') || '';
  for (const part of raw.split(';')) {
    const [key, value] = part.split(':');
    if (!value) continue;
    const v = decodeURIComponent(value);
    if (key === 'language' && LANGUAGES.includes(v)) out.language = v;
    if (key === 'mode' && MODES.includes(v)) out.mode = v;
    if (key === 'glassMode' && GLASS_MODES.includes(v)) out.glassMode = v;
    if (key === 'theme' && (v === 'dark' || v === 'light')) out.theme = v;
    if (key === 'locale') out.locale = v === 'pt-BR' ? 'pt-BR' : 'en';
  }
  return out;
}

export function useGlobalsFromUrl() {
  const [g, setG] = useState(readGlobals);
  useEffect(() => {
    const update = () => setG((prev) => {
      const next = readGlobals();
      return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
    });
    window.addEventListener('popstate', update);
    const id = setInterval(update, 500);
    return () => { window.removeEventListener('popstate', update); clearInterval(id); };
  }, []);
  return g;
}

/** Wrapper da página: veste a linguagem/tema da toolbar. */
export function DocsPage({ globals, children }) {
  const mode = globals.language === 'fun' ? globals.mode
    : globals.language === 'glass' ? globals.glassMode : undefined;
  return (
    <div
      className="aet-doc"
      data-aether-language={globals.language}
      data-aether-mode={mode}
      data-aether-theme={globals.theme}
      lang={globals.locale === 'pt-BR' ? 'pt-BR' : 'en'}
    >
      {children}
    </div>
  );
}

export function Hero({ kicker, title, lede, meta }) {
  return (
    <header className="aet-doc-hero">
      {kicker ? <p className="aet-doc-kicker">{kicker}</p> : null}
      <h1>{title}</h1>
      {lede ? <p className="aet-doc-lede">{lede}</p> : null}
      {meta?.length ? (
        <ul className="aet-doc-meta">{meta.map((m) => <li key={m}>{m}</li>)}</ul>
      ) : null}
    </header>
  );
}

export function Section({ title, lede, children }) {
  return (
    <section className="aet-doc-section">
      <h2>{title}</h2>
      {lede ? <p className="aet-doc-section-lede">{lede}</p> : null}
      {children}
    </section>
  );
}

export function CardGrid({ children }) {
  return <div className="aet-doc-grid">{children}</div>;
}

export function Card({ title, children, tone }) {
  return (
    <article className={`aet-doc-card${tone ? ` aet-doc-card--${tone}` : ''}`}>
      {title ? <h3>{title}</h3> : null}
      {children}
    </article>
  );
}

/** Bloco de código com botão copiar. */
export function Code({ code, label, copyLabel = 'Copy', copiedLabel = 'Copied' }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); } catch { /* clipboard indisponível */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="aet-doc-code">
      <div className="aet-doc-code-head">
        <span>{label || ''}</span>
        <button type="button" onClick={copy} aria-live="polite">
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <pre><code>{code}</code></pre>
    </div>
  );
}
