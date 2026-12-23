#!/usr/bin/env node
/**
 * prepack: copia os dados (manifesto + tokens) para dentro do pacote MCP,
 * para o bin publicado funcionar sem o clone. No repo, o servidor lê
 * ../src/manifest.json e ../tokens/aether.tokens.json direto — as cópias
 * são artefato de publicação (gitignored), nunca fonte.
 */
import { copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
copyFileSync(join(here, '..', '..', 'src', 'manifest.json'), join(here, '..', 'manifest.json'));
copyFileSync(join(here, '..', '..', 'tokens', 'aether.tokens.json'), join(here, '..', 'aether.tokens.json'));
console.log('copied manifest.json + aether.tokens.json into mcp/');
