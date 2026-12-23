# AETHER nativo — Rust (egui/eframe)

Janela nativa de verdade, sem webview: `aether-native` é a biblioteca de
componentes `aet-*` desenhados com egui sobre os tokens gerados;
`aether-demo` é o programa de prova (troca linguagem/tema/modo/densidade
ao vivo). Arquitetura e comparação de stacks: [`../../docs/NATIVE.md`](../../docs/NATIVE.md).

## Rodar no seu PC (Windows ou Linux)

Pré-requisito: Rust estável via [rustup](https://rustup.rs)
(no Windows, o instalador pede as *Build Tools* do Visual Studio com
"Desenvolvimento para desktop com C++" — o rustup avisa se faltar).

```powershell
# na raiz do repo: regenera os tokens (só se o JSON mudou)
npm run build:native

cd native\rust
cargo run -p aether-demo            # abre a janela demo
cargo run -p aether-demo --release  # binário otimizado, sem console
```

No Linux, o eframe precisa das libs de janela/OpenGL do sistema
(ex.: Ubuntu/Debian: `sudo apt install libxkbcommon-dev libwayland-dev libgl1-mesa-dev`).

## O que foi provado

Ambiente Linux, rustc/cargo estáveis via rustup (reprovado na rodada 1.5):

- `cargo check --workspace` — verde, sem warnings;
- `cargo test --workspace` — **5/5 testes** (20 variantes únicas, contraste
  AA texto/fundo em todas, Glass translúcido vs Minimal sólido, geometria
  por linguagem, conversões);
- `cargo build -p aether-demo` — binário gerado e linkado.

O demo troca linguagem/tema/densidade e os modos contextuais: Fun
(cartoon/editorial/geometric/pop) só no Fun, Glass (liquid/aero) só no
Glass. Explicação completa: [`../../docs/RUST-EXPLICADO.md`](../../docs/RUST-EXPLICADO.md).

Não provado aqui: abrir a janela (ambiente sem display) e o alvo Windows
(o código é o mesmo; `windows_subsystem = "windows"` já está no demo para
não abrir console em release). O primeiro `cargo run` no seu PC fecha isso.

## Estrutura

```
Cargo.toml                  workspace (egui/eframe fixados em 0.32)
crates/aether-native/       biblioteca: tokens gerados + AetButton/AetCard/AetBadge/AetInput
crates/aether-demo/         janela de prova
../generated/rust/          aether_tokens.rs (gerado, não edite)
```

Usar num app seu: dependa de `aether-native` por caminho (ou copie
`../generated/rust/aether_tokens.rs` se só quer os tokens) e passe o
`Theme` da variante — `theme(Language::Glass, true)`,
`fun_mode_theme(FunMode::Pop, false)`, `glass_mode_theme(GlassMode::Aero, true)` etc. Um componente, quatro
linguagens: muda só o tema.
