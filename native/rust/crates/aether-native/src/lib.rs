//! AETHER nativo para Rust — componentes `aet-*` desenhados com egui
//! (renderização nativa via GPU, janela do sistema, **sem webview**).
//!
//! Contrato compartilhado com o web (`docs/NATIVE.md`): mesmos nomes
//! (`aet-button` → [`AetButton`]), mesmos tokens semânticos (gerados de
//! `tokens/aether.tokens.json` para [`tokens`]), mesmos estados
//! (hover/active/focus/disabled/loading) e mesmas variantes.
//! Um componente, quatro linguagens: muda só o [`tokens::Theme`] passado.
//!
//! Fundação (rodada 1.3): `AetButton`, `AetCard`, `AetBadge`, `AetInput`.
//! Não é a biblioteca completa dos 23 componentes web — ver roadmap em
//! `docs/NATIVE.md`.

pub mod components;
pub mod tokens {
    //! Tokens gerados por `npm run build:native` (não edite à mão).
    include!("../../../../generated/rust/aether_tokens.rs");
}

pub use components::{AetBadge, AetButton, AetCard, AetInput, BadgeTone, ButtonSize, ButtonVariant};
pub use tokens::{Control, Language, Theme, CONTROL_COMFORTABLE, CONTROL_COMPACT};

use egui::{Color32, CornerRadius, Stroke, Visuals};

/// Converte a cor gerada (RGBA 8-bit) para o tipo do egui.
pub fn color32(color: tokens::Color) -> Color32 {
    Color32::from_rgba_unmultiplied(color.r, color.g, color.b, color.a)
}

/// Superfície com a opacidade do efeito aplicada (vidro do Glass;
/// nas linguagens sólidas a opacidade é 1 e nada muda).
pub fn surface_color(theme: &Theme) -> Color32 {
    let alpha = (theme.effect_surface_opacity * 255.0).round() as u8;
    color32(theme.surface.with_alpha(alpha))
}

pub fn corner_radius(radius: f32) -> CornerRadius {
    // egui usa raio inteiro; 999 (pill) satura no máximo do tipo.
    CornerRadius::same(radius.clamp(0.0, 255.0) as u8)
}

/// Aplica o tema aos visuais globais do egui (janela, texto, seleção),
/// para widgets fora dos componentes AETHER não destoarem.
pub fn apply_theme(ctx: &egui::Context, theme: &Theme) {
    let mut visuals = if theme.dark {
        Visuals::dark()
    } else {
        Visuals::light()
    };
    visuals.panel_fill = color32(theme.bg);
    visuals.window_fill = color32(theme.surface_raised);
    visuals.extreme_bg_color = color32(theme.input_bg);
    visuals.faint_bg_color = color32(theme.surface);
    visuals.override_text_color = Some(color32(theme.text));
    visuals.hyperlink_color = color32(theme.link);
    visuals.selection.bg_fill = color32(theme.accent_soft);
    visuals.selection.stroke = Stroke::new(1.0_f32, color32(theme.accent));
    visuals.widgets.noninteractive.bg_stroke =
        Stroke::new(theme.border_width, color32(theme.border));
    visuals.widgets.inactive.corner_radius = corner_radius(theme.radius_md);
    visuals.widgets.hovered.corner_radius = corner_radius(theme.radius_md);
    visuals.widgets.active.corner_radius = corner_radius(theme.radius_md);
    ctx.set_visuals(visuals);
}
