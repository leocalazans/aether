//! Componentes de prova desenhados só com tokens semânticos gerados.
//! Nenhum hex/raio/espaço literal onde existe token (invariante do Core);
//! os poucos números locais são geometria de desenho (ex.: anel de foco).

use egui::{
    Align2, Color32, FontId, Margin, Rect, Response, RichText, Sense, Spinner, Stroke,
    StrokeKind, TextEdit, Ui, Vec2, WidgetInfo, WidgetType,
};

use crate::tokens::{base, Control, Theme};
use crate::{color32, corner_radius, surface_color};

/// Desenha as camadas de sombra do token como retângulos deslocados.
/// Aproximação honesta: o egui não tem blur de sombra por retângulo, então
/// camadas não-inset viram preenchimento translúcido deslocado (sem blur) e
/// camadas inset viram hairline interna. Sombra dura do Fun (blur 0) sai fiel.
fn paint_shadow(ui: &Ui, rect: Rect, radius: f32, layers: &[crate::tokens::ShadowLayer]) {
    let painter = ui.painter();
    for layer in layers {
        if layer.inset {
            painter.rect_stroke(
                rect,
                corner_radius(radius),
                Stroke::new(1.0_f32, color32(layer.color)),
                StrokeKind::Inside,
            );
        } else {
            let shadow_rect = rect.translate(Vec2::new(layer.offset_x, layer.offset_y));
            painter.rect_filled(shadow_rect, corner_radius(radius), color32(layer.color));
        }
    }
}

// ---------------------------------------------------------------------------
// aet-button
// ---------------------------------------------------------------------------

/// Variantes do `aet-button` web (mesmo contrato).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum ButtonVariant {
    #[default]
    Primary,
    Secondary,
    Ghost,
    Danger,
}

/// Tamanhos do `aet-button` web (`size="sm|md|lg"`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum ButtonSize {
    Sm,
    #[default]
    Md,
    Lg,
}

/// `aet-button` nativo: primary/secondary/ghost/danger, sm/md/lg,
/// estados hover/active/focus/disabled/loading — como na web.
#[derive(Debug, Clone, Copy, Default)]
pub struct AetButton {
    pub variant: ButtonVariant,
    pub size: ButtonSize,
    pub disabled: bool,
    pub loading: bool,
}

impl AetButton {
    pub fn new(variant: ButtonVariant) -> Self {
        Self {
            variant,
            ..Self::default()
        }
    }

