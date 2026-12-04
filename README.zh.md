# 侧边栏文件编辑器

一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件，让你**直接在侧边栏编辑工作区文件**——带语法高亮、行号、VSCode 风格右键菜单，以及"发送到对话"功能。

## 功能

- **侧边栏编辑**：在文件面板中右键文件 →「在编辑器中打开」，无需离开 Harness 或打开外部编辑器。
- **语法高亮**：内嵌 [highlight.js](https://highlightjs.org/)（36 种语言），VSCode 风格配色。根据扩展名自动选择语言，失败时自动检测。
- **行号**：与代码同步的行号栏。
- **VSCode 风格右键菜单**：编辑器内右键可撤销/重做/剪切/复制/粘贴/全选（带快捷键提示），以及"发送到对话/发送当前行"。菜单跟随 DSH 明暗主题。
- **发送到对话**（Copilot 风格）：选中文本右键 →「发送到对话」，或点「发送当前行」。文本以可编辑草稿的形式进入主对话框，确认后按 Enter 发送。
- **保存**：工具栏按钮或 Ctrl/Cmd+S。Tab 插入两个空格。
- **纯文本回退**：「纯文本」复选框可关闭高亮覆盖层。

## 安装

### 从插件市场

在 DeepSeek Harness 插件管理器中搜索「Sidebar File Editor」并安装。

### 从 GitHub

1. 克隆本仓库到本地目录。
2. 在 DSH 中打开 **插件 → 添加插件**，选择该目录。
3. **重启 DeepSeek Harness**（Client 模块有页面缓存）。
4. 在文件面板右键文件 →「在编辑器中打开」。

## 实现说明

DSH 原生侧边栏是只读的（`workspaceFiles` Remote 只提供读操作）。本插件增加了：

- **Host** 服务 `sidebarFiles/writeText`，使用 Typert 源码标记机制（无需构建、无需生成 Remote 产物），内部调用 `ctx.fs.writeText`；
- **Client** 模块注册 `file-editor` 侧边栏 tab 类型（通过文件右键菜单显式打开，不劫持普通只读预览），渲染透明 textarea + 高亮 `<pre>` + 行号栏；
- 通过会话作用域的 `conversation.input` API 实现"发送到对话"。

## 许可证

MIT。内嵌的 highlight.js 采用 BSD-3-Clause 许可证，见 [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)。
