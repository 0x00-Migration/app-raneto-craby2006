# Raneto for Dopame OS

在 Dopame OS 中浏览、搜索和编辑基于 Markdown 的知识库，支持文章分类管理、版本历史、标签与快捷导航。所有数据保存在本地，无需外部数据库或网络服务。

## 原项目

- [ryanlelek/Raneto](https://github.com/ryanlelek/Raneto)，[v0.18.1](https://github.com/ryanlelek/Raneto/tree/v0.18.1)，MIT。

- [@raneto/theme-default](https://github.com/raneto/theme-default)，v0.9.0，MIT。

- 保留原项目的 [LICENSE](./LICENSE) 和 [upstream/LICENSE](./upstream/LICENSE)，随包第三方资源的许可证见 [third-party-licenses/](./third-party-licenses/)。

## 改了什么

- **后端适配：** 保留 Raneto 原有 Express 后端，适配 ACDE 本地套接字通信，调整 Cookie、安全策略及请求限流逻辑，使登录和页面访问正常运行（B1–B3）。

- **数据存储：** 将 Markdown 文章、分类、会话及修订历史存储在 `$ACDE_APP_DATA`，首次启动自动初始化知识库，重启后保留数据（B4、B6、B9）。

- **资源打包：** 将模板、翻译、初始文章及前端资源随应用打包，消除运行时 CDN 依赖，支持离线使用（B5）。

- **跨平台兼容：** 调整文件路径、编辑链接及 Unicode 名称处理，补充中文全文搜索（F1–F4）。

- **总管适配：** 为主要界面控件补充语义名称、角色和状态提示，并声明七项可直接调用的功能。

- **功能扩展：** 增加 Markdown 导入导出、版本历史、回收站、标签、反链和快捷导航。

上游源码固定版本保存在 `upstream/`，采用源码副本而非 Git 子模块，以兼容赛事默认 CI 的检出方式。具体改动及原因见 [patches/PATCHES.md](./patches/PATCHES.md)。

## 服务

- **随包带的：** Raneto v0.18.1、Express 5.2.1。后端由 ACDE 启动，配置端口为 `3000`，Linux 下通过 `$ACDE_APP_SOCKETS/3000.sock`（AF_UNIX）通信，无需对外开放网络端口。

- **现场安装的：** 无。不需要数据库、缓存服务或其他独立程序。

- 模板、翻译及初始文章通过 `bun run sync-assets` 打包，无需 `backend.files`。

使用 acdev 1.2.3 和 Bun 1.4.5 进行本地开发，同时兼容赛事默认 acdev 0.1.3 构建流程。

```sh

bun install --frozen-lockfile

bun run sync-assets

acdev check --platform linux

acdev build

acdev dev

```

运行以下命令可验证核心功能、总管适配及新增功能：

```sh

bun run test:unit

acdev test --workers 1

```

已通过 8 项单元测试、5 项 ACDE 端到端测试及 GitHub Actions 构建检查。Linux x86_64 后端与 AF_UNIX 通信已在 WSL2 中验证，完整 Dopame OS 桌面运行环境以官方验收为准。

## 核心功能怎么验

本地验收账号（登录页面也有显示）：

- 用户名：`raneto_editor`

- 密码：`Raneto@Dopame2026!`

1. **分类浏览与 Markdown 渲染。** 打开应用，首页应显示分类目录及 `Main Articles` 文章列表。点击 `Dopame Offline Guide`，应正常离线显示标题与段落内容且无外部资源加载失败（列表、表格及代码块可在新建或编辑 Markdown 文章中验证）。

2. **全文搜索。** 在搜索框输入 `markdown` 或 `知识库`，点击 `Search`，应返回正文中包含对应关键词的文章及摘要。点击结果可打开文章。

3. **登录及文章增删改。** 点击 `Login` 并使用上述账号登录，通过 `New Article` 创建文章。打开文章，点击 `Actions` → `Edit`，修改正文并保存。重新加载应用后修改仍然存在。点击 `Actions` → `Delete` 删除文章，再次加载后文章不再出现在正常列表中。

4. **分类管理。** 登录后，在 `New Category` 中输入 `迁移测试`，点击 `Create category`。新分类应出现在首页及侧边栏，可在其中创建文章，重新加载应用后分类及文章仍然存在。

## 新功能

- **Markdown 导入与导出。** 方便迁移已有文档及备份知识库。登录后点击 `Import Markdown`，选择 `.md` 文件或粘贴 Markdown 内容，导入后应能正常浏览及搜索。点击文章的 `Actions` → `Export .md` 可导出单篇文章，首页的 `Export Knowledge Base` 可导出整库 JSON 备份。

- **修订历史与回收站。** 防止误修改及误删除。修改并保存文章后，通过 `Actions` → `History` 查看历史版本及逐行差异，点击 `Restore revision` 恢复。删除文章后进入 `Trash`，点击 `Restore`，文章应重新出现在知识库中。

- **标签、目录与 Wiki 反链。** 改进知识组织及文章关联。在文章 Frontmatter 中加入 `Tags: guide, research`，正文添加 `##`、`###` 标题及 `[[what-is-raneto]]` 链接。保存后可通过标签筛选文章、使用自动目录导航，并在被引用文章中查看 `Backlinks`。

- **快捷导航与编辑工具栏。** 提高浏览及编辑效率。按 `Ctrl+K` 或点击 `Quick Open`，可按标题或路径快速搜索并跳转至文章（分类与标签可通过首页目录及 `Tags` 页面浏览）。进入编辑页面，通过工具栏插入标题、粗体、斜体、代码块、链接、任务列表及表格，保存后应正常渲染。

## 总管

- **总管能操作：** 搜索框、登录控件、分类创建、文章创建及编辑按钮均具有明确的语义名称和角色。各分类提供独立的 `Add page in <Category>` 按钮，Markdown 编辑器具有 `textbox` 角色及 `Markdown editor` 名称，保存和错误提示通过语义状态区域反馈。

- **总管能调用：** 在 `acde.config.jsonc` 中声明以下七项功能：

| 功能 | 用途 |
|---|---|
| `list_articles` | 列出文章及分类 |
| `read_article` | 读取文章内容及 Markdown 原文 |
| `search_articles` | 全文搜索文章 |
| `create_article` | 创建文章 |
| `update_article` | 修改文章并保留修订历史 |
| `delete_article` | 将文章移至回收站 |
| `create_category` | 创建分类 |

七项功能均已通过 ACDE 1.2.3 本地 Actions 调用测试。实际总管自然语言调用及审批以官方运行环境为准。

## AI 工具

使用 Codex、Google Antigravity / Gemini 和 OpenMausBot 完成需求分析、应用迁移、功能开发、测试及文档整理。
