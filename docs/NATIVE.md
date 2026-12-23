# AETHER nativo — Rust e .NET sem webview

> Pedido do Leo: *"quero conseguir fazer um programa windows nativo em rust
> ou .net sem usar aquele simulador de web sabe? que fique bonito e siga
> nosso DS"*.
>
> Resposta curta: **dá, e a fundação está neste repo.** Nada de
> WebView/Tauri/Electron simulando web: janela do sistema, renderização
> nativa (GPU), componentes `aet-*` desenhados com os mesmos tokens DTCG do
> web, nas 4 linguagens × dark/light. Esta página é a arquitetura, a
> comparação de stacks e o roadmap honesto do que existe e do que falta.

## O que existe hoje (rodada 1.3)

| Peça | Onde | Estado |
|---|---|---|
| Exportador de tokens | `scripts/build-native.mjs` (`npm run build:native`) | Pronto, testado (`tests/native.test.mjs`) |
| Tokens Rust | `native/generated/rust/aether_tokens.rs` | Gerado: 20 variantes + base + densidade |
| Tokens .NET | `native/generated/dotnet/AetherTokens.cs` + `AetherTokens.axaml` + `variants/*.axaml` | Gerado: idem |
| Janela Rust | `native/rust/` (egui/eframe) | Componentes de prova + demo; **`cargo check` e build provados** (ver README) |
| Janela .NET | `native/dotnet/` (Avalonia) | Componentes de prova + demo; **não compilado neste ambiente** (sem SDK .NET) — comandos exatos no README |
| Biblioteca completa (83 componentes) | — | **Não existe ainda.** Fundação + 4 componentes de prova por stack |

As 20 variantes são 4 linguagens (Glass, Fun, MDL, Minimal) × dark/light,
+ 4 modos do Fun × dark/light + 2 modos do Glass (liquid/aero) × dark/light,
mais os 4 modos do Fun (cartoon, editorial, geometric, pop) × dark/light,
com os overrides já aplicados sobre o Fun. Densidade
(comfortable/compact) é eixo ortogonal, como no web.

## A regra de ouro: uma fonte, três saídas

```
tokens/aether.tokens.json   (DTCG, fonte da verdade)
        │
        ├── scripts/build-tokens.mjs  → tokens/aether.css        (web)
        └── scripts/build-native.mjs  → native/generated/**      (Rust + .NET)
```

Nenhum valor nativo é escrito à mão. Mudou o JSON, roda
`npm run build:native` e commita o gerado junto; `npm run check:native`
(e o teste) reprova divergência — o mesmo contrato que já vale para o CSS.
Componente nativo só consome token semântico, nunca hex literal: a
invariante nº 2 do Core vale igual fora do navegador.

### Convenções de conversão

- **Unidade:** px lógico (DIP). `1rem = 16px`; o sistema de janelas aplica
  a escala do monitor (125%, 150%…) por cima. `tracking-wide` continua em
  `em`, durações em ms, easing como 4 números de cubic-bezier.
- **Cor:** RGBA 8-bit por canal, alpha preservado (a borda hairline do
  Glass continua translúcida, não vira cinza opaco).
- **`size.display`** é um `clamp()` fluido na web; nativo exporta
  `SIZE_DISPLAY_MIN/MAX` (32–44.8px) e o app interpola pela largura da
  janela.
- **Sombra:** camadas estruturadas (offset/blur/spread/cor/inset), não
  string. Cada stack desenha do seu jeito (ver limitações).
- **Fonte:** a pilha do token vai inteira (`font_display` por linguagem,
  `FONT_SANS`/`FONT_MONO` na base). Nomes genéricos da web
  (`system-ui`, `ui-sans-serif`) são ignorados pelo sistema nativo, que
  cai para a próxima família real da pilha (ex.: Segoe UI no Windows).

## Rust: egui × iced × Slint

Critérios: nativo sem webview, Windows + Linux do mesmo código,
maturidade, licença para produto fechado/vendável, curva para quem vem do
web, e o quanto a stack deixa o AETHER desenhar as 4 linguagens (forma,
superfície e feedback são identidade — não dá para aceitar o visual
padrão de ninguém).

| Critério | egui (+ eframe) | iced | Slint |
|---|---|---|---|
| Modelo | Immediate mode: a UI é redesenhada a partir do estado a cada frame | Elm/MVU: `update` + `view` declarativa | DSL declarativa própria (`.slint`) compilada |
| Renderização | GPU (glow/wgpu), janela winit | GPU (wgpu), janela winit | GPU ou CPU, runtime próprio |
| Windows/Linux | Sim / Sim | Sim / Sim | Sim / Sim |
| Maturidade | Muito usado em ferramentas/editores; API 0.x (muda entre minors, mas estável no uso) | 0.x, API muda mais; ecossistema menor | 1.x desde 2023, o mais "produto" dos três, com LSP/designer |
| Licença | **MIT ou Apache-2.0** | **MIT** | GPLv3 **ou** royalty-free (desktop/mobile/web proprietário, com atribuição; embedded fora) **ou** comercial paga |
| Acessibilidade | AccessKit integrado (UIA no Windows, AT-SPI no Linux) | Mais fraca/forks até aqui | Boa (AccessKit na borda) |
| Desenhar o DS | Pintura customizada trivial (retângulo, raio, sombra, texto) — cada `aet-*` é uma função | Widgets com estilo próprio; customizar fundo é possível, mais cerimônia | Declarativo e bonito, mas outra linguagem para manter e licenciar |
| Curva p/ quem vem do web | Baixa: é Rust direto, estado no seu struct | Média: MVU é elegante, mas é um paradigma novo | Média-alta: DSL nova + build step + licença para ler |
| Texto/formulário denso | Bom para ferramenta/PDV; tabelas via crates do ecossistema | Formulário ainda amadurecendo | Bom, pensado para UI de produto |