    pub fn size(mut self, size: ButtonSize) -> Self {
        self.size = size;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn loading(mut self, loading: bool) -> Self {
        self.loading = loading;
        self
    }

    fn metrics(&self, theme: &Theme, control: &Control) -> (f32, f32, f32) {
        // (altura, fonte, raio) — mesmos tokens do CSS do aet-button.
        match self.size {
            ButtonSize::Sm => (control.height_sm, base::SIZE_SM, theme.radius_sm),
            ButtonSize::Md => (control.height_md, base::SIZE_SM, theme.radius_md),
            ButtonSize::Lg => (control.height_lg, base::SIZE_LG, theme.radius_lg),
        }
    }

    fn colors(&self, theme: &Theme, hovered: bool, active: bool) -> (Color32, Color32, Color32) {
        // (fundo, texto, borda)
        if self.disabled {
            return (
                color32(theme.disabled_bg),
                color32(theme.disabled_text),
                Color32::TRANSPARENT,
            );
        }
        match self.variant {
            ButtonVariant::Primary => {
                let bg = if active {
                    theme.accent_active
                } else if hovered {
                    theme.accent_hover
                } else {
                    theme.accent
                };
                (color32(bg), color32(theme.on_accent), Color32::TRANSPARENT)
            }
            ButtonVariant::Secondary => (
                color32(theme.surface_raised),
                color32(if hovered { theme.accent } else { theme.text }),
                color32(if hovered { theme.accent } else { theme.border_strong }),
            ),
            ButtonVariant::Ghost => (
                if hovered {
                    color32(theme.accent_soft)
                } else {
                    Color32::TRANSPARENT
                },
                color32(theme.accent),
                Color32::TRANSPARENT,
            ),
            ButtonVariant::Danger => (
                color32(theme.danger),
                color32(theme.on_danger),
                Color32::TRANSPARENT,
            ),
        }
    }

    /// Desenha o botão e devolve a resposta (clique, hover, foco).
    /// Loading bloqueia clique, como o atributo `loading` da web.
    pub fn show(&self, ui: &mut Ui, theme: &Theme, control: &Control, label: &str) -> Response {
        let (height, font_size, radius) = self.metrics(theme, control);
        let font = FontId::proportional(font_size);
        let text_width = ui
            .painter()
            .layout_no_wrap(label.to_owned(), font.clone(), Color32::PLACEHOLDER)
            .size()
            .x;
        let spinner_width = if self.loading { font_size + base::SPACE_2 } else { 0.0 };
        let width = text_width + spinner_width + control.padding_x * 2.0;
        let sense = if self.disabled || self.loading {
            Sense::hover()
        } else {
            Sense::click()
        };
        let (rect, response) = ui.allocate_exact_size(Vec2::new(width, height), sense);
        response.widget_info(|| {
            WidgetInfo::labeled(WidgetType::Button, !self.disabled, label)
        });

        if ui.is_rect_visible(rect) {
            let hovered = response.hovered() && !self.disabled;
            let active = response.is_pointer_button_down_on() && !self.disabled;
            let (bg, fg, border) = self.colors(theme, hovered, active);
            if self.variant == ButtonVariant::Secondary && !self.disabled {
                paint_shadow(ui, rect, radius, theme.shadow_sm);
            }
            let painter = ui.painter().clone();
            painter.rect_filled(rect, corner_radius(radius), bg);
            if border != Color32::TRANSPARENT {
                painter.rect_stroke(
                    rect,
                    corner_radius(radius),
                    Stroke::new(theme.border_width, border),
                    StrokeKind::Inside,
                );
            }
            // Foco sempre visível (contrato do Core): anel na cor `focus`.
            if response.has_focus() && !self.disabled {
                painter.rect_stroke(
                    rect.expand(2.0),
                    corner_radius(radius + 2.0),
                    Stroke::new(2.0_f32, color32(theme.focus)),
                    StrokeKind::Outside,
                );
            }
            let mut text_center = rect.center();
            if self.loading {
                let spinner_rect = Rect::from_center_size(
                    egui::pos2(
                        rect.left() + control.padding_x + font_size / 2.0,
                        rect.center().y,
                    ),
                    Vec2::splat(font_size),
                );
                ui.put(spinner_rect, Spinner::new().size(font_size).color(fg));
                text_center.x += spinner_width / 2.0;
            }
            painter.text(text_center, Align2::CENTER_CENTER, label, font, fg);
        }
        response
    }
}

// ---------------------------------------------------------------------------
// aet-card
// ---------------------------------------------------------------------------

/// `aet-card` nativo: superfície + borda + sombra `shadow-card` do tema.
/// No Glass a superfície é translúcida (opacidade do efeito); o blur de
/// fundo (backdrop-filter na web) não existe no egui — ver docs/NATIVE.md.
#[derive(Debug, Clone, Copy, Default)]
pub struct AetCard {
    pub raised: bool,
}

impl AetCard {
    pub fn show<R>(
        &self,
        ui: &mut Ui,
        theme: &Theme,
        add_contents: impl FnOnce(&mut Ui) -> R,
    ) -> R {
        let fill = if self.raised {
            color32(theme.surface_raised)
        } else {
            surface_color(theme)
        };
        // Sombra desenhada atrás: reserva o retângulo após o layout do frame
        // não é trivial no immediate mode; desenhamos sobre a área disponível
        // deslocada antes do frame (o frame cobre o centro).
        let available = ui.available_rect_before_wrap();
        paint_shadow(ui, available, theme.radius_lg, theme.shadow_card);
        egui::Frame::NONE
            .fill(fill)
            .stroke(Stroke::new(theme.border_width, color32(theme.border)))
            .corner_radius(corner_radius(theme.radius_lg))
            .inner_margin(Margin::same(base::SPACE_4 as i8))
            .show(ui, add_contents)
            .inner
    }
}

// ---------------------------------------------------------------------------
// aet-badge
// ---------------------------------------------------------------------------

/// Tons do `aet-badge` web.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum BadgeTone {
    #[default]
    Accent,
    Danger,
    Warning,
    Success,
    Info,
    Neutral,
}

