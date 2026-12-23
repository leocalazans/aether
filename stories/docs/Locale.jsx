import React from 'react';
import { useGlobals } from 'storybook/preview-api';

/** Render children only in English (default locale). */
export function En({ children }) {
  const [globals] = useGlobals();
  return globals.locale === 'pt-BR' ? null : <>{children}</>;
}
/** Render children only in pt-BR. */
export function Pt({ children }) {
  const [globals] = useGlobals();
  return globals.locale === 'pt-BR' ? <>{children}</> : null;
}
