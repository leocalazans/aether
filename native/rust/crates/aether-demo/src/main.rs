//! Janela nativa de prova do AETHER — Rust + eframe/egui, sem webview.
//!
//! É o programa que o Leo pediu: janela Windows/Linux de verdade
//! (renderização nativa via GPU), bonita e seguindo o DS nas 4 linguagens.
//! Troque linguagem/tema/modo/densidade no topo e veja os mesmos componentes
//! mudarem só pelos tokens gerados.
//!
//! Rodar: `cargo run -p aether-demo` (ver native/rust/README.md).

// Sem console extra no Windows em build release — exceto no build de
// diagnostico (feature `diagnostico`), que mantem o console visivel para
// mostrar por que a janela nao abriu.
#![cfg_attr(
    all(not(debug_assertions), not(feature = "diagnostico")),
    windows_subsystem = "windows"
)]

use aether_native::tokens::{
    base, fun_mode_theme, glass_mode_theme, theme, FunMode, GlassMode, Language, Theme,
};
use aether_native::{
    apply_theme, color32, AetBadge, AetButton, AetCard, AetInput, BadgeTone, ButtonSize,
    ButtonVariant, CONTROL_COMFORTABLE, CONTROL_COMPACT,
};
use egui::{RichText, Vec2};

/// Log de diagnostico: arquivo `aether-demo.log` ao lado do exe + stderr.
/// Existe porque com `windows_subsystem = "windows"` qualquer erro/panic
/// some sem deixar rastro — foi assim que o exe "nao abriu" em silencio
/// (GPU Intel HD com driver de 2012, sem WGL_EXT_create_context_es2_profile).
fn log_line(msg: &str) {
    use std::io::Write;
    let secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    let line = format!("[{secs}] {msg}");
    eprintln!("{line}");
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            if let Ok(mut f) = std::fs::OpenOptions::new()
                .create(true)
                .append(true)
                .open(dir.join("aether-demo.log"))
            {
                let _ = writeln!(f, "{line}");
            }
        }
    }
}

struct DemoApp {
    logged_first_frame: bool,
    language: Language,
    dark: bool,
    fun_mode: Option<FunMode>,
    glass_mode: GlassMode,
    compact: bool,
    name: String,
    clicks: u32,
    saving: bool,
}

impl Default for DemoApp {
    fn default() -> Self {
        Self {
            logged_first_frame: false,
            language: Language::Glass,
            dark: true,
            fun_mode: None,
            glass_mode: GlassMode::Liquid,
            compact: false,
            name: String::new(),
            clicks: 0,
            saving: false,
        }
    }
}

impl DemoApp {
    fn current_theme(&self) -> Theme {
        match (self.language, self.fun_mode) {
            (Language::Fun, Some(mode)) => fun_mode_theme(mode, self.dark),
            (Language::Glass, _) => glass_mode_theme(self.glass_mode, self.dark),
            _ => theme(self.language, self.dark),
        }
    }
}

