# Sidebar File Editor

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) plugin that lets you **edit workspace files directly in the sidebar** — with syntax highlighting, line numbers, a VSCode-style context menu, and a "send to chat" action.

> 中文说明见 [README.zh.md](README.zh.md).

## Features

- **Edit in the sidebar**: right-click any file in the Files panel → **Edit in editor**. No need to leave Harness or open an external editor.
- **Syntax highlighting**: powered by an embedded [highlight.js](https://highlightjs.org/) (36 languages), with VSCode-like token colors. Language is picked from the file extension with auto-detection fallback.
- **Line numbers**: a synchronized gutter next to the code.
- **VSCode-style context menu**: right-click in the editor for Undo / Redo / Cut / Copy / Paste / Select All, plus the send-to-chat actions. The menu follows DSH light/dark themes.
- **Send to chat** (Copilot-style): select text and right-click → **发送到对话**, or click **发送当前行**. The text lands in the main chat composer as an editable draft; review it and press Enter to send.
- **Save** with the toolbar button or **Ctrl/Cmd+S**. Tab inserts two spaces.
- **Plain-text fallback**: a "纯文本" checkbox disables the highlighting overlay if you ever need a plain editor.

## Install

### From the plugin marketplace

Search for **Sidebar File Editor** in DeepSeek Harness's plugin manager and install it.

### From GitHub

1. Clone this repo into a directory.
2. In DSH, open **Plugins → Add plugin** and select the cloned directory.
3. Restart DeepSeek Harness (client plugins are cached per page session).
4. Right-click a file in the Files panel → **Edit in editor**.

## How it works

The stock sidebar is read-only: its `workspaceFiles` Remote only exposes read operations. This bundle adds:

- a **Host** service (`sidebarFiles/writeText`) using the Typert source-code fallback (no build step, no generated Remote artifact) that calls `ctx.fs.writeText`;
- a **Client** module that registers a `file-editor` sidebar tab type (opened explicitly by the file context menu so the normal read-only preview is never hijacked), and renders a transparent textarea over a highlighted `<pre>` with a line-number gutter;
- integration with the session-scoped `conversation.input` API for send-to-chat.

## License

MIT. Bundled highlight.js is BSD-3-Clause licensed; see [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