/// `aet-badge` nativo: fundo suave + texto do papel (pill só aqui,
/// switch e avatar — regra do Fun).
#[derive(Debug, Clone, Copy, Default)]
pub struct AetBadge {
    pub tone: BadgeTone,
}

impl AetBadge {
    pub fn new(tone: BadgeTone) -> Self {
        Self { tone }
    }

    pub fn show(&self, ui: &mut Ui, theme: &Theme, label: &str) -> Response {
        let (bg, fg) = match self.tone {
            BadgeTone::Accent => (theme.accent_soft, theme.accent),
            BadgeTone::Danger => (theme.danger_soft, theme.danger),
            BadgeTone::Warning => (theme.warning_soft, theme.warning),
            BadgeTone::Success => (theme.success_soft, theme.success),
            BadgeTone::Info => (theme.info_soft, theme.info),
            BadgeTone::Neutral => (theme.surface_raised, theme.text_muted),
        };
        let font = FontId::proportional(base::SIZE_XS);
        let text_width = ui
            .painter()
            .layout_no_wrap(label.to_owned(), font.clone(), Color32::PLACEHOLDER)
            .size()
            .x;
        let size = Vec2::new(text_width + base::SPACE_3 * 2.0, base::SIZE_XS + base::SPACE_2 * 2.0);
        let (rect, response) = ui.allocate_exact_size(size, Sense::hover());
        if ui.is_rect_visible(rect) {
            let painter = ui.painter();
            painter.rect_filled(rect, corner_radius(theme.radius_pill), color32(bg));
            painter.text(rect.center(), Align2::CENTER_CENTER, label, font, color32(fg));
        }
        response
    }
}

// ---------------------------------------------------------------------------
// aet-input
// ---------------------------------------------------------------------------

/// `aet-input` nativo (prova): label visível sempre (placeholder não é
/// label), hint/erro como texto — estado nunca só por cor.
#[derive(Debug, Clone, Default)]
pub struct AetInput {
    pub label: String,
    pub hint: Option<String>,
    pub error: Option<String>,
    pub disabled: bool,
}

impl AetInput {
    pub fn new(label: impl Into<String>) -> Self {
        Self {
            label: label.into(),
            ..Self::default()
        }
    }

    pub fn show(
        &self,
        ui: &mut Ui,
        theme: &Theme,
        control: &Control,
        text: &mut String,
    ) -> Response {
        ui.label(
            RichText::new(&self.label)
                .size(base::SIZE_SM)
                .color(color32(theme.text)),
        );
        ui.add_space(base::SPACE_1);
        let border = if self.error.is_some() {
            theme.danger
        } else {
            theme.border_strong
        };
        let fill = if self.disabled {
            color32(theme.disabled_bg)
        } else {
            color32(theme.input_bg)
        };
        let response = egui::Frame::NONE
            .fill(fill)
            .stroke(Stroke::new(theme.border_width, color32(border)))
            .corner_radius(corner_radius(theme.radius_md))
            .inner_margin(Margin::symmetric(control.padding_x as i8, control.padding_y as i8))
            .show(ui, |ui| {
                ui.set_min_height(control.height_md - control.padding_y * 2.0);
                ui.add_enabled(
                    !self.disabled,
                    TextEdit::singleline(text)
                        .frame(false)
                        .desired_width(f32::INFINITY)
                        .font(FontId::proportional(base::SIZE_MD))
                        .text_color(color32(theme.text)),
                )
            })
            .inner;
        if let Some(error) = &self.error {
            ui.add_space(base::SPACE_1);
            ui.label(
                RichText::new(format!("Erro: {error}"))
                    .size(base::SIZE_SM)
                    .color(color32(theme.danger)),
            );
        } else if let Some(hint) = &self.hint {
            ui.add_space(base::SPACE_1);
            ui.label(
                RichText::new(hint)
                    .size(base::SIZE_SM)
                    .color(color32(theme.text_muted)),
            );
        }
        response
    }
}