impl eframe::App for DemoApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        if !self.logged_first_frame {
            self.logged_first_frame = true;
            log_line("primeiro frame desenhado");
        }
        let theme = self.current_theme();
        let control = if self.compact {
            CONTROL_COMPACT
        } else {
            CONTROL_COMFORTABLE
        };
        apply_theme(ctx, &theme);

        egui::CentralPanel::default()
            .frame(egui::Frame::NONE.fill(color32(theme.bg)).inner_margin(
                egui::Margin::same(base::SPACE_6 as i8),
            ))
            .show(ctx, |ui| {
                ui.label(
                    RichText::new("AETHER nativo")
                        .size(base::SIZE_XL)
                        .strong()
                        .color(color32(theme.text)),
                );
                ui.label(
                    RichText::new(
                        "Janela nativa (Rust/egui), sem webview — mesmos tokens e \
                         componentes do web, nas 4 linguagens.",
                    )
                    .size(base::SIZE_MD)
                    .color(color32(theme.text_muted)),
                );
                ui.add_space(base::SPACE_4);

                // Eixos ortogonais: linguagem × tema × densidade (+ modo do Fun).
                ui.horizontal_wrapped(|ui| {
                    for (language, label) in [
                        (Language::Glass, "Glass"),
                        (Language::Fun, "Fun"),
                        (Language::Mdl, "MDL"),
                        (Language::Minimal, "Minimal"),
                    ] {
                        let variant = if self.language == language {
                            ButtonVariant::Primary
                        } else {
                            ButtonVariant::Secondary
                        };
                        if AetButton::new(variant)
                            .size(ButtonSize::Sm)
                            .show(ui, &theme, &control, label)
                            .clicked()
                        {
                            self.language = language;
                        }
                    }
                    ui.separator();
                    let theme_label = if self.dark { "Tema: dark" } else { "Tema: light" };
                    if AetButton::new(ButtonVariant::Ghost)
                        .size(ButtonSize::Sm)
                        .show(ui, &theme, &control, theme_label)
                        .clicked()
                    {
                        self.dark = !self.dark;
                    }
                    let density_label = if self.compact {
                        "Densidade: compact"
                    } else {
                        "Densidade: comfortable"
                    };
                    if AetButton::new(ButtonVariant::Ghost)
                        .size(ButtonSize::Sm)
                        .show(ui, &theme, &control, density_label)
                        .clicked()
                    {
                        self.compact = !self.compact;
                    }
                });

                if self.language == Language::Glass {
                    ui.add_space(base::SPACE_2);
                    ui.horizontal_wrapped(|ui| {
                        for (mode, label) in
                            [(GlassMode::Liquid, "liquid"), (GlassMode::Aero, "aero")]
                        {
                            let variant = if self.glass_mode == mode {
                                ButtonVariant::Primary
                            } else {
                                ButtonVariant::Ghost
                            };
                            if AetButton::new(variant)
                                .size(ButtonSize::Sm)
                                .show(ui, &theme, &control, label)
                                .clicked()
                            {
                                self.glass_mode = mode;
                            }
                        }
                    });
                }

                if self.language == Language::Fun {
                    ui.add_space(base::SPACE_2);
                    ui.horizontal_wrapped(|ui| {
                        let modes: [(Option<FunMode>, &str); 5] = [
                            (None, "Fun base"),
                            (Some(FunMode::Cartoon), "cartoon"),
                            (Some(FunMode::Editorial), "editorial"),
                            (Some(FunMode::Geometric), "geometric"),
                            (Some(FunMode::Pop), "pop"),
                        ];
                        for (mode, label) in modes {
                            let variant = if self.fun_mode == mode {
                                ButtonVariant::Primary
                            } else {
                                ButtonVariant::Ghost
                            };
                            if AetButton::new(variant)
                                .size(ButtonSize::Sm)
                                .show(ui, &theme, &control, label)
                                .clicked()
                            {
                                self.fun_mode = mode;
                            }
                        }
                    });
                }

                ui.add_space(base::SPACE_4);
                AetCard::default().show(ui, &theme, |ui| {
                    ui.horizontal(|ui| {
                        ui.label(
                            RichText::new("aet-card")
                                .size(base::SIZE_LG)
                                .strong()
                                .color(color32(theme.text)),
                        );
                        AetBadge::new(BadgeTone::Success).show(ui, &theme, "nativo");
                        AetBadge::new(BadgeTone::Info).show(ui, &theme, theme.id);
                    });
                    ui.add_space(base::SPACE_2);
                    ui.label(
                        RichText::new(
                            "Superfície, borda, raio e sombra vêm dos tokens semânticos \
                             da variante atual — troque a linguagem e compare.",
                        )
                        .size(base::SIZE_MD)
                        .color(color32(theme.text_muted)),
                    );
                    ui.add_space(base::SPACE_4);

                    AetInput {
                        hint: Some("Label visível sempre; placeholder não é label.".to_owned()),
                        ..AetInput::new("Nome da oficina")
                    }
                    .show(ui, &theme, &control, &mut self.name);

                    ui.add_space(base::SPACE_4);
                    ui.horizontal_wrapped(|ui| {
                        if AetButton::new(ButtonVariant::Primary)
                            .loading(self.saving)
                            .show(ui, &theme, &control, "Salvar")
                            .clicked()
                        {
                            self.saving = true;
                            self.clicks += 1;
                        }
                        if AetButton::new(ButtonVariant::Secondary)
                            .show(ui, &theme, &control, "Cancelar")
                            .clicked()
                        {
                            self.saving = false;
                        }
                        AetButton::new(ButtonVariant::Danger)
                            .show(ui, &theme, &control, "Excluir");
                        AetButton::new(ButtonVariant::Primary)
                            .disabled(true)
                            .show(ui, &theme, &control, "Desabilitado");
                    });
                    if self.clicks > 0 {
                        ui.add_space(base::SPACE_2);
                        ui.label(
                            RichText::new(format!(
                                "Salvar clicado {}×{}",
                                self.clicks,
                                if self.name.is_empty() {
                                    String::new()
                                } else {
                                    format!(" — oficina: {}", self.name)
                                }
                            ))
                            .size(base::SIZE_SM)
                            .color(color32(theme.success)),
                        );
                    }
                });
            });
    }
}