**Recomendação Rust: egui/eframe.** É a stack do scaffold
(`native/rust/`). Motivos: licença permissiva sem letra miúda para vender
produto fechado, pintura livre para as 4 linguagens (o Fun quadrado e o
Glass translúcido saem do mesmo código trocando o `Theme`), AccessKit de
verdade e a menor curva para transformar token em componente. O preço:
immediate mode pede disciplina de estado e a API 0.x exige pin de versão
(o scaffold fixa `0.32`) com upgrade consciente. iced é a alternativa se
um dia o MVU fizer falta; Slint só se a DSL e a licença (atribuição ou
comercial; terminal de PDV dedicado pode cair em "embedded") forem
aceitas de olhos abertos.

## .NET: Avalonia × WinUI 3 × MAUI

| Critério | Avalonia | WinUI 3 | .NET MAUI |
|---|---|---|---|
| Modelo | XAML retido (estilo WPF), MVVM, templates de controle | XAML retido nativo do Windows (Windows App SDK) | XAML sobre controles nativos de cada plataforma |
| Renderização | Própria (Skia), mesmo pixel em todo lugar | Nativa do Windows (Fluent do sistema) | Controle nativo de cada SO |
| Windows/Linux | **Sim / Sim** (X11 e Wayland) | **Sim / Não** (Windows-only) | Sim (via WinUI) / **Não oficialmente** (desktop Linux é fraco/comunidade) |
| Maturidade | Desde 2013, usado em produto grande, 11.x estável | Atual, mas preso ao Windows | O mais jovem no desktop; foco mobile |
| Licença | **MIT** (ferramentas pagas opcionais por cima) | MIT (Windows App SDK) | MIT |
| Acessibilidade | UIA no Windows; Linux amadurecendo | A melhor no Windows (é o sistema) | A do controle nativo |
| Desenhar o DS | Templates + `DynamicResource`: trocar variante = trocar dicionário | Ótimo no Windows, mas o DS viraria Windows-only | Visual muda por plataforma — briga com "uma identidade" |
| Curva p/ quem vem do web | XAML lembra HTML/CSS o bastante; C# é familiar | Idem, só Windows | Idem, com handlers por plataforma |

**Recomendação .NET: Avalonia.** É a stack do scaffold
(`native/dotnet/`). É a única das três que entrega Windows **e** Linux com
a mesma janela e a mesma identidade visual, MIT, e o modelo de recursos
do XAML casa com o AETHER: os tokens gerados são um `ResourceDictionary`
por variante e trocar de linguagem é trocar o dicionário (o demo faz
isso em runtime). WinUI 3 é a escolha certa **só** se o produto for
Windows para sempre e quiser o Fluent do sistema — aí o preço é abrir mão
do Linux. MAUI não serve para este objetivo: desktop Linux não é alvo
oficial e o visual nativo por plataforma dilui as 4 linguagens.

## Rust ou .NET para o programa Windows do Leo?

As duas entregam janela nativa bonita seguindo o DS. A escolha é pelo
produto, não pela tela:

- **Rust/egui** — binário único pequeno, sem runtime para instalar,
  ideal para PDV/ferramenta que roda em máquina de cliente (o perfil do
  CommerceCTRL/AutoControl desktop), desempenho e controle total do
  desenho. Preço: ecossistema de componentes de negócio (grade, relatório,
  impressão) mais manual; você constrói mais.
- **.NET/Avalonia** — desenvolvimento de tela de negócio mais rápido
  (XAML, MVVM, binding, ecossistema NuGet), contratação/manutenção mais
  fácil no Brasil, e o mesmo código abre no Linux. Preço: runtime .NET
  para distribuir (ou self-contained maior) e a identidade depende de
  templates bem feitos sobre o Fluent.
- **Regra prática:** ferramenta/PDV enxuto e distribuível → Rust.
  Sistema de gestão com muita tela e formulário → Avalonia. Os tokens e o
  contrato são os mesmos; trocar de stack depois não joga o DS fora.

## Contrato de componentes compartilhado com o web

O princípio nº 1 do Core vale fora do navegador: **um contrato, quatro
identidades** — e agora também três plataformas.

