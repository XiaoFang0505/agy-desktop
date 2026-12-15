# Third-Party Open Source Notices & Upstream Credits

> **Non-Affiliation & Trademark Disclaimer**
>
> **`agy-desktop` is an independent open-source project and is not affiliated with or endorsed by Google LLC.**
> "Antigravity" and "Google" are trademarks or product names of Google LLC, referenced solely for descriptive compatibility purposes.

---

## 0. Unified Project License

**`agy-desktop`** combines:
- The Feature #1 **Visual Theme & Motion System** extracted from [**RMvdesi/obsidian-prism**](https://github.com/RMvdesi/obsidian-prism) (`GPL-3.0-only`)
- The **Context, Quota, Effort Bar, Sidebar & Workspace Telemetry Suite** from [**Lumidarin/agy-capsule**](https://github.com/Lumidarin/agy-capsule) (`MIT`)

As a combined work, **`agy-desktop`** is licensed as a whole under the **GNU General Public License v3.0 (`GPL-3.0-only`)** (`LICENSE`), while preserving all original copyright and MIT permission notices below.

---

## 1. Upstream Projects Incorporated & Credited

### 1.1 `RMvdesi/obsidian-prism` (`GPL-3.0-only`)
- **Repository**: <https://github.com/RMvdesi/obsidian-prism>
- **Copyright**: `Copyright (C) 2026 RMvdesi`
- **License**: `GPL-3.0-only` (with Section 7 attribution notices in `NOTICE`)
- **Scope in `agy-desktop`**: Visual Theme & Motion System (4 dark/daylight themes, auto light/dark following, Smoked Obsidian faceted surfaces, damped-spring motion engine, 5-step `CSS.highlights` ink streaming, 300Hz GPU optical prism rim, conversation ambient aura, WebGL2 horizon glow / ripple, smooth caret, iframe theme variable sync, and Shadow DOM Appearance Drawer).

### 1.2 `Lumidarin/agy-capsule` (`MIT`)
- **Repository**: <https://github.com/Lumidarin/agy-capsule>
- **Original License**: MIT License (compatible with `GPL-3.0-only`)
- **Scope in `agy-desktop`**: Native Antigravity sidecar architecture (`server.mjs`), ground-truth SQLite conversation telemetry, composer footer context/quota/error/wait capsules, model picker & effort slider, sidebar Statistics & Settings panels, usage history, launch panel, background wallpapers, custom bubble colors, desktop/input pet, and SSH CDP bridge.
- **Additional Credits from `agy-capsule`**:
  - `z21100644` (PR #1 features & visual/engineering ideas)
  - `Krwaby123` (PR #2 quota popover overflow fix)
  - `wycocoyu/agy-context-dashboard` (<https://github.com/wycocoyu/agy-context-dashboard>, MIT — usage activity map / usage-by-model idea reference)

### 1.3 `0DNANCY/agy-claude-style` (`MIT`)
- **Repository**: <https://github.com/0DNANCY/agy-claude-style>
- **Copyright**: `Copyright (c) 2026 0DNANCY`
- **Original License**: MIT License (compatible with `GPL-3.0-only`)
- **Scope**: Optical UI theme foundation, 4-tier spring choreography base, WebGL2 horizon glow & character matrix ripple field, and bundle compiler base.

### 1.4 `LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider` (`MIT`)
- **Repository**: <https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider>
- **Copyright**: `Copyright (c) 2026 月上寒 (LLYSH-HANNARI)`
- **Original License**: MIT License (compatible with `GPL-3.0-only`)
- **Scope**: Effort slider engine and classic Codex/Claude slider styles & motion curves.

### 1.5 `antigravity-cn-community/Antigravity-Chinese-Localization` & `elviscjn-cjn/antigravity-context-viewer` (`MIT`)
- **Repositories**:
  - <https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization>
  - <https://github.com/elviscjn-cjn/antigravity-context-viewer>
- **Copyright**:
  - `Copyright (c) 2026 aabbWei`
  - `Copyright (c) 2026 antigravity-cn-community contributors`
  - `Copyright (c) 2026 Antigravity Context Viewer Contributors`
- **Original License**: MIT License (compatible with `GPL-3.0-only`)
- **Scope in `agy-desktop`**: Simplified Chinese UI dictionary (`zh-CN.json`), dynamic pattern rules, self-heal mappings, and lowercase path-segment safety guards incorporated into `translate_chinese`.

### 1.6 Design & Inspiration Credits
- `Nwflower/dsh-claude-style` — minimalist typography & warm editorial surface aesthetics
- `Microqian2th/dsh-codex-effort-slider` — starfield track, detent snapping, and damped motion curves
- `mobius/dsh-performance-slider` — performance tier slider patterns

---

## 2. Preserved MIT License Text

```text
MIT License

Copyright (c) 2026 Lumidarin / agy-capsule contributors
Copyright (c) 2026 0DNANCY (agy-claude-style)
Copyright (c) 2026 月上寒 / LLYSH-HANNARI (antigravity-Codex-Claude-effort-slider)
Copyright (c) 2026 aabbWei & antigravity-cn-community contributors (Antigravity-Chinese-Localization)
Copyright (c) 2026 Antigravity Context Viewer Contributors (antigravity-context-viewer)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