fn main() {
    // Panic nao pode sumir: registra mensagem + backtrace no log.
    std::panic::set_hook(Box::new(|info| {
        log_line(&format!("PANIC: {info}"));
        log_line(&format!(
            "backtrace:
{}",
            std::backtrace::Backtrace::force_capture()
        ));
    }));

    let args: Vec<String> = std::env::args().collect();
    log_line(&format!(
        "aether-demo iniciando (args: {:?}, diagnostico: {})",
        &args[1..],
        cfg!(feature = "diagnostico")
    ));

    // Ordem de renderer: wgpu (DX12/Vulkan no Windows) primeiro — o glow
    // (OpenGL) falha em driver antigo/VM (provado: Intel HD driver 2012,
    // "extension to create ES context with wgl is not present").
    // `--renderer=glow|wgpu` forca um so.
    let forced = args.iter().find_map(|a| a.strip_prefix("--renderer="));
    let order: &[(&str, eframe::Renderer)] = match forced {
        Some("glow") => &[("glow (OpenGL)", eframe::Renderer::Glow)],
        Some("wgpu") => &[("wgpu (DX12/Vulkan)", eframe::Renderer::Wgpu)],
        _ => &[
            ("wgpu (DX12/Vulkan)", eframe::Renderer::Wgpu),
            ("glow (OpenGL)", eframe::Renderer::Glow),
        ],
    };

    let mut last_err = None;
    for (name, renderer) in order {
        log_line(&format!("tentando renderer {name}..."));
        let options = eframe::NativeOptions {
            renderer: *renderer,
            viewport: egui::ViewportBuilder::default()
                .with_title("AETHER nativo — Rust/egui (sem webview)")
                .with_inner_size(Vec2::new(880.0, 640.0))
                .with_min_inner_size(Vec2::new(560.0, 420.0)),
            ..Default::default()
        };
        match eframe::run_native(
            "aether-demo",
            options,
            Box::new(|_cc| {
                log_line("janela criada, app inicializado");
                Ok(Box::new(DemoApp::default()))
            }),
        ) {
            Ok(()) => {
                log_line(&format!("encerrado normalmente (renderer {name})"));
                return;
            }
            Err(e) => {
                log_line(&format!("renderer {name} FALHOU: {e}"));
                last_err = Some(e);
            }
        }
    }
    log_line(&format!(
        "nenhum renderer funcionou; ultimo erro: {:?}",
        last_err
    ));
    std::process::exit(1);
}
