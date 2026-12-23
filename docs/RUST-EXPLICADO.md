# AETHER em Rust, explicado

Guia direto para o Leo: o que é a parte Rust do AETHER, por que ela **não é
webview**, como funciona por dentro e como você faz um programa Windows
nativo seu a partir dela. Arquitetura e comparação de stacks:
[`NATIVE.md`](./NATIVE.md). Código: [`native/rust/`](../native/rust/README.md).

## O que é egui/eframe

- **egui** é a biblioteca de interface: ela desenha botões, cards, inputs
  etc. direto na GPU (triângulos e texto rasterizado), quadro a quadro.
  Não existe HTML, não existe CSS, não existe navegador embutido.
- **eframe** é o "casco" que abre a janela do sistema operacional
  (Windows/Linux/macOS), cria o contexto gráfico e roda o loop de desenho
  do egui dentro dela.

Ou seja: o programa é um executável nativo com janela nativa. Nada de
Tauri/Electron/WebView simulando web — é o oposto disso. A janela que abre
é uma janela do Windows de verdade, desenhada pela GPU. O demo tenta o
renderer **wgpu (DX12/Vulkan)** primeiro e cai para **glow (OpenGL)** como
fallback — driver de vídeo antigo (provado numa Intel HD com driver de
2012) quebra a criação de contexto OpenGL; `--renderer=glow|wgpu` força um
deles e tudo é registrado em `aether-demo.log` ao lado do exe.

O modelo do egui é *immediate mode*: a cada quadro, seu código descreve a
interface ("desenha um botão aqui, um card ali") e a biblioteca resolve
layout, hover, clique e foco. Você não mantém uma árvore de widgets viva;
mantém o estado do seu programa (structs normais de Rust) e redesenha a
partir dele. Para um design system isso é ótimo: o componente é uma função
que recebe tema + estado e pinta.

## Como os tokens viram tema

A fonte da verdade continua sendo uma só: `tokens/aether.tokens.json`
(DTCG). O script `npm run build:native` gera
`native/generated/rust/aether_tokens.rs` com:

- `Theme` — uma struct com todos os papéis semânticos já resolvidos
  (cores `Color { r, g, b, a }`, raios, sombras em camadas, opacidades de
  efeito, fonte display);
- 20 variantes constantes: 4 linguagens × dark/light + 4 modos do Fun ×
  dark/light + 2 modos do Glass (liquid/aero) × dark/light
  (`GLASS_DARK`, `FUN_POP_LIGHT`, `GLASS_AERO_DARK`, …);
- `theme(Language::Glass, true)`, `fun_mode_theme(FunMode::Pop, false)` e
  `glass_mode_theme(GlassMode::Aero, true)`
  para pegar a variante por código;
- `ALL_THEMES` com todas, para iterar/testar.

Você nunca edita o arquivo gerado à mão: mudou o JSON, roda
`npm run build:native` e o Rust recebe os mesmos valores do web. É assim
que web e nativo não divergem.

## Como os componentes são desenhados

A biblioteca é a crate `aether-native`
(`native/rust/crates/aether-native/`):

- `src/lib.rs` — conversões (`color32`, `surface_color`,
  `corner_radius`) e `apply_theme(ctx, theme)`, que aplica o tema aos
  visuais globais do egui para nenhum widget "de fora" destoar.
- `src/components.rs` — os componentes de prova: `AetButton`, `AetCard`,
  `AetBadge`, `AetInput`, com as mesmas variantes/estados do web
  (primary/secondary/ghost/danger, hover/active/focus/disabled/loading).

Cada componente recebe `&Theme` e pinta usando só os papéis do tema:
cor de superfície com a opacidade do efeito (é o vidro do Glass),
borda especular, raio, sombra em camadas, press que comprime no Glass,
sombra dura que colapsa no Fun etc. **Um componente, quatro linguagens:
muda só o tema passado.** Não existe `if linguagem == glass` espalhado —
quem decide é o token, igual ao web.

A crate `aether-demo` (`crates/aether-demo/src/main.rs`) é o programa de
prova: abre a janela, tem seletores de linguagem/tema/modo/densidade e
redesenha tudo ao vivo trocando só o `Theme`.

## Trocar linguagem/tema em runtime

É só guardar a escolha no estado e pedir o tema correspondente a cada
quadro:

```rust
use aether_native::tokens::{fun_mode_theme, theme, FunMode, Language};

let tema = match linguagem {
    Language::Fun => fun_mode_theme(FunMode::Pop, dark),
    outra => theme(outra, dark),
};
aether_native::apply_theme(ctx, &tema);
// desenha os componentes passando &tema
```

Sem reiniciar, sem recarregar asset: o próximo quadro já sai na outra
linguagem. É o equivalente nativo de trocar `data-aether-language`.

## Estrutura de pastas

```
native/
  generated/rust/aether_tokens.rs   tokens gerados (não edite)
  rust/
    Cargo.toml                      workspace (egui/eframe 0.32)
    crates/
      aether-native/                biblioteca de componentes Aet*
      aether-demo/                  janela de prova
```

## Criar seu programa Windows nativo, passo a passo

1. Instale o Rust pelo [rustup](https://rustup.rs). No Windows ele pede
   as *Build Tools* do Visual Studio com "Desenvolvimento para desktop
   com C++" — o instalador avisa se faltar.
2. Prove o demo primeiro, na raiz do repo:

   ```powershell
   cd native\rust
   cargo run -p aether-demo
   ```

   Deve abrir uma janela nativa com os componentes e os seletores de
   linguagem/tema/modo/densidade funcionando ao vivo.
3. Para o seu programa: crie uma crate nova no workspace (ou um projeto
   separado) dependendo de `aether-native` por caminho e de `eframe`:

   ```toml
   [dependencies]
   aether-native = { path = "../aether/native/rust/crates/aether-native" }
   eframe = "0.32"
   egui = "0.32"
   ```

4. No `main`, abra a janela com `eframe::run_native` e desenhe com os
   componentes `Aet*` passando o `Theme` da linguagem escolhida (o
   `aether-demo` é o molde — copie a estrutura dele).
5. Build de release (executável otimizado, sem janela de console):

   ```powershell
   cargo build -p aether-demo --release
   # executável em target\release\aether-demo.exe
   ```

   O demo já traz `windows_subsystem = "windows"` para não abrir console
   em release; copie esse atributo para o seu `main.rs`.

## Limitações honestas

- **Fundação, não biblioteca completa**: 4 componentes de prova
  (`AetButton/Card/Badge/Input`), não os 68 do web. O roadmap de
  crescimento está em `NATIVE.md`.
- **Glass sem backdrop-blur no nativo**: o egui não desfoca o que está
  atrás da superfície; o vidro é simulado com translucidez + borda
  especular + sombra. Fica bonito e legível, mas não refrata o wallpaper
  como no web.
- **Sombra sem blur real**: as camadas de sombra do token são aproximadas
  (o egui desenha sombra retangular suave simples).
- **Fontes**: usa a fonte padrão do egui; embarcar a fonte display de
  cada linguagem é passo futuro.
- A prova de compilação/testes roda em Linux aqui; abrir a janela e o
  alvo Windows são provados no seu PC com `cargo run -p aether-demo`.

## Próximos passos para virar biblioteca completa

1. Portar os componentes por categoria (forms → feedback → navegação →
   data), reaproveitando contratos/variantes do manifesto web.
2. Embarcar fontes por linguagem e ícones vetoriais próprios.
3. Publicar a crate (`aether-native` no crates.io) quando a API estabilizar.
4. Exemplo de app real (ex.: tela de OS da oficina) como vitrine nativa.
