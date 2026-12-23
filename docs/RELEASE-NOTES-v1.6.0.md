# AETHER v1.6.0

One Core, four design languages — **Glass** (Liquid/Aero), **Fun**
(Cartoon/Editorial/Geometric/Pop), **MDL** and **Minimal** — now with
**83 accessible Web Components** and a native Windows demo.

## Highlights

- **83 `aet-*` Web Components** (was 68): otp-input, password-field,
  transfer-list, cascader, mentions, tour, map, video/audio players,
  pdf-viewer, gantt, org-chart, image-cropper, diff-viewer and
  markdown-editor join the catalog. Zero runtime dependencies, WCAG 2.2 AA,
  light/dark, density, EN/pt-BR.
- **Tests for everything: 443 green** — unit tests for all 83 components
  plus design tests (AA contrast across every language/mode/theme, system
  distinction between languages, zero literal hex, token resolution).
- **Glass Liquid + Aero**: the contained liquid material and an aggressive
  Aero-style glassmorphism mode, contrast-proven in both.
- **AI-ready**: `llms.txt`/`llms-full.txt`, MCP server, agent skill and a
  component manifest with do/don't — generated from the same source.
- **Native tokens** exported for Rust (egui) and .NET (Avalonia), 20
  variants, no webview.

Install: `npm install aether-ds` ·
Landing: https://aether-ten-hazel.vercel.app/ ·
Storybook: https://aether-ten-hazel.vercel.app/storybook/

## Windows demo — `aether-demo.exe`

Native Rust/egui window (no webview, no install) showing the four design
languages switching live. Renderer: **wgpu (DX12/Vulkan) first, glow
(OpenGL) fallback** — old GPU drivers that break OpenGL context creation
still get a window. Diagnostics are written to `aether-demo.log` next to
the exe. Requires **Windows 10/11 x64**.

- SHA-256: `7118616e0f78cd699bea23336167ddd91050ef31a00146f44afb98640a9a3fd8`
- **Code signing: pending.** Free code signing via SignPath Foundation is
  in application; this binary is not signed yet, so Windows may show an
  "unknown publisher" SmartScreen warning (More info → Run anyway). The
  source is public in this repo — never disable your antivirus for it.
  See the Code signing policy in the README.