- **Mesmos nomes:** `aet-button` → `AetButton` (Rust e C#), `aet-card` →
  `AetCard`, `aet-badge` → `AetBadge`, `aet-input` → `AetInput`/TextBox
  com classe `aet`. Nada de inventar componente nativo sem par no
  manifesto web.
- **Mesmos tokens:** campo `theme.accent` (Rust), chave
  `AetColorAccentBrush` (XAML) e `--aet-color-accent` (CSS) são o mesmo
  papel, gerados da mesma fonte. Raio, espaço, sombra, fonte display e
  métricas de controle idem.
- **Mesmos eixos:** linguagem × tema × densidade (+ modo só no Fun).
  Trocar eixo não muda API: no Rust passa outro `Theme`, no Avalonia
  troca o dicionário de recursos.
- **Mesmas variantes e estados:** button primary/secondary/ghost/danger,
  sm/md/lg, hover/active/focus visível/disabled/loading bloqueando ação;
  badge com os mesmos tons; input com label visível, hint e erro em
  texto (estado nunca só por cor).
- **Mesma acessibilidade como requisito:** contraste AA já vem provado
  dos tokens (teste do web cobre linguagem × tema); foco sempre visível;
  movimento curto e `prefers-reduced-motion` equivalente (respeitar a
  configuração do SO) é obrigação de cada componente novo.
- **Consistência perceptiva, não pixel idêntico** (princípio nº 8): cada
  plataforma interpreta; o que se garante é significado, contrato e
  percepção.

### Como as 4 linguagens se expressam nativamente

- **Glass** — superfície translúcida (opacidade do efeito aplicada à cor
  `surface`), hairline especular, raios generosos (8/12/14), sombra
  profunda suave, fonte display Inter. Limite honesto: **não há
  backdrop-filter** no egui/Avalonia como no CSS; o vidro nativo é
  translucidez + borda + sombra sobre o fundo da janela, sem blur do que
  está atrás. Blur real exigiria shader/compositor por plataforma
  (roadmap fase 3) — e o Glass Restraint manda não exagerar mesmo.
- **Fun** — canto quadrado (raios 2/4/6; pill só badge/switch/avatar),
  borda mais grossa, sombra dura/offset, cor protagonista, fonte display
  arredondada. Os 4 modos mudam cor/raio/sombra/fonte pelos overrides
  gerados, sem tocar em componente. Expressivo, nunca infantil; fluxo
  crítico em tom direto.
- **MDL** — familiar e produtivo, inspirado no Material vigente sem
  copiar componente nem token dele: raios 8/12/20, sombra curta, Roboto
  como display. No Avalonia, cuidado para não "virar Fluent": quem manda
  é o token, não o tema base.
- **Minimal** — monocromático, raios 4/6/8, sombra quase nada, sem cor
  decorativa e sem vazio que remove informação. É a linguagem que mais
  perdoa stack nova: se funciona no Minimal e no Glass, funciona em todas.

## Limitações conhecidas da fundação

- Sombra no egui é aproximação (retângulo deslocado, sem blur); no
  Avalonia `BoxShadows` desenha blur, mas camadas inset e spread negativo
  podem divergir do CSS. Sombra dura do Fun sai fiel nas duas.
- Sem blur de fundo (Glass) nas duas stacks — ver acima.
- Fonte display depende da fonte instalada na máquina do cliente; sem
  Inter/Roboto, cai para a pilha. Empacotar fonte é decisão de produto
  (licença + tamanho), não do DS.
- Só 4 componentes de prova por stack; os outros 19 do web não existem
  nativos ainda. Não prometa paridade que não há.
- O scaffold .NET não foi compilado no ambiente da rodada 1.3 (sem SDK);
  o Rust foi (`cargo check` + build do demo). O primeiro `dotnet build`
  no PC do Leo é a prova que falta — comandos no README do scaffold.

## Roadmap em fases honestas

1. **Fundação (esta rodada)** — exportadores, tokens gerados, 4
   componentes de prova e uma janela demo por stack, troca de
   linguagem/tema ao vivo. Critério de saída: Leo roda as duas janelas no
   PC dele e aprova o visual nas 4 linguagens.
2. **Núcleo de formulário** — input completo (erro/hint/disabled),
   select, checkbox, radio, switch, textarea, alert, dialog, toast,
   tabs, table simples. Critério: uma tela real de cadastro (ex.: oficina
   do AutoControl) montada só com `aet-*` nativos, nas duas stacks ou na
   escolhida.
3. **Material e movimento** — blur de fundo do Glass onde a plataforma
   permitir, transições de 120–200ms com reduced-motion do SO, sombra
   fiel. Critério: Glass nativo lado a lado com o web sem vergonha.
4. **Paridade e distribuição** — resto dos 83 componentes, testes de
   snapshot por variante, empacotamento (instalador Windows, AppImage/
   .deb Linux, assinatura), publicação dos pacotes (crate/NuGet) se fizer
   sentido. Critério: produto do Leo usando em cliente.

Fora do roadmap até prova em contrário: mobile (iOS/Android), uma quinta
linguagem, e qualquer "simulador de web" disfarçado de nativo.
