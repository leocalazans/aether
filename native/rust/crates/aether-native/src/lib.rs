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
//! Não é a biblioteca completa dos 68 componentes web — ver roadmap em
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

#[cfg(test)]
mod tests {
    use super::tokens::{fun_mode_theme, theme, Color, FunMode, Language, ALL_THEMES};
    use super::{color32, corner_radius, surface_color};

    fn luminance(c: Color) -> f64 {
        let lin = |v: u8| {
            let v = v as f64 / 255.0;
            if v <= 0.04045 { v / 12.92 } else { ((v + 0.055) / 1.055).powf(2.4) }
        };
        0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
    }

    fn contrast(a: Color, b: Color) -> f64 {
        let (la, lb) = (luminance(a), luminance(b));
        let (hi, lo) = if la > lb { (la, lb) } else { (lb, la) };
        (hi + 0.05) / (lo + 0.05)
    }

    #[test]
    fn vinte_variantes_unicas() {
        assert_eq!(ALL_THEMES.len(), 20);
        let mut ids: Vec<&str> = ALL_THEMES.iter().map(|t| t.id).collect();
        ids.sort_unstable();
        ids.dedup();
        assert_eq!(ids.len(), 20, "ids de variante duplicados: {ids:?}");
    }

    #[test]
    fn texto_sobre_fundo_passa_aa_em_todas_as_variantes() {
        for t in ALL_THEMES {
            let ratio = contrast(t.text, t.bg);
            assert!(ratio >= 4.5, "{}: text/bg = {ratio:.2}:1 (< 4.5)", t.id);
            let muted = contrast(t.text_muted, t.bg);
            assert!(muted >= 4.5, "{}: text_muted/bg = {muted:.2}:1 (< 4.5)", t.id);
        }
    }

    #[test]
    fn glass_e_translucido_e_minimal_e_solido() {
        for dark in [true, false] {
            let glass = theme(Language::Glass, dark);
            assert!(glass.effect_surface_opacity < 1.0, "glass deve ser translúcido");
            assert!(surface_color(&glass).a() < 255);
            let minimal = theme(Language::Minimal, dark);
            assert_eq!(minimal.effect_surface_opacity, 1.0);
            assert_eq!(surface_color(&minimal).a(), 255);
        }
    }

    #[test]
    fn linguagens_diferem_em_geometria_e_borda() {
        let glass = theme(Language::Glass, true);
        let fun = theme(Language::Fun, true);
        let minimal = theme(Language::Minimal, true);
        assert!(fun.border_width > glass.border_width, "Fun tem traço mais grosso");
        assert!(glass.radius_lg > minimal.radius_lg, "Glass é mais arredondado que Minimal");
        let pop = fun_mode_theme(FunMode::Pop, true);
        assert_eq!(pop.language, Language::Fun);
        assert_ne!(pop.id, fun.id);
    }

    #[test]
    fn conversoes_basicas() {
        // Color32 do egui é premultiplied: com alfa 255 os canais voltam
        // exatos; com alfa parcial, r()/g()/b() vêm multiplicados pelo alfa.
        let c = color32(Color { r: 10, g: 20, b: 30, a: 255 });
        assert_eq!((c.r(), c.g(), c.b(), c.a()), (10, 20, 30, 255));
        assert_eq!(color32(Color { r: 10, g: 20, b: 30, a: 40 }).a(), 40);
        assert_eq!(corner_radius(999.0).nw, 255, "pill satura no máximo do egui");
        assert_eq!(corner_radius(-4.0).nw, 0);
    }
}
