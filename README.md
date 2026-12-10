# Raneto for Dopame OS

在 Dopame OS 中浏览、搜索和编辑基于 Markdown 的知识库，支持文章分类管理、版本历史、标签与快捷导航。所有数据保存在本地，无需外部数据库或网络服务。

## 原项目

- [ryanlelek/Raneto](https://github.com/ryanlelek/Raneto)，[v0.18.1](https://github.com/ryanlelek/Raneto/tree/v0.18.1)，MIT。

- [@raneto/theme-default](https://github.com/raneto/theme-default)，v0.9.0，MIT。

- 保留原项目的 [LICENSE](./LICENSE) 和 [upstream/LICENSE](./upstream/LICENSE)，随包第三方资源的许可证见 [third-party-licenses/](./third-party-licenses/)。

## 改了什么

- **继承自上游的核心能力：** 保留 [ryanlelek/Raneto](https://github.com/ryanlelek/Raneto)（`v0.18.1`）与 `@raneto/theme-default`（`v0.9.0`）的本地 Markdown 文件知识库、目录分类、YAML Frontmatter 元数据、`marked` 渲染、`lunr` 搜索、CodeMirror 6 编辑器及 `.md.del` 软删除机制。
- **后端与安全适配（B1–B3）：** 保留 Express `5.2.1` 后端，适配 ACDE 本地通信；调整 HTTP-only Session Cookie 策略，禁用 `upgrade-insecure-requests` 并配置 `csp_nonce: false` 以允许 CodeMirror 6 内联样式；为缺少客户端 IP 的 `AF_UNIX` 请求补充基于 `express-rate-limit` `ipKeyGenerator` 的本地限流键回退。
- **持久化存储与桌面会话（B4、B6、B9）：** 将 Markdown 文章、分类、会话与 `.session_secret` 存储在 `$ACDE_APP_DATA`，首次启动从内置种子文章初始化（`.initialized` 标记保证幂等）；`sessions/active-auth.json` 仅记录已登录用户名与 24 小时有效期（不保存密码），支持应用重载与重启后恢复登录态并在退出时清除。
- **静态资源本地打包（B5）：** 通过 `src/generated/bundledAssets.js` 将 Mustache 模板、上游翻译文件与 33 个初始页面随应用打包，并通过 `public/lib/` 本地分发 `bootstrap`、`dompurify`、`highlight.js`、`jquery`、`marked`、`sweetalert2` 等前端库，消除运行时 CDN 请求。
- **平台兼容与界面修复（F1–F4、R-1、R-2）：** 统一 POSIX 路径校验与 Unicode 标题/分类处理，修复编辑页相对路径路由并补充中文子串全文检索；`public/scripts/acde-enhancements.js` 拦截 `form.search-form` 提交并通过 `window.location.assign` 跳转，兼容 WebKit/Dopame 桌面提交行为；优化 `header.html` 与 `raneto.css` 顶栏弹性布局及高对比度按钮。
- **总管语义与系统能力适配（R-3）：** 为搜索框、登录控件、分类创建、`Add page in <Category>` 及 `Markdown editor`（`textbox`）补充 ARIA 语义与 `aria-live` 状态区域；声明并注册 7 项总管 Actions；声明 `"capabilities": { "fs": { "roots": ["downloads"] } }`，使导出功能优先经 `acde:fs` 写入系统 `Downloads` 目录。
- **知识库扩展功能：** 增加 Markdown 单篇导入/导出、整库 JSON 导出、每次更新前自动快照的修订历史与逐行差异、回收站列表与恢复、Frontmatter 标签索引、`##`/`###` 自动目录、`[[slug]]` Wiki 反链、`Ctrl+K` Quick Open 以及 7 项 CodeMirror 格式化工具栏按钮。
- **主动剔除或未启用的上游能力：** 已在配置与模板打包中移除外部 CDN 与统计遥测，未启用 Google OAuth（`googleoauth: false`）及对外 TCP 网络端口监听，采用单一固定本地编辑账号替代上游多账号/OAuth 体系。

上游源码固定版本保存在 `upstream/`，采用源码副本而非 Git 子模块，以兼容赛事默认 CI 的检出方式。具体改动及原因见 [patches/PATCHES.md](./patches/PATCHES.md)。

## 服务与安装构建

- **随包依赖与进程隔离：** 随包包含 Raneto `v0.18.1` 与 Express `5.2.1`。后端由 ACDE 启动并配置为内部端口 `3000`，Linux 环境下仅通过 `$ACDE_APP_SOCKETS/3000.sock`（`AF_UNIX`）与前端通信，**不开放对外 TCP `:3000` 端口**。
- **系统前置服务：** 无。无需外部数据库、缓存服务或独立后台守护进程。
- **打包方式：** Mustache 模板、翻译与初始文章已预生成至 `src/generated/bundledAssets.js` 并提交在仓库中，因此 `acdev build` 与 CI 无需额外运行 `backend.files`；仅当修改 `theme/` 或 `upstream/content-pages/` 后才需重新执行 `bun run sync-assets`。

### 构建与安装前置要求

- **构建工具：** Git、Bun `1.4+`（仓库声明 `bun@1.4.5`）、`acdev 1.2.3` 或评审版 `1.2.3-ces.7`（与 `.github/workflows/check.yml` 一致）；仅重跑 `bun run sync-assets` 时需要 Node.js `20+`。
- **联网与离线边界：** `@acde/api`（`1.2.3-ces.7`）已通过随仓 `.acde-sdk/`（`file:./.acde-sdk`）本地锁定；但首次从源码执行 `bun install --frozen-lockfile` 仍需联网访问 npm 仓库以下载 Express、Marked、Lunr、`@raneto/theme-default` 等第三方依赖。构建产出 `.acde/` 并完成安装后，**正常离线工作流不依赖外部网络服务**（前后端仅通过本地 `AF_UNIX` 套接字进行内部 API 通信，不访问外部网络）。

### 方式 A：从源码检查、构建并安装

```sh
git clone https://github.com/0x00-Migration/app-raneto-craby2006.git
cd app-raneto-craby2006
bun install --frozen-lockfile
bun run sync-assets   # 仅修改 theme/ 或 upstream/content-pages/ 后需要
acdev check --platform linux
acdev build
acdev install
```

### 方式 B：直接安装预构建 `.acde` 包（运行环境离线）

若已获得或从 CI 下载预构建的 `.acde/` 包目录，可直接在目标 Dopame OS 环境安装：

```sh
acdev install <package-dir>
```

### 启动与验证方式

- **预期构建产物：** `acdev build` 在仓库根目录生成 `.acde/` 目录（包含 `.acde/package.json`、`backend/` 与前端静态资源）。
- **启动应用：** 安装后在 Dopame OS 应用菜单打开 **Raneto**（默认窗口 `1200×800`）；本地源码开发调试可运行 `acdev dev`（即 `bun run dev`）。
- **自动化验证与实测范围：**

```sh
bun run test:unit
acdev test --workers 1
```

当前仓库包含 `11` 项单元测试（覆盖 6 个测试文件、80 个断言，通过 `bun run test:unit` 验证）以及 `5` 项串行 ACDE 端到端测试（`e2e/`，需通过 `acdev test --workers 1` 串行运行以避免共享应用数据冲突）。完整 Linux x86_64 Dopame OS 虚拟机活体验收（覆盖 AF_UNIX 隔离、核心功能、搜索与顶栏修复、`acde:fs` Downloads 导出、7 项 Actions 及重启持久化）完成于整改分支候选提交（`8d204759`）；合入官方 CES SDK（`1.2.3-ces.7`）形成 `main`（`750eaad6`，业务源码无改动）后已通过 GitHub Actions `Check and build`（`ubuntu-24.04`）、本地 `bun install --frozen-lockfile`、`bun run test:unit`（11 项）、`acdev check --platform linux` 与 `acdev build` 复验（未重跑全量 VM 验收）。以上结果仅代表已测环境表现，不构成对所有未来系统或宿主环境的通用兼容性保证；交付功能验证请按下方清单逐项确认。

## 核心功能怎么验

本地验收账号（登录页面也有显示）：

- 用户名：`raneto_editor`

- 密码：`Raneto@Dopame2026!`

1. **分类浏览与 Markdown 渲染。** 打开应用，首页应显示分类目录及 `Main Articles` 文章列表。点击 `Dopame Offline Guide`，应正常离线显示标题与段落内容且无外部资源加载失败（列表、表格及代码块可在新建或编辑 Markdown 文章中验证）。

2. **全文搜索。** 在首页主搜索框或页面顶栏搜索框输入英文 `markdown` 或中文 `知识库`，点击 `Search` 或按 `Enter` 提交（由 `acde-enhancements.js` 兼容处理提交跳转），应返回正文中包含对应关键词的文章及摘要；点击结果可打开目标文章。

3. **登录、文章增删改与重启持久化。** 点击顶栏 `Login` 并使用上述账号登录（支持通过浏览器表单登录；会话在 `$ACDE_APP_DATA/sessions/active-auth.json` 保留 24 小时，`Logout` 后清除）。点击 `New Article` 或分类卡片上的 `Add page` 创建文章，在文章页点击 `Actions` → `Edit` 修改正文并 `Save`；**彻底关闭并重新启动应用**后修改仍存在。点击 `Actions` → `Delete` 会将其软删除为 `.md.del` 文件并从正常列表移除（可在 `Trash` 恢复）。

4. **分类管理。** 登录后，在首页或文章页侧栏的 `New Category` 输入 `迁移测试` 并点击 `Create category`。新分类应出现在首页及侧栏并支持在其下新建文章，重启应用后分类及文章依然保留。

## 新功能

- **Markdown 导入与导出。** 登录后可展开首页 `Import Markdown`，选择本地 `.md`/`.markdown` 文件或直接粘贴 Markdown（填写文件名与可选分类，重名将被拒绝），导入后可立即浏览和搜索。在 Dopame OS 中，点击文章页 `Actions` → `Export .md` 或首页 `Export Knowledge Base` 时，前端优先通过 `acde:fs`（`capabilities.fs.roots: ["downloads"]`）向用户 `Downloads` 目录写入带时间戳与随机后缀的唯一文件名（如 `<slug>-<timestamp>-<rand>.md` 或 `raneto-knowledge-base-<timestamp>-<rand>.json`，使用 `create: "new"` 不覆盖已有文件），并在底部状态区提示 `Export ready — Saved to Downloads: <filename>`；在普通浏览器环境则自动回退为 `<a download>` 下载。

- **修订历史与回收站。** 每次通过编辑器或总管 `update_article` 保存修改前，系统自动在 `$ACDE_APP_DATA/history/` 为该文章保留一份修订快照（单篇文章最多保留 20 份历史版本）。登录后可通过文章页 `Actions` → `History` 查看版本列表与逐行差异并点击恢复；已删除文章可在首页 `Trash`（`/_trash`）中查看并恢复。

- **标签、目录与 Wiki 反链。** 在文章 YAML Frontmatter 中声明 `Tags: guide, research` 后，可通过顶栏或首页 `Tags`（`/_tags`）筛选同类文章；正文 `##`/`###` 标题自动生成页面目录；使用 `[[slug]]` 或同源相对链接引用文章时，被引用页面底部会显示 `Backlinks`。

- **快捷导航与编辑工具栏。** 按 `Ctrl+K`（或点击顶栏 `Quick Open`）弹出索引对话框。**注意：`Quick Open` 仅按文章标题（`title`）与路径（`slug`）过滤，不执行正文全文、分类或标签检索**（分类与标签请使用首页目录、`Tags` 页面或全局搜索）。编辑页工具栏提供 7 个格式化按钮（标题、粗体、斜体、代码块、链接、任务列表与表格），通过实时编辑器状态插入模板并支持保存渲染。

## 总管

- **总管能操作：** 搜索框、登录/退出控件、分类输入与 `Create category`、`New Article`、按分类区分的 `Add page in <Category>` / `Add page in Main Articles`、`Quick Open` 与 `Tags` 均提供语义化名称与角色；CodeMirror 6 编辑区域通过 `aria-label="Markdown editor"`（`role="textbox"`、`aria-multiline="true"`）暴露为可操作文本框，分类创建、导出及保存反馈通过 `role="status"` / `role="alert"` 实时状态区域输出。

- **总管能调用：** 在 `acde.config.jsonc` 中声明并通过 `public/scripts/acde-actions.js` 与 `/api/actions/*` 注册以下 7 项 Actions（非法路径、路径穿越与符号链接均会被拒绝并返回结构化错误）：

| Action | 主要入参 | 主要出参 | 用途与风险标注 |
|---|---|---|---|
| `list_articles` | `{ category? }` | `{ categories, articles, totalArticles }` | 列出分类与文章列表（`readOnly`） |
| `read_article` | `{ slug }`（必填） | `{ slug, title, description, sort, body, rawMarkdown }` | 读取指定文章元数据与 Markdown 原文（`readOnly`） |
| `search_articles` | `{ query }`（必填） | `{ query, total, results }` | 全文检索文章标题与正文内容（`readOnly`） |
| `create_article` | `{ title, category?, body?, description?, sort? }`（`title` 必填） | `{ slug, title, category, path }` | 新建 Markdown 文章（`risky`） |
| `update_article` | `{ slug, body?, title?, description?, sort? }`（`slug` 必填） | `{ slug, title, description, sort }` | 更新文章并自动写入修订历史快照（`risky`） |
| `delete_article` | `{ slug }`（必填） | `{ slug, deleted }` | 软删除文章为 `.md.del`（`destructive`，在 Dopame OS 触发系统确认弹窗） |
| `create_category` | `{ category }`（必填） | `{ category, slug, created }` | 创建文章分类目录（`risky`） |

上述 7 项 Actions（含 `delete_article` 的破坏性审批弹窗流程）均已通过 `acdev action` 与 `e2e/steward-actions.e2e.ts` 验证；在桌面中通过总管执行自然语言多轮调度需目标 Dopame OS 已配置可用的 LLM 模型。

## 已知限制

- **源码安装仍需联网：** `@acde/api` 由 `.acde-sdk/` 本地提供，但从源码首次执行 `bun install --frozen-lockfile` 必须联网访问 npm 仓库拉取第三方依赖；打包安装完成后，正常离线工作流仅进行本地 `AF_UNIX` 内部通信，不依赖外部网络服务。
- **`sync-assets` 工具链与 Windows 换行差异：** `acdev build` 与 CI 默认直接使用仓库已提交的 `src/generated/bundledAssets.js`。若修改模板或初始文章后重跑 `bun run sync-assets`，需要安装 Node.js；在 `core.autocrlf=true` 的 Windows 环境下重跑会序列化 `\r\n` 行尾，建议保持提交 LF 版本。
- **`Quick Open` 检索范围有限：** `Quick Open`（`Ctrl+K`）仅在已索引文章列表的 `title` 与 `slug` 中做子串匹配，不支持正文全文搜索、分类名筛选或标签匹配。
- **单账号与会话范围：** 应用内置固定单一编辑账号（`raneto_editor`），不支持多用户权限管理与 Google OAuth；无密码桌面持久会话保存在 `$ACDE_APP_DATA/sessions/active-auth.json`，有效期 24 小时，仅用于桌面环境登录态续期。
- **历史版本与回收站清理限制：** 每篇文章的历史快照上限为 20 份（超出自动清理最旧快照）；界面支持查看和恢复 `.md.del` 软删除文章，但不提供一键永久清空回收站的图形界面。
- **无头环境警告与兼容性边界：** 在缺少 `libgstvideo-1.0.so.0`（GStreamer）的无头 Linux 环境（如 GitHub Actions `ubuntu-24.04`）运行 `acdev --version` 时可能出现非致命的 `acdev runtime does not run` 提示，不影响 `acdev check --platform linux` 与 `acdev build`。此外，总管自然语言调度依赖目标系统配置 LLM，已通过测试的环境记录不代表所有宿主机硬件或软件环境的通用兼容承诺。

## AI 工具

使用 Codex、Google Antigravity / Gemini 和 OpenMausBot 完成需求分析、应用迁移、功能开发、测试及文档整理。
