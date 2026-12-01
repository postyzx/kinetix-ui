# Kinetix UI

**Interactive Swiss Design System, Spring Micro-Interaction Lab & Live Cubic-Bezier Token Studio.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-D4FF3F?style=for-the-badge&labelColor=090A0D)](https://harmfuldz-netizen.github.io/kinetix-ui/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-38BDF8?style=for-the-badge)](#architecture)
[![License: MIT](https://img.shields.io/badge/License-MIT-94A3B8?style=for-the-badge)](LICENSE)

> **Live Interactive Studio:** [https://harmfuldz-netizen.github.io/kinetix-ui/](https://harmfuldz-netizen.github.io/kinetix-ui/)

---

## Features

### 4 Instant Live Theme Palettes (Pure CSS Custom Properties)
Switch themes atomically without page reloads or CSS-in-JS runtime overhead, inspect computed tokens, and export the active `:root` token block in one click:
- **Obsidian Studio** — Deep obsidian surfaces with acid-chartreuse accents.
- **Alabaster Light** — Swiss archival gallery paper with international vermilion accents.
- **Cobalt Tech** — Architectural blueprint navy with luminous cyan-cobalt highlights.
- **Forest Ink** — Deep botanical slate with crisp sage-emerald tokens.

### 6 Zero-Dependency Micro-Interactions (Live Playground + 1-Click Code Copy)
1. **Magnetic Cursor Button** — `requestAnimationFrame` spring-damped attraction with decoupled inner-label parallax (`1.45×`) and live pull-strength slider.
2. **Cursor-Tracked Spotlight Glass Card** — Radial border refraction and frosted surface lighting synchronized across a Bento cluster via `--mx` / `--my` CSS custom properties.
3. **3D Perspective Tilt Foil Card** — Hardware-accelerated `preserve-3d` layered card with pointer-angle specular foil glare and spring rest recovery.
4. **Tactile Pill Tab Switcher** — Dynamic `offsetLeft`/`offsetWidth` sliding spring pill with `ResizeObserver` synchronization and `←`/`→` keyboard support.
5. **Animated Command Toast Stack** — Depth-scaled notification deck with hover fan-out expansion, decay progress bars, hover-to-pause, and interactive Undo actions.
6. **Live Cubic-Bezier Easing Playground** — Draggable `P1`/`P2` HTML5 Canvas curve editor supporting spring overshoot (`y ∈ [-0.55, 1.55]`), velocity derivative overlay, curated presets, synchronized translate/scale/rotate motion tracks, and 1-click CSS `cubic-bezier(...)` copy.

---

## Architecture

```text
kinetix-ui/
├── index.html   # Semantic studio shell & specimen markup
├── styles.css   # 4 CSS custom property palettes + GPU-composited motion rules
├── app.js       # Spring physics, Bezier Newton-Raphson solver, toast stack, code exporter
├── LICENSE      # MIT License
└── README.md
```

No frameworks, no bundlers, no build step. Serve directly from GitHub Pages or open `index.html` locally.

## License

MIT © 2026 POSTYZX / harmfuldz-netizen. See [LICENSE](LICENSE).
