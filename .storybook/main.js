import { fileURLToPath } from 'node:url';

/** @type {import('@storybook/html-vite').StorybookConfig} */
const config = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.js'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@storybook/html-vite', options: {} },
  docs: { autodocs: 'tag' },
  managerEntries: async (entry = []) => [
    ...entry,
    fileURLToPath(new URL('./addons/fun-mode.js', import.meta.url)),
  ],
  managerHead: (head) => `${head}
    <title>AETHER — One core. Four design languages.</title>
    <meta name="description" content="AETHER design system: Glass, Fun, MDL and Minimal on one accessible core. DTCG tokens + Web Components." />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='2' y='2' width='28' height='28' rx='9' fill='none' stroke='%236ee7b7' stroke-width='2.5'/%3E%3Cpath d='M16 7 L24 25 L20 25 L16 14 L12 25 L8 25 Z' fill='%236ee7b7'/%3E%3C/svg%3E" />`,
};

export default config;
