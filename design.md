# Design: AnonBoard

The locked design system. All pages share these tokens and rules. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: Map / Diagram
- Theme: Coral (modes: light+dark parity)
- Axes: light/grotesk-sans/warm · posture: restrained

## Tokens
`Client/src/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(97% 0.006 55);
  --color-paper-2: oklch(94.5% 0.007 55);
  --color-paper-3: oklch(91.5% 0.009 55);
  --color-ink: oklch(21% 0.012 38);
  --color-ink-2: oklch(29% 0.013 40);
  --color-muted: oklch(47% 0.013 45);
  --color-rule: oklch(87% 0.009 55);
  --color-accent: oklch(74% 0.125 30);
  --color-accent-ink: oklch(21% 0.012 38);
  --color-focus: oklch(54% 0.17 30);
  --color-cotton: oklch(98.8% 0.0045 80);
  --color-desk: oklch(94.3% 0.008 64);
  --color-board: oklch(22% 0.011 40);
  --color-board-type: oklch(96.5% 0.006 70);
  --color-paid: oklch(55.5% 0.15 33);
  --font-display: "General Sans", ui-sans-serif, system-ui, sans-serif;
  --font-body: "General Sans", ui-sans-serif, system-ui, sans-serif;
  --font-outlier: "Geist Mono", ui-monospace, monospace;
  --radius-card: 8px;
  --radius-input: 6px;
  --radius-pill: 999px;
  --rule-hair: 1px;
  --shadow-card: 0 1px 2px oklch(20% 0.01 35 / 0.05);
}
```
The dark parity overrides live in `[data-mode="dark"], .dark` inside `Client/src/tokens.css`.

## Controls
- Primary: `--color-board` fill, `--color-board-type` ink · `8px` radius · `48px` height (`36–40px` in dense app toolbars)
- Secondary: cotton card (`--color-cotton`, `--edge-stock`, `--cast-stock`) or quiet rule outline (`--color-rule`) · same radius and height
- Inputs: `48px` height (`40px` dense), `6px` radius, `1px solid var(--color-muted)`, inset `2px solid var(--color-focus)` focus ring

## Motion
- Character: calm; one reveal at most; transitions list explicit properties (`transform`, `opacity`, `background-color`, `border-color`); under `prefers-reduced-motion: reduce` everything resolves immediately.

## Exports
`Client/src/tokens.css` (Tailwind v4 `@theme static` + CSS custom properties) and `Client/src/base.css`.

