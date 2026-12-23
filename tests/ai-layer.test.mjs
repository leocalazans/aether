/**
 * Testes da camada para agentes (AI-ready): manifesto, llms.txt,
 * llms-full.txt, skill e MCP precisam estar em sincronia com a fonte.
 * Se falhar após mudar componente/token/versão, rode:
 *   node scripts/build-manifest.mjs
 * Rodar: node --test tests/ai-layer.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const manifest = JSON.parse(read('src/manifest.json'));
const pkg = JSON.parse(read('package.json'));
const tokens = JSON.parse(read('tokens/aether.tokens.json'));

const sourceTags = readdirSync(join(root, 'src/components'))
  .filter((f) => /^aet-[a-z-]+\.js$/.test(f))
  .map((f) => f.replace(/\.js$/, ''))
  .sort();

test('manifesto cobre exatamente os componentes de src/components', () => {
  assert.equal(sourceTags.length, 83);
  assert.deepEqual(manifest.components.map((c) => c.tag).sort(), sourceTags);
  assert.equal(manifest.version, pkg.version,
    'versão do manifesto != package.json — rode node scripts/build-manifest.mjs');
});

test('cada componente tem descrição, exemplo e do/don\'t', () => {
  for (const c of manifest.components) {
    assert.ok(c.name && c.category, `${c.tag} sem nome/categoria`);
    assert.ok(c.description?.length > 20, `${c.tag} sem descrição EN`);
    assert.ok(c.example?.length > 10, `${c.tag} sem exemplo copiável`);
    if (c.tag !== 'aet-toast') { // exemplo do toast é a API toast()
      assert.ok(c.example.includes(`<${c.tag}`), `${c.tag}: exemplo não usa a tag`);
    }
    assert.ok(c.do?.length >= 1, `${c.tag} sem do`);
    assert.ok(c.dont?.length >= 1, `${c.tag} sem don't`);
    assert.ok(c.attributes.length >= 1, `${c.tag} sem atributos`);
  }
});

test('atributos/eventos do manifesto existem na fonte', () => {
  const nativeEvents = new Set(['click', 'input', 'change', 'close']);
  for (const c of manifest.components) {
    // base.js entra porque name/required/disabled vêm de AetFormElement.
    const source = read(`src/components/${c.tag}.js`) + read('src/base.js');
    for (const attr of c.attributes) {
      assert.ok(source.includes(`'${attr.name}'`) || source.includes(`"${attr.name}"`)
        || source.includes(attr.name),
      `${c.tag}: atributo "${attr.name}" não aparece na fonte`);
      if (attr.type === 'enum') {
        assert.ok(attr.values?.length >= 2, `${c.tag}.${attr.name} enum sem valores`);
      }
    }
    for (const event of c.events ?? []) {
      assert.ok(nativeEvents.has(event.name) || source.includes(`'${event.name}'`),
        `${c.tag}: evento "${event.name}" não aparece na fonte`);
    }
  }
});

test('linguagens/modos do manifesto batem com os tokens DTCG', () => {
  const tokenLanguages = Object.keys(tokens.language).filter((k) => !k.startsWith('$'));
  const tokenModes = Object.keys(tokens.mode).filter((k) => !k.startsWith('$'));
  assert.deepEqual(manifest.languages.map((l) => l.id).sort(), tokenLanguages.sort());
  assert.deepEqual([...manifest.funModes, ...manifest.glassModes].map((m) => m.id).sort(), tokenModes.sort());
  assert.deepEqual(manifest.axes.language.values.sort(), tokenLanguages);
  for (const lang of manifest.languages) {
    assert.ok(lang.philosophy && lang.whenToUse && lang.refusals?.length,
      `linguagem ${lang.id} sem filosofia/quando-usar/recusas`);
  }
  assert.ok(manifest.usageRules.length >= 8, 'regras de uso insuficientes');
});

test('tokens essenciais do manifesto existem no CSS gerado', () => {
  const css = read('tokens/aether.css');
  for (const { cssVar } of manifest.tokens.essential) {
    assert.ok(css.includes(`${cssVar}:`), `${cssVar} não existe em tokens/aether.css`);
  }
});

test('llms.txt existe e referencia componentes, linguagens e a camada AI', () => {
  assert.ok(existsSync(join(root, 'llms.txt')));
  const llms = read('llms.txt');
  assert.match(llms, /^# AETHER/m);
  for (const tag of sourceTags) assert.ok(llms.includes(tag), `llms.txt sem ${tag}`);
  for (const lang of manifest.languages) {
    assert.ok(llms.includes(lang.name), `llms.txt sem linguagem ${lang.name}`);
  }
  for (const mode of [...manifest.funModes, ...manifest.glassModes]) {
    assert.ok(llms.includes(mode.id), `llms.txt sem modo ${mode.id}`);
  }
  assert.ok(llms.includes('llms-full.txt'), 'llms.txt não aponta para llms-full.txt');
  assert.ok(llms.includes('manifest.json'), 'llms.txt não aponta para o manifesto');
  assert.ok(llms.includes('npm install aether-ds'), 'llms.txt sem instalação');
});

test('llms-full.txt documenta instalação, regras e todos os componentes', () => {
  const full = read('llms-full.txt');
  assert.ok(full.includes('npm install aether-ds'));
  assert.ok(full.includes('data-aether-language'));
  for (const c of manifest.components) {
    assert.ok(full.includes(`### ${c.tag}`), `llms-full.txt sem seção de ${c.tag}`);
    assert.ok(full.includes(c.example), `llms-full.txt sem exemplo de ${c.tag}`);
  }
});

test('skill tem frontmatter name/description e cobre o essencial', () => {
  const skill = read('skills/aether-ds/SKILL.md');
  const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/);
  assert.ok(frontmatter, 'SKILL.md sem frontmatter');
  assert.match(frontmatter[1], /^name:\s*aether-ds\s*$/m);
  assert.match(frontmatter[1], /^description:\s*.{40,}$/m);
  for (const needle of ['npm install aether-ds', 'data-aether-language',
    'glass', 'fun', 'mdl', 'minimal', 'MCP', 'llms-full.txt']) {
    assert.ok(skill.includes(needle), `SKILL.md sem "${needle}"`);
  }
});

test('MCP declara bin e as cinco tools', () => {
  const mcpPkg = JSON.parse(read('mcp/package.json'));
  assert.equal(mcpPkg.bin?.['aether-ds-mcp'], './server.mjs');
  assert.ok(mcpPkg.dependencies?.['@modelcontextprotocol/sdk'],
    'mcp/package.json sem @modelcontextprotocol/sdk');
  const server = read('mcp/server.mjs');
  for (const tool of ['list_components', 'get_component', 'list_languages',
    'get_tokens', 'get_usage_rules']) {
    assert.ok(server.includes(`'${tool}'`), `mcp/server.mjs sem tool ${tool}`);
  }
  assert.ok(existsSync(join(root, 'mcp/README.md')), 'mcp/README.md ausente');
});

test('AGENTS.md mantém o contrato do repo e as regras de uso', () => {
  const agents = read('AGENTS.md');
  assert.ok(agents.includes('## Invariantes'), 'AGENTS.md perdeu as invariantes');
  assert.ok(agents.includes('## Usando o AETHER'), 'AGENTS.md sem regras de uso');
  assert.ok(agents.includes('build-manifest'), 'AGENTS.md sem manutenção da camada AI');
});
