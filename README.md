# agy-desktop

> **Unified Antigravity Desktop Suite (`GPL-3.0-only`)**  
> 将 [**Obsidian Prism**](https://github.com/RMvdesi/obsidian-prism) 的视觉主题与动效系统（Feature #1）与 [**agy-capsule**](https://github.com/Lumidarin/agy-capsule) 的上下文/配额胶囊、侧栏统计、思考强度滑条与桌宠壁纸套件合二为一，作为 Antigravity 原生 Sidecar 插件运行，支持 **Windows** 与 **macOS / Linux**。

---

## 核心功能一览 / Features

### 1. 视觉主题与光学动效系统（来自 `RMvdesi/obsidian-prism` Feature #1）
* **4 套明暗主题 + 跟随宿主**：`Obsidian Dark`、`Warm Charcoal`、`Daylight Crystal`、`Warm Alabaster` 及 `Host` 跟随模式，支持自动跟踪系统/宿主明暗并带 ViewTransition 径向切换。
* **光学质感与排版**：Smoked Obsidian 磨砂玻璃切面、5 种强调色、3 档圆角、等宽代码字体与连字开关、环境光晕与深色氛围样式。
* **高帧率动效与 0fps 节能**：阻尼弹簧物理引擎、基于 `CSS.highlights` 的 5 阶流式墨水渐现、300Hz GPU 棱镜光边、对话氛围光晕 / 主页与对话涟漪、平滑光标、失焦 0fps 深度休眠及扩展面板 `iframe` 主题变量实时同步。
* **双语外观抽屉**：点击顶部标题栏棱镜图标（`△`）呼出，内置 **跟随系统 / 简体中文 / English** 切换。

### 2. 上下文、配额与工作台遥测（来自 `Lumidarin/agy-capsule`）
* **输入框底部胶囊**：实时上下文占用百分比、生成速度（`tok/s`）与呼吸灯动效、`5 Hours / Weekly` 多模型池配额与重置倒计时、请求失败诊断与首字等待提醒、4 级窄屏渐进折叠。
* **侧栏面板（`… → Extensions → agy-desktop`）**：完整 **Statistics（统计）** 与 **Settings（设置）** 面板，支持本地 SQLite 真实 token 统计、压缩感知拆解、按日期/模型用量历史热力图。
* **模型与工作台扩展**：增强型模型菜单与思考强度滑条（Effort Bar）、自定义聊天气泡配色、对话时间轴、启动面板与背景壁纸、桌宠 / 输入框像素猫、自动 SSH CDP 端口转发桥接。

---

## 快速安装与启动 / Quick Start

> **前置要求**：Windows / macOS / Linux 需安装 **Node.js >= 22**（零第三方 `npm install` 依赖）。

### Windows

1. 下载并解压本仓库（或 Release ZIP）。
2. 双击运行 **`install.bat`**（将插件同步至 `%USERPROFILE%\.gemini\config\plugins\agy-desktop`）。
3. 双击运行 **`enable-cdp.bat`**（为桌面 / 开始菜单 / 任务栏的 Antigravity 快捷方式自动添加 `--remote-debugging-port=0`）。
4. **完全退出** Antigravity，再从快捷方式重新打开即可。

* **更新**：拉取/解压新版后运行 `update.bat`（自动保留个人配置）。
* **卸载**：运行 `uninstall.bat`（默认保留配置；传 `--purge` 可一并清除配置）。

### macOS / Linux

1. 下载并解压本仓库（或 `git clone`）。
2. 在终端运行安装脚本：
   ```bash
   sh install.sh
   ```
   （插件会部署至 `~/.gemini/config/plugins/agy-desktop`，Antigravity 插件管理器中会自动显示 **`agy-desktop`**。）
3. 带本地调试端口启动 Antigravity（随宿主自动拉起 Sidecar，主题与胶囊一次同时生效）：
   * **macOS**：
     ```bash
     sh launch-macos.sh
     ```
   * **Linux**：
     ```bash
     antigravity --remote-debugging-port=0
     ```

* **更新**：拉取新版后运行 `sh update.sh`。
* **卸载**：运行 `sh uninstall.sh`（传 `--purge` 可一并删除配置目录）。

---

## 插件管理与配置路径 / Plugin Lifecycle & Config

* **原生启停**：在 Antigravity 的插件 / 扩展管理页面禁用或卸载 `agy-desktop` 时，Sidecar 会收到退出信号并自动清除已注入的主题样式与底部胶囊，恢复原生界面。
* **独立配置目录**（更新与卸载时默认保留）：
  * macOS / Linux：`~/.gemini/config/agy-desktop/`
  * Windows：`%USERPROFILE%\.gemini\config\agy-desktop\`
  * 侧栏与胶囊配置：`settings.json`；主题与动效配置：`theme-config.json`。
* **本地浏览器沙盒预览主题**（不连接 Antigravity）：
  ```bash
  npm run build:theme
  # 然后用浏览器打开 demo/index.html
  ```
* **GitHub 更新检查配置（发布后可选）**：发布到你自己的 GitHub 仓库后，可设置环境变量 `AGY_DESKTOP_REPO=你的用户名/agy-desktop` 或修改 `plugin/sidecars/agy_desktop/version_check.mjs` 中的 `REPO`。

---

## 测试与构建 / Build & Verification

```bash
npm run build:theme
npm test
```

---

## 开源协议与致谢 / License & Attribution

本项目整体遵循 **GNU General Public License v3.0 (`GPL-3.0-only`)** 开源，完整法律文本与上游致谢请参阅 [`LICENSE`](./LICENSE)、[`NOTICE`](./NOTICE) 和 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)：

* **Visual Theme & Motion System**: Derived from [**RMvdesi/obsidian-prism**](https://github.com/RMvdesi/obsidian-prism) (`GPL-3.0-only`) & [**0DNANCY/agy-claude-style**](https://github.com/0DNANCY/agy-claude-style) (`MIT`)
* **Context, Quota, Effort Bar & Telemetry Suite**: Derived from [**Lumidarin/agy-capsule**](https://github.com/Lumidarin/agy-capsule) (`MIT`), [**LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider**](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider) (`MIT`), and [**wycocoyu/agy-context-dashboard**](https://github.com/wycocoyu/agy-context-dashboard) (`MIT`)

> **Disclaimer**: `agy-desktop` is an independent, unofficial open-source project. It is not affiliated with or endorsed by Google LLC, RMvdesi, or Lumidarin.
