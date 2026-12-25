# AGENTS.md — 素笺 1:1 还原约束

> 本文件是本仓库的项目级约束，进入仓库后先完整阅读再动手。
> 上层通用协作准则（中文沟通、方案确认、验证、禁止远端操作等）继续有效；本文件只补充**项目特有**且更严格的约束。
> 冲突时优先级：§1 目标 > §2 实测基线 > §9 禁止事项 > 其余章节 > 个人偏好。

---

## 1. 唯一目标与「1:1」判定

本项目的唯一产品目标是 **1:1 还原 https://mdeditor.cn/（素笺）**：功能、UI、logo、按钮、图标、文案、快捷键、动效、数据存储行为全部对齐。

### 1.1 验收口径

「1:1」不是形容词，是可比对的结果。满足以下全部条件才算完成：

1. 同一视口（`1440×900`、`1200×943` 各一次）、同一份文档、同一滚动位置下，两边截图**肉眼无可辨差异**。
2. 目标站有的功能必须存在且可用；目标站没有的功能默认不加。
3. 每个差异都能落到「位置 / 目标站表现 / 本项目表现 / 处理结论」四列，不允许出现「差不多」「风格接近」「后续优化」。
4. 交互层（hover、active、focus、空状态、超长截断、滚动、键盘操作）同样纳入比对，不能只比静态首屏。

### 1.2 不允许的自我评价

- 禁止用「基本一致」「已还原」「符合设计」替代逐项比对。
- 禁止在没有截图或 DOM 证据时声称某处与目标站相同。
- 禁止把「计划做」「只做了 UI 没有行为」写进「已实现」。

---

## 2. 目标站实测基线

以下数值来自对 `https://mdeditor.cn/` 生产页面的实际读取（DOM、`getComputedStyle`、`localStorage`、`manifest`），复核时间 2026-11-27。发现与线上不符时，先复核线上再更新本节，并注明复核时间与方式。

### 2.1 品牌与静态资源

| 项目 | 目标站实际值 |
| --- | --- |
| `<title>` | `素笺 · Markdown 编辑器` |
| `description` | `素笺 —— 所见即所得的 Markdown 编辑器：像 Typora 一样书写，自由如开源。` |
| `theme-color` | `#0a0a0a` |
| favicon | `./favicon.png`，48×48 PNG |
| apple-touch-icon | `./icons/apple-touch-icon.png` |
| PWA manifest | `./manifest.webmanifest` |
| manifest.name / short_name | `素笺 · Markdown 编辑器` / `素笺` |
| manifest.display | `standalone` |
| manifest.background_color / theme_color | `#fafafa` / `#0a0a0a` |
| manifest.lang | `zh-CN` |
| manifest.icons | `icons/icon-192.png`、`icons/icon-512.png`、`icons/maskable-512.png`（maskable） |
| Service Worker | `index.html` 以 `<script id="vite-plugin-pwa:register-sw" src="./registerSW.js">` 加载；`registerSW.js` 在 `load` 时注册 `./sw.js`，`scope: './'` |
| 构建产物路径 | 生产构建所有静态引用使用相对路径（`./assets/...`），不得写死根路径 `/` |

**logo 硬性约束：**

- 必须使用目标站真实 logo 资源（favicon、PWA icons），不得用 emoji、文字或自绘近似图形替代。
- 拿不到原始资源时**停下来问我**，不要用占位图交付，也不要在 `index.html` 继续保留 emoji data-URI。
- 品牌名统一为「素笺」，禁止出现 `Markdown Editor`、`My Editor` 等替代名。

### 2.2 设计令牌（Design Tokens）

目标站用 HSL 三段式变量（`hsl(var(--x))`）配合 Tailwind；本项目 `main.css` 已经是同一套 HSL 变量，禁止退回十六进制颜色变量。

| Token | 浅色 | 深色 |
| --- | --- | --- |
| `--background` | `0 0% 98%` | `0 0% 4%` |
| `--foreground` | `0 0% 4%` | `0 0% 93%` |
| `--card` | `0 0% 98%` | `0 0% 4%` |
| `--popover` | `0 0% 100%` | `0 0% 8%` |
| `--primary` | `0 0% 4%` | `0 0% 93%` |
| `--secondary` | `0 0% 94%` | `0 0% 14%` |
| `--muted` | `0 0% 94%` | `0 0% 12%` |
| `--muted-foreground` | `0 0% 40%` | `0 0% 60%` |
| `--accent` | `0 0% 94%` | `0 0% 14%` |
| `--border` | `0 0% 90%` | `0 0% 16%` |
| `--destructive` | `0 72% 45%` | `0 62% 50%` |
| `--ring` | `0 0% 4%` | `0 0% 93%` |
| `--radius` | `0.5rem` | 同左 |

补充实测：

- 编辑器正文 `#333333`，引用文字 `#777777`，状态栏文字 `#666666`。
- `body` 字体栈：
  `Open Sans, Clear Sans, Helvetica Neue, Helvetica, Arial, PingFang SC, Hiragino Sans GB, Microsoft YaHei, "Segoe UI Emoji", SF Pro, sans-serif`。
- `body` 行高 `1.6`；编辑器正文实测行高 `25.6px`（16px × 1.6）。
- 等宽字体栈：`ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, "Courier New", monospace`。
- 字体文件必须本地自托管，禁止 CDN。Open Sans 需要四个真实文件：`open-sans-v17-latin-ext_latin-regular.woff2`、`open-sans-v17-latin-ext_latin-italic.woff2`、`open-sans-v17-latin-ext_latin-700.woff2`、`open-sans-v17-latin-ext_latin-700italic.woff2`。
- 每个 `@font-face` 必须带目标站相同的 `unicode-range`，`font-display: swap`；`700italic` 声明 `font-style: italic; font-weight: 700`。

**约束：**

- 组件内禁止裸色值（`#333`、`rgb(...)`、`white`、`black`）。新增颜色先加变量，浅/深两套同时给值。
- 禁止用 `!important` 覆盖 token。

### 2.3 版式与尺寸

| 区域 | 目标站实测 |
| --- | --- |
| 顶栏 | 高 `48px`，padding `0 8px`，gap `4px`，下边框 `--border` |
| 侧栏展开 | 宽 `256px`，背景 `rgb(250, 250, 250)`，右边框 `--border` |
| 侧栏收起 | `width: 0`，`overflow: hidden`，`transition: width 200ms ease-out` |
| 底栏 | 高 `32px`，padding `0 16px`，字号 `12px` |
| 编辑区栏宽 | `860px`，主题编辑器可调 `640–920px` |
| 编辑区 padding | `56px 32px 270px` |
| 正文 | `16px` / 行高 `25.6px` |
| H1 | `36px` / `43.2px`，`700`，margin `16px 0`，下边框 `1px solid #eeeeee` |
| H2 | `28px` / `34.3px`，`700`，margin `16px 0`，下边框 `1px solid #eeeeee` |
| 段落 | margin `12.8px`（0.8em） |
| 行内 code | `14.4px`（0.9em），左右 padding `2px` |
| 引用 | padding `0 15px`，左边框 `4px #dfe2e5`，文字 `#777` |
| 列表项 | 行高 `28.8px`（1.8） |
| 侧栏 Tab | 高 `24px`，字号 `12px`，字重 `500`，字距 `1.2px`，padding `4px 10px`，圆角 `6px` |
| 侧栏文档项 | 高约 `50px`，padding `6px 8px 6px 12px`，圆角 `6px` |
| 顶栏按钮 | 桌面 `36×36`，小屏 `32×32`，图标 `17px`，`active:scale-95` |
| 滚动条 | 宽 `8px`，thumb `#80808059`，track 透明 |

### 2.4 顶栏信息架构（顺序不可调整）

从左到右：

1. 展开/收起侧栏（`PanelLeft`）
2. 竖向分隔线（`1px × 16px`）
3. 文档标题（`text-sm font-medium`，超长省略；小屏显示「素笺」）
4. 新建文档
5. 打开 `.md` 文件
6. 保存为 Markdown
7. 导出 HTML
8. 导出 PDF
9. 竖向分隔线
10. 插件与命令
11. 源码模式
12. 主题编辑器
13. WebDAV 同步
14. 图床设置
15. 深色/浅色切换

`title` / `aria-label` 文案必须照抄（含全角括号与 `⌘`）：

| 按钮 | 目标站文案 |
| --- | --- |
| 侧栏 | `展开侧栏` / 收起后对应文案 |
| 打开文件 | `打开 .md 文件（也可直接拖入）` |
| 保存 | `保存为 Markdown（Ctrl/⌘+S）` |
| 导出 PDF | `导出 PDF（通过浏览器打印）` |
| 插件 | `插件与命令` |
| 源码 | `切换到源码模式（Ctrl/⌘+/）` |
| 主题 | `主题编辑器` |
| 云同步 | `WebDAV 同步` |
| 图床 | `图床设置` |
| 明暗 | `切换到深色` / `切换到浅色` |

**按钮规范：**

- 纯图标按钮必须同时有 `title` 与 `aria-label`。
- 图标统一用 `lucide-vue-next`（项目已安装），`stroke-width: 2`；禁止手写 `<svg>` 路径、禁止 emoji 当图标。
- 状态：默认 `text-muted-foreground`；hover `bg-muted text-foreground`；active 缩放 `0.95`；focus-visible 显示 ring；disabled 降透明度且不可点击。
- 当前激活的模式按钮（源码、深色）必须有可持久化的选中态，不能只有 hover。

### 2.5 侧栏

- 两个 Tab：「文档」「大纲」；选中 `bg-muted text-foreground`，未选中 `text-muted-foreground`。
- 右侧两个图标按钮：「新建文件夹」「新建文档」。
- 文档项：标题截断 + 相对时间（`刚刚` / `x 分钟前` / `x 小时前` / 日期）；hover 才出现「更多操作」（`ellipsis`）。
- 大纲：按 H1–H6 缩进，点击必须真正滚动并定位到对应标题。

### 2.6 编辑器内核（已迁移，禁止回退）

目标站实际是 **Milkdown + ProseMirror**：

- 根节点 `.ProseMirror.editor`，`contenteditable="true"`，`role="textbox"`。
- 块级 Markdown 语法以 widget 内联展示（`sujian-markdown-block-syntax`，如标题前的 `# `）。
- 列表由 `milkdown-list-item-block` 包裹，使用自定义 bullet/序号。
- 代码块内部是 **CodeMirror 6**（`.cm-content`，带 `data-language`）。
- 公式用 KaTeX；块级公式带 `LaTeX` 语言选择、`Copy`、`Hide`、`PREVIEW`。
- 表格、任务列表是结构化节点，不是 HTML 字符串往返。

本项目已完成迁移：`src/components/CrepeEditor.vue` 使用 `@milkdown/crepe`，`main.js` 不再注册 Pinia，编辑器根节点同样是 `.ProseMirror`。`docs:index`、`docs:{id}` 已落在 IndexedDB `sujian`。

**结论性约束：**

- 禁止退回 `contenteditable` + `innerHTML` ↔ Markdown 正则互转的旧方案，也不允许用字符串替换给 ProseMirror 打补丁。
- 编辑器行为必须通过 Milkdown 插件、ProseMirror schema / command / keymap 实现；源码模式允许使用 `textarea`，但必须与所见即所得双向同步且不丢失格式。
- 新增节点类型、mark 或编辑命令前，必须先确认目标站存在同样行为；禁止引入目标站没有的编辑器能力。
- Milkdown 主题变量、`.crepe-host` 布局与目标站 CSS 必须逐项对齐；不得用覆盖层“看起来像”替代真实节点结构。

### 2.7 组件级基线

**斜杠菜单**

- 三 Tab：`Text` / `List` / `Advanced`。
- 分组标题大写（如 `TEXT`），项含 `Text`、`Heading 1`–`Heading 6` 等。
- 浮层贴近光标，超高时内部滚动。
- 键盘：↑/↓ 移动、Enter 确认、Esc 关闭。

**浮动工具栏**

- 顺序与 tooltip：`Bold (⌘B)`、`Italic (⌘I)`、`Strikethrough (⌥⌘X)`、`Inline code (⌘E)`、`Inline math`、`Link`；目标站没有「更多」按钮，禁止自行追加。
- 目标站未标注 Inline math 的快捷键，实测前不要凭空写死。

**代码块**

- 右上角：语言下拉（默认如 `typescript`）+ `Copy`。
- 代码区可编辑、可高亮，切换语言后即时变化。
- 禁止内联 `onclick`，必须用 Vue 事件绑定。

**公式**

- 行内 `$...$` 即时渲染。
- 块级公式有源码/预览双模式，并带 `Copy`、`Hide`。
- `$` 与数字或空格相邻时不判定为公式（避免 `$100 和 $200` 误判）。
- 用户明确偏离（2026-11-28，目标站导出产物 DOM/bytes 复核）：线上 HTML/PDF 导出仍保留 `$...$` / `$$...$$` 原文；本项目按用户要求改为 KaTeX 渲染，并将 CSS 与 20 个 woff2 字体内嵌成自包含 HTML，不跟随该处线上缺陷。

**插件与命令**

- 形态是**下拉菜单**，不是网格弹窗。
- 插件区：`专注模式`（淡化光标外内容）、`打字机模式`（光标行居中）、`选中格式工具条`、`插入时间戳`。
- 命令区：`插入当前时间`，快捷键 `Ctrl+Shift+T`。
- 四个开关必须有真实行为，不能只有 UI。

**主题编辑器**

- 标题与说明：`主题编辑器`、`正在定制浅色模式，调整即时生效并自动保存。`（深色模式把「浅色」替换为「深色」）。
- 预设：`纸墨`、`暖纸`、`青野`、`GitHub`。
- 颜色：背景、正文、次要文字、分隔线、浮层表面、强调色。
- 字体选项：`衬线（宋体）`、`无衬线（黑体）`、`楷体`、`等宽`。
- 排版：字号 `14–20px`（默认 `16px`，步长 `0.5`）、行距 `1.5–2.1`（默认 `1.80`，步长 `0.05`）、栏宽 `640–920px`（默认 `860px`，步长 `10`）。
- 关闭控件是 Sheet 右上角 `X` 图标，屏幕阅读器文本为 `Close`；内容区没有额外底部按钮。
- 改动即时生效并自动保存。

**WebDAV**

- 字段：服务器地址、用户名、密码/应用授权码、远程目录、自动同步（每 5 分钟）、`测试连接`、`立即同步`、`保存`。
- 必须保留的事实文案：文档存于 `docs/` 子目录、索引 `meta.json`、冲突以最后修改为准、删除双向同步、凭证明文存 `localStorage`、浏览器直连需 CORS。
- 未真正请求成功时禁止提示「同步成功」。

**状态栏**

- 左：`N 字`、`N 行`、`约 N 分钟读完`。
- 右：`已自动保存 HH:mm:ss`、`所见即所得` / `源码`。
- 字数口径：目标站示例文档为 `499 字 / 57 行`，需能复现同口径（中文按字符计、不含空白）。

### 2.8 快捷键

目标站实际安装了两套 keymap：Milkdown 默认快捷键 + Typora 风格快捷键。下表只列产品可见行为；冲突时 Typora keymap 优先。

| 快捷键 | 行为 | 来源 |
| --- | --- | --- |
| `Ctrl/⌘ + S` | 保存为 `.md` | 顶栏 tooltip |
| `Ctrl/⌘ + /` | 切换源码模式 | 顶栏 tooltip |
| `⌘ + 0` / `Ctrl + Alt + 0` | 转为段落 | Typora keymap |
| `⌘ + 1`…`⌘ + 6` / `Ctrl + Alt + 1`…`6` | 转为 H1–H6 | Typora keymap |
| `Ctrl/⌘ + B` | 加粗 | 浮动工具栏 |
| `Ctrl/⌘ + I` | 斜体 | 浮动工具栏 |
| `⌥ + ⌘ + X` | 删除线 | 浮动工具栏 |
| `Ctrl/⌘ + E` | 行内代码 | 浮动工具栏 |
| `⌘ + Shift + \`` / `Ctrl + Shift + \`` | 行内代码（Typora） | Typora keymap |
| `Alt + Shift + 5` | 删除线（Typora） | Typora keymap |
| `Ctrl/⌘ + K` | 插入/编辑链接 | Typora keymap |
| `⌘ + Shift + I` / `Ctrl + Shift + I` | 插入图片 | Typora keymap |
| `⌘ + Shift + Q` / `Ctrl + Shift + Q` | 引用（再按退出） | Typora keymap |
| `⌘ + Shift + K` / `Ctrl + Shift + K` | 代码块（再按退回段落） | Typora keymap |
| `⌘ + Shift + M` / `Ctrl + Shift + M` | 数学块（`latex` 代码块） | Typora keymap |
| `Ctrl/⌘ + T` | 插入 3×3 表格 | Typora keymap |
| `⌘ + Shift + [` / `Ctrl + Shift + [` | 有序列表 / 在列表间互转 | Typora keymap |
| `⌘ + Shift + ]` / `Ctrl + Shift + ]` | 无序列表 / 在列表间互转 | Typora keymap |
| `Ctrl + Shift + T` | 插入当前时间 | 插件菜单 |
| `Ctrl/⌘ + Z` | 撤销 | 通用约定 |
| `Ctrl/⌘ + Shift + Z` / `Ctrl + Y` | 重做 | 通用约定 |
| `Esc` | 关闭浮层/菜单 | 通用约定 |

要求：

- `Mod` 在 macOS 映射 `⌘`，其他平台映射 `Ctrl`；Typora keymap 中 macOS 与 Windows/Linux 的映射必须分别验证。
- 编辑器内快捷键由 Milkdown/ProseMirror keymap 处理，不能被浏览器默认行为抢先；源码模式与全局快捷键由 `App.vue` 统一兜底。
- 表外快捷键不得自创；目标站默认 keymap 自带的浏览器级光标移动键不属于产品功能，不需要逐项登记。

### 2.9 存储与对外 API

| 项 | 目标站 |
| --- | --- |
| IndexedDB | 数据库名 `sujian`，版本 `1`；object store：`docs`（key = 文档 id，value = Markdown 字符串）、`kv`（key-value） |
| `kv` 键 | `docs:index`（文档元数据数组）、`docs:current`（当前文档 id）、`docs:tombstones`（文档墓碑）、`docs:folders`（文件夹数组）、`docs:folderTombstones`（文件夹墓碑） |
| 侧栏文件夹折叠 | `localStorage["sujian:ui:collapsed"]`，JSON 字符串数组，元素是**折叠的 folder id**；不是侧栏整体开关 |
| 明暗 | `localStorage["sujian:dark"]`，`"0"` / `"1"` |
| 主题 | `localStorage["sujian:theme"]`，见下方结构 |
| 插件开关 | `localStorage["sujian:plugins"]`，对象 `{ [pluginId]: boolean }` |
| 插件私有存储 | `localStorage["sujian:plugin:{pluginId}:{key}"]` |
| 图床 | `localStorage["sujian:imagebed"]`；上传缓存 `localStorage["sujian:imagebed:cache"]`（SHA-256 → URL，最多 500 条） |
| WebDAV | `localStorage["sujian:webdav"]`；最近同步结果 `localStorage["sujian:webdav:last"]` |
| 插件 API | `window.sujian`，当前仅 `registerPlugin` |
| 旧版迁移键 | `sujian:docs:index`、`sujian:docs:current`、`sujian:docs:tombstones`、`sujian:doc`、`sujian:docs:content:{id}`，仅在 IndexedDB 无数据时读取一次并迁移 |

```json
{
  "presetId": "ink",
  "custom": { "light": {}, "dark": {} },
  "typo": {
    "titleFont": "serif",
    "bodyFont": "sans",
    "fontSize": 16,
    "lineHeight": 1.8,
    "contentWidth": 860
  }
}
```

约束：

- 存储键名、结构必须与上表一致；改结构必须做版本升级与迁移。
- 不得把文档、凭据发往第三方。
- `window.sujian` 不自行扩张字段；改 API 先给我契约表。

### 2.10 HTTP 契约（WebDAV）

所有请求：`credentials: 'omit'`；`Authorization: Basic base64(username:password)`（UTF-8 → Base64）；超时 `15000ms`；网络错误与超时文案必须与目标站一致。

| 步骤 | 方法与 URL | 请求头 / Body | 接受状态 |
| --- | --- | --- | --- |
| 测试连接 | `PROPFIND {url}` | `Depth: 0` | `207` / `200` |
| 建目录 | `MKCOL {url}/{dir段}`、再 `MKCOL .../docs` | 无 body | `201/200/204/405` 视为已存在 |
| 读索引 | `GET {url}/{dir}/meta.json` | — | `404` = 远端为空；其他非 2xx 报错 |
| 写索引 | `PUT {url}/{dir}/meta.json` | `Content-Type: text/plain; charset=utf-8`，JSON 2 空格缩进 | `2xx`、`201`、`204` |
| 上传文档 | `PUT {url}/{dir}/docs/{encodeURIComponent(id)}.md` | `text/plain; charset=utf-8` | `2xx`、`201`、`204` |
| 下载文档 | `GET {url}/{dir}/docs/{encodeURIComponent(id)}.md` | — | `404` = 缺内容；非 2xx 报错 |
| 删除文档 | `DELETE {url}/{dir}/docs/{encodeURIComponent(id)}.md` | — | 任意 2xx，`404` 视为已删除 |

`meta.json` 结构（版本 `2`）：

```json
{
  "version": 2,
  "docs": [],
  "tombstones": [{ "id": "", "deletedAt": 0 }],
  "folders": [],
  "folderTombstones": [{ "id": "", "deletedAt": 0 }]
}
```

同步规则：

- 文档按 `updatedAt` 取较大者，相等优先本地；墓碑 `deletedAt >= updatedAt` 时双方删除。
- 仅一侧存在的文档复制到另一侧；远端缺内容文件时记录错误并跳过，不得删除另一侧。
- 已删除文件夹下的文档 `folderId` 置 `null` 后再上传。
- 自动同步间隔 `5 分钟`，仅在 `autoSync && url && username` 时触发，且不得并发。

### 2.11 HTTP 契约（图床）

**SM.MS**

- `POST https://smms.app/api/v2/upload`
- `Authorization: {token}`（原样，不加 `Bearer` / `token ` 前缀）
- `FormData`: `smfile` = 文件，`format` = `json`
- 成功：`{ success: true, data: { url } }`
- 重复图：`code === "image_repeated"`，从 `message` 提取第一个 `https?://` 链接

**七牛**

- 端点按区域选择：`upload.qiniup.com`（华东）、`upload-z1.qiniup.com`（华北）、`upload-z2.qiniup.com`（华南）、`upload-na0.qiniup.com`（北美）、`upload-as0.qiniup.com`（东南亚）
- `POST`，`FormData`: `token`、`key`、`file`
- `key = prefix + SHA-256(file)前16位 + "." + 扩展名`，扩展名映射 `png/jpg/gif/webp/svg`，未知类型回退 `png`
- token：`accessKey + ":" + base64url(HMAC-SHA1(secretKey, base64url(policy))) + ":" + base64url(policy)`
- policy：`{ scope: "bucket:key", deadline: now + 3600 }`
- 成功：HTTP 2xx 且响应含 `key`，最终 URL = `domain 去尾斜杠 + "/" + key`

**图片处理**

- SVG 或 `< 300KB`：直接 data URI。
- 最长边 `> 1600px` 才缩放；未缩放且 `< 1MB` 保留原图。
- 需重编码：PNG 输出 PNG（保留透明），其他输出 JPEG `0.85`。
- 上传失败必须回退内嵌 data URI，不得丢图。

### 2.12 PWA

- `index.html` 必须加载 `./registerSW.js`，脚本 id 为 `vite-plugin-pwa:register-sw`。
- `registerSW.js` 在 `window.load` 后注册 `./sw.js`，`scope: './'`；开发环境也加载该脚本，是否真正接管由浏览器决定。
- `sw.js` 必须对齐 Workbox 产物行为：`self.skipWaiting()`、`clientsClaim()`、`precacheAndRoute()`、`cleanupOutdatedCaches()`。
- precache 必须覆盖：`registerSW.js`、`favicon.png`、`manifest.webmanifest`、`icons/apple-touch-icon.png`、`icons/icon-192.png`、`icons/icon-512.png`、`icons/maskable-512.png`、四个 Open Sans woff2、KaTeX 字体、带 hash 的 JS/CSS 资源。
- 目标站 **不预缓存 `index.html`，也没有 `NavigationRoute` 导航回退**；断网后已打开的页面可继续使用，但直接刷新/新开页面能否加载由浏览器缓存决定，不得自行补导航回退。
- 不得把 WebDAV / 图床第三方请求纳入缓存。

---

## 3. 当前实现事实与差距台账

> 事实基线（2026-11-28 复核）：`src/App.vue` 684 行；`src/components/CrepeEditor.vue` 已接入 Milkdown Crepe 7.23；`src/lib/idb.js` 使用 IndexedDB `sujian` v1；`main.js` 未注册 Pinia；无测试框架；`npm run build` 可通过。

| 项 | 现状 | 状态 |
| --- | --- | --- |
| 编辑内核 | Milkdown Crepe 7.23 + ProseMirror，根节点与目标站相同 | ✅ |
| Typora keymap | 段落/H1–H6/行内代码/删除线/链接/图片/引用/代码块/数学块/表格/列表均已实现 | ✅ |
| 存储 | IndexedDB `sujian` v1，`docs` + `kv`；旧 localStorage 一次性迁移 | ✅ |
| 存储序列化 | Vue Proxy 在写 IndexedDB 前转为 plain object，文档/文件夹索引可刷新持久化 | ✅ |
| 状态管理 | 未使用 Pinia；Vue 原生响应式 + 模块级 store | ✅ |
| 侧栏宽度 | `w-64`（256px），展开/收起保留宽度过渡 | ✅ |
| 编辑区 | 栏宽默认 860px，字号/行高由主题变量控制 | ✅ |
| 顶栏结构 | 15 项顺序已对齐，图标使用 `lucide-vue-next` | ✅ |
| 斜杠菜单 | 三 Tab + 分组 + ↑/↓/Enter/Esc | ✅ |
| 浮动工具栏 | Bold/Italic/Strikethrough/Inline code/Inline math/Link，无「更多」按钮 | ✅ |
| 代码块 | CodeMirror 6 高亮 + 语言切换 + Copy | ✅ |
| CodeMirror 快捷键 | 代码块/数学块内再次按 Typora 快捷键可返回段落或完成模式切换 | ✅ |
| 公式 | KaTeX 行内/块级；块级 `latex` 代码块 + 预览/复制/隐藏 | ✅ |
| HTML/PDF 公式导出 | 行内/块级/`latex` 代码块均渲染为 KaTeX，CSS 与字体全部 data URI 内嵌；目标站未渲染是已记录的用户覆盖项 | ✅ |
| HTML 导出下拉与平台导出 | 顶栏导出改为下拉，保留原始 HTML，并新增「导出今日头条 HTML」「导出微信公众号 HTML」两条导出链路 | ✅ |
| 主题编辑器 | 分为普通样式/今日头条样式/微信样式；支持预设、颜色、4 种字体、字号、行距、栏宽；头条支持段落/代码块跟随主题、字体与间距尺度、Mac 风格、代码高亮主题；微信支持 6 个功能开关与排版细项（主题色、字体、字号、行距、段距、留白、字距、缩进、表格/代码字号与代码行距），全部即时生效并持久化 | ✅ |
| 平台导出预览 | 今日头条/微信导出前提供所见即所得预览，支持 Web/手机视图切换与确认导出 | ✅ |
| WebDAV | 测试连接/建目录/meta.json/docs/*.md/双向删除/5 分钟自动同步 | ✅ |
| 图床 | SM.MS + 七牛 + SHA-256 缓存 + 失败回退内嵌 | ✅ |
| 插件系统 | 下拉菜单 + `window.sujian.registerPlugin` + 插件私有 storage | ✅ |
| 插件行为 | 四个内置开关真实生效并持久化，事件回调保持类实例上下文 | ✅ |
| favicon / manifest / 图标 | 真实资源齐全；manifest 与目标站逐字节一致；引用均为相对路径 | ✅ |
| KaTeX CSS | 本地 `katex/dist/katex.min.css`，字体本地，无 CDN | ✅ |
| PWA 注册 | `index.html` 以 `./registerSW.js` 加载，脚本 id 与目标站一致 | ✅ |
| PWA 缓存 | VitePWA 生成 Workbox `sw.js`，189 项 precache，不含 HTML、无导航回退 | ✅ |
| Open Sans 字体 | 四个 woff2（含 `700italic`）齐全，`@font-face` 与字体栈已落地 | ✅ |
| 删除文档文案 | `删除「{title}」？此操作不可撤销。` 已对齐 | ✅ |
| 删除文件夹文案 | `删除文件夹「{name}」？其中 {n} 篇文档会移回未分组。` 已对齐 | ✅ |
| 删除后选中项 | 非当前文档不切换；当前文档删除切到首项；空列表新建空文档 | ✅ |
| `index.html` | `#root` 挂载；title/meta 与目标站一致；静态路径均为相对路径 | ✅ |
| 构建路径 | `vite.config.js` 设置 `base: './'`，产物引用 `./assets/...` | ✅ |
| 调试输出 | 无 `console.log`；`pluginRegistry.js` 的 `console.error` 与目标 bundle 行为一致，保留 | ✅ |
| 双视口截图 | 2026-11-28 复核 `1440×900`、`1200×943` 的浅/深四态；静态画面无差异，非静态仅为自动保存时刻 | ✅ |

**差距处理规则：**

- 上表状态只能由代码证据变更；改完一项，同一次改动内更新本表。
- 标 ❌ 的项不允许在对外描述中说「已完成」。
- 处理 P0 时先补可复现步骤，再改代码。

---

## 4. 还原工作流（强制）

```mermaid
flowchart LR
  A[读本文件] --> B[线上取基准]
  B --> C[列差异表]
  C --> D[改代码]
  D --> E[双视口截图比对]
  E --> F{还有差异?}
  F -->|是| D
  F -->|否| G[更新差距台账 + 交接]
```

### 4.1 还原类任务（默认）

1. 先用浏览器读取目标站的 DOM、计算样式、文案、`title`/`aria-label`、存储键。
2. 输出差异表（位置 / 目标站 / 本项目 / 结论），再动手。
3. 改完在同一视口、同一滚动位置重新截图比对。
4. 交付时给出「已比对项」和「未对齐项 + 原因」。

**禁止**先写代码再想象目标站长什么样。

### 4.2 高风险任务（先出方案，等确认）

- 修改 IndexedDB `sujian` 的 store / 键 / 值结构，或改变旧数据迁移逻辑。
- 修改 `meta.json` 同步协议、墓碑合并规则。
- 跨 3 个以上文件的改动。
- 新增依赖、替换构建配置、修改对外 API。
- 影响已有用户数据的变更。

编辑内核已经完成 Milkdown/ProseMirror 迁移，不再作为「待迁移项」；但涉及新增 schema 节点、mark、keymap 或替换 Crepe 功能开关的改动，仍按高风险处理。

方案必须含：改动点、关键决策与取舍、影响面、迁移步骤、回滚方式。

### 4.3 Bug 排查

顺序：现象 → 复现步骤 → 根因（定位到文件与行）→ 修复 → 影响面 → 防回归。

- 不靠反复试错改同一处；同一问题最多 3 次，仍失败则停下汇报。
- 不用「加个 `setTimeout`」「再 `nextTick` 一次」掩盖时序问题，先找根因。

### 4.4 交付模板

```
【改动清单】文件 → 核心改动
【对照结果】目标站 vs 本项目（逐项）
【验证方式】命令 / 步骤 / 预期
【验证结果】实际执行输出
【遗留差异】未对齐项 + 原因 + 建议
```

---

## 5. 代码规范

1. 全部 `<script setup>` + Composition API；组件 PascalCase，函数 camelCase，常量 `UPPER_SNAKE_CASE`。
2. 关键逻辑写中文注释，解释「为什么」，不复述代码。
3. 禁止 `console.log` 进入主流程；调试输出在交付前删除。
4. 正式交互禁止用 `prompt()` / `alert()` / `confirm()`，必须换成目标站样式的浮层。唯一例外：删除文档、删除文件夹必须保留目标站原生的 `window.confirm()` 与逐字文案，不得擅自替换成自绘弹窗。
5. 禁止字符串拼 HTML 事件处理器（`onclick=`、`oninput=`）。
6. 新增逻辑优先拆组件，不要继续堆 `App.vue`；当前它已 1100+ 行。
7. 不引入 Pinia store；跨组件继续用 props / emit。
8. 不新增目标站没有的功能、不擅自加依赖、不升级现有依赖版本。

---

## 6. 样式规范

- 所有颜色、尺寸走 `main.css` 变量；新增变量必须浅/深成对。
- 圆角：容器 `8px`，小组件 `6px`，标签 `4px`。
- 过渡：颜色 `150ms`，侧栏宽度 `200ms ease-out`；`prefers-reduced-motion` 下关闭非必要动画。
- 滚动条：宽 `8px`，thumb `--border-secondary`，hover `--text-tertiary`。
- 组件 scoped 样式优先；避免深度选择器；禁止 `!important`。
- 响应式断点与目标站一致（`md` 处切换标题文案与按钮尺寸），不得自定一套。

---

## 7. 数据、安全与隐私

- 编辑器正文必须通过 Milkdown / ProseMirror 节点渲染，禁止把未净化的用户内容直接赋给 `innerHTML`。
- HTML 导出与目标站保持一致：导出的是用户本地、用户自己确认保存的文档，目标站未在导出路径调用 DOMPurify；不要为了「看起来更安全」擅自改变导出内容。仅公式渲染与自包含资源按 2026-11-28 用户明确要求偏离线上现状。若后续要加净化，必须先证明不会破坏目标站支持的 HTML，并单独报备。
- 任何新增的 `v-html`、`srcdoc`、`innerHTML` 写入点都要说明信任边界；第三方内容或 WebDAV 拉取内容不得绕过 Milkdown 直接注入。
- WebDAV / 图床凭证只存本地，日志与错误信息必须脱敏。
- 外部链接加 `rel="noopener noreferrer"`。
- 写盘、网络、剪贴板操作必须有失败分支，用户可见失败必须提示。
- 迁移数据时先备份旧键，迁移成功后不立即删除，保留回滚路径。

---

## 8. 验收清单

### 8.1 每次改动

```bash
npm run build   # 0 error；新增告警需在总结中说明
npm run dev     # 手工核对受影响界面
```

无测试框架，必须提供可复现的手工步骤，并实际执行后贴结果。

### 8.2 UI 任务

- [ ] `1440×900` 截图比对完成
- [ ] `1200×943` 截图比对完成
- [ ] hover / active / focus / disabled 四态核对
- [ ] 空状态、超长标题截断、滚动行为核对
- [ ] 明暗两套主题都核对
- [ ] 图标、文案、tooltip 与目标站逐字一致

### 8.3 交互任务

- [ ] 新建 / 切换 / 重命名 / 删除文档
- [ ] 大纲点击跳转
- [ ] 拖入 `.md` 导入
- [ ] 导出 `.md` / HTML / PDF
- [ ] 源码模式往返不丢格式
- [ ] 撤销 / 重做交叉操作
- [ ] 斜杠菜单键盘操作
- [ ] 代码块语言切换 + Copy
- [ ] 行内 / 块级公式
- [ ] 表格、任务列表往返不变形
- [ ] 刷新、关闭重开不丢字
- [ ] `localStorage` 旧数据可打开

### 8.4 资源任务

- [ ] 无 CDN 依赖
- [ ] favicon / apple-touch-icon / manifest / 192 / 512 / maskable 齐全
- [ ] 已打开页面在断网后可继续使用；不要求目标站没有的「断网刷新/新开即可加载」
- [ ] `sw.js` 为 Workbox 形态，precache 清单由构建生成，不是手写静态清单
- [ ] 生产 `dist/assets/*.css` 中四个 Open Sans 字体路径均可加载

### 8.5 行为验收（必须用本地 mock，不连真实第三方）

- [ ] 删除文档确认框逐字为 `删除「{title}」？此操作不可撤销。`
- [ ] 删除最后一篇文档后，新文档标题为「未命名文档」
- [ ] WebDAV `PROPFIND` / `MKCOL` / `GET` / `PUT` / `DELETE` 的路径、请求头、状态码处理符合 §2.10
- [ ] WebDAV 冲突合并、墓碑删除、孤儿文件夹回落均通过本地 mock 验证
- [ ] SM.MS 与七牛上传请求字段、鉴权头、成功/重复/失败分支通过本地 mock 验证
- [ ] 图床上传失败回退 data URI，图片不丢失
- [ ] `.md`、HTML、PDF 三种导出均实际生成并检查内容；HTML/PDF 公式均已渲染，且不存在外部 KaTeX CSS/字体依赖
- [ ] PWA precache 不含 `index.html`、无导航回退，第三方请求不进入缓存

---

## 9. 禁止事项（项目级）

| 禁止行为 | 说明 |
| --- | --- |
| 编造目标站行为 | 不确定就去线上实测，禁止用「一般编辑器都这样」推断 |
| 假 1:1 | 不得用「基本一致」「风格接近」替代逐项比对 |
| 静默降级 | 没做完就写「已实现」；用假数据、假成功掩盖 |
| 用 emoji 或手绘 SVG 冒充图标/logo | 必须用 `lucide` 图标与真实 logo 资源 |
| 继续用正则补丁维持编辑器 | 内核问题必须按 §2.6 走方案确认 |
| 引入目标站没有的功能 | 包括自创快捷键、自创面板、自创布局 |
| 改无关代码或全文件格式化 | 一次只解决一个问题 |
| 提交密钥、令牌、内网地址 | 包括 WebDAV 凭证、图床密钥 |
| 删除或跳过测试来变绿 | 当前无测试，也不得为此新增「假测试」 |
| 未经确认操作远端环境 | 不 SSH、不连远程 DB、不跑部署脚本、不触发 CI |

---

## 10. 文档维护

- 本文件数值必须写来源：更新时注明「复核时间 + 复核方式（DOM/截图）」。
- 每次改动功能状态，同步更新 §3 差距台账与本节更新日志。
- 发现本文件与代码冲突：以代码事实为准，先修文档，再改代码。

### 更新日志

**2026-11-27**

- 新增 §2 目标站实测基线：品牌资源、HSL token、尺寸、顶栏 15 项顺序与文案、侧栏、编辑器内核、组件字段、快捷键、存储键与 `window.sujian`。
- 复核 PWA：目标站不预缓存 `index.html`、无导航回退；修正 §2.12 与 §8.4/§8.5 验收口径。
- 更新 §3 台账：`#root`、相对路径、manifest、Workbox PWA、Open Sans 四字体、删除文档文案均已完成；`App.vue` 实际 684 行。
- 新增 §3 差距台账，逐项标注当前实现与状态（含 P0：代码块 Copy 失效、公式替换顺序错误、HTML→Markdown 有损）。
- 明确「1:1」验收口径与双视口截图比对流程。
- 修正旧文档与代码不符处：Pinia 已注册未使用、存储仍为 `localStorage`、`dexie`/`lucide` 未使用。
- 修正浮动工具栏描述：目标站没有「更多」按钮。
- 为删除文档/文件夹的 `window.confirm()` 增加唯一例外，禁止用自绘弹窗替换。
- 明确导出 HTML 的安全边界：保持目标站行为，不擅自引入 DOMPurify 改变输出。
- 增加 PWA、字体、WebDAV/图床本地 mock、删除确认与导出验收项。
- 复核编辑器：修复 Vue Proxy 写 IndexedDB、插件事件上下文、CodeMirror 内 Typora 退出、列表父节点检测、括号键编码与链接 tooltip 命令。
- 2026-11-28 使用独立空会话对线上/本地采集四组截图；`1200×943` 浅/深与 `1440×900` 深色像素一致，`1440×900` 浅色仅自动保存时刻不同。
- 2026-11-28 复核目标站 HTML 导出产物：公式仍为原文、无 KaTeX CSS/字体；按用户明确要求，本项目 HTML/PDF 导出改为 KaTeX 自包含产物，并记录为对线上现状的唯一例外。

**2026-11-30**

- 顶栏「导出 HTML」改为下拉菜单，保留原始 HTML 导出，同时新增「导出今日头条 HTML」和「导出微信公众号 HTML」。
- 新增两条导出构建器：今日头条模板复刻 `wenyan.yuzhi.tech` 的 `toutiao_default` 结构样式；微信公众号模板复刻 `markdown.com.cn/wechat` 的内联样式、H2 序号、任务列表符号与外链脚注输出。
- 继续对齐两条平台导出细节：今日头条导出补齐 `hljs` 代码高亮；微信公众号导出补齐代码高亮内联样式与 `[!NOTE]/[!TIP]/[!IMPORTANT]/[!WARNING]/[!CAUTION]` 提示块转换。
- 平台样式配置并入主题编辑器：新增「普通样式 / 今日头条样式 / 微信样式」分区，头条支持多主题切换，微信支持排版风格与代码主题切换并持久化。
- 今日头条/微信导出接入所见即所得预览：导出前可在弹窗切换 Web/手机视图、刷新预览，再确认导出 HTML。
- 扩展平台样式能力：头条新增段落与代码块高级参数（字体、粗细、间距、Mac 样式、代码高亮主题）；微信新增标题序号/标题居中/外链脚注/Mac 代码块/代码行号/横向滚动开关与完整排版参数面板，导出预览与最终 HTML 同步这些配置。

**2026-12-01**

- 主题编辑器视觉密度重排：统一卡片层级、增加留白与标题字号、放大配色按钮及选项按钮、增强功能开关信息层次，提升“普通样式 / 今日头条样式 / 微信样式”面板的可读性与质感（不改动任何导出逻辑与配置结构）。
- 修正导出预览的手机视图：手机 iframe 调整为更接近真实设备的竖向比例，并在预览层注入移动端壳样式覆盖（去除桌面卡片外壳与额外留白），仅影响预览显示，不改变最终导出 HTML 内容。

**2026-12-18**（按用户明确要求重构多平台风格切换体验并创作全新写作与发布功能）

- 统一多平台样式真源（`src/lib/platformStyles.js` + `src/styles/platform.css`）：
  - 彻底修复微信公众号 / 今日头条实时编辑渲染缺陷：修复深色模式下黑字黑底、行内公式黑底、块级公式预览暗灰不可见、CodeMirror 深色代码块沿用浅色语法 token、微信引用左边框被覆盖、微信 H2 自动编号缺失、头条 H1–H6 标题无层级、1440px 视口左右白条割裂及切换风格刷新丢失等问题。
  - 微信扩展至 8 套差异化排版风格（含 `pill` / `ribbon` / `editorial` / `minimal` 标题装饰造型），头条升级 8 套精选预设；新增 390px 手机实时可编辑画布与深色模式下“模拟夜间纸面”切换。
  - 主题编辑器升级为无遮罩停靠式「实时排版工坊」（`top-12 bottom-8`，不遮挡顶栏/底栏与文章正文，预览卡片 + 滑块微调 + 底部一键复制富文本与导出预览）；顶栏新增风格速切胶囊（`纸墨 / 微信 / 头条` + 桌面/手机 + 一键复制富文本）；风格状态持久化至 `sujian:theme`。
  - 新增纯内联富文本剪贴板引擎（`src/lib/clipboard.js`、`buildWechatCopyFragment`、`buildToutiaoCopyFragment`），支持一键复制并直接粘贴到微信公众号与今日头条后台；同步优化导出预览弹窗高度，避免底部操作按钮裁切。
- 创作全新本地优先写作体验：
  - **全局命令面板（`Ctrl/⌘+P`）**：模糊搜索命令、8+8 平台预设、文档与 `#` 大纲标题跳转。
  - **分享长图与小红书卡片工坊**：纯本地 2x Retina Canvas 渲染引擎，支持小红书 3:4 卡片、1:1 金句海报、高清文章长图与 6 套视觉皮肤，一键复制图片或下载 PNG。
  - **中文排版润色与发布前体检仪**：自动盘古空格、标点与标题规范化（智能保护代码块/公式/URL，带逐行 Diff 预览），以及 0–100 发布健康分与信息流卡片模拟。
  - **文档时光机（本地版本历史）**：复用 IndexedDB `sujian` v1 `kv` store（`docs:snapshots:{id}`），自动与手动快照、LCS 行级可视化 Diff、无损恢复与另存为新文档。
  - **写作模板库、查找与替换（`Ctrl/⌘+Shift+F`）、字数目标进度胶囊、禅定无干扰模式、侧栏文档搜索与顶部阅读进度条插件**。
- 实测验收（2026-12-18，`npm run build` + `agent-browser` Chrome `1440×900` / `1200×943` 多态截图实测）：0 构建错误，0 应用运行时控制台报错，刷新持久化与所有新功能均已验证通过。

**2026-12-19**

- 按用户明确要求完成全项目品牌更名为 **素笺（Sujian）**：同步替换页面标题、meta、PWA manifest、README、欢迎文档、模板、分享长图印章、命令面板、存储键前缀（`sujian:*`）、IndexedDB 库名（`sujian`）、全局插件入口（`window.sujian`）与全部 CSS 类/计数器命名。
- 清理历史遗留无用文件与审计产物，接入 `.github/workflows/deploy-pages.yml` 自动部署至 GitHub Pages。

**2026-12-24**

- 按用户明确要求新增 **GitHub 私有仓库纯前端双向同步**（`src/lib/githubSync.js` + `src/components/WebDavDialog.vue` 双 Tab 升级 + `src/App.vue` 手动/5 分钟定时同步 + `src/components/CommandPalette.vue` 快捷入口）：
  - 存储键 `sujian:github`、`sujian:github:last`、`sujian:sync:tab`，复用既有 `meta.json` v2 与 `docs/<id>.md` 结构及墓碑合并规则，完整保留既有 WebDAV 同步能力。
  - 界面固定展示隐私与免责声明（明确说明本站不保留任何数据、须自行创建 GitHub 私有仓库、若使用公开仓库导致数据泄露本站概不负责），并内置 3 步私有仓库与 Fine-grained Token 配置指引。
  - 测试连接与同步前主动检测 `repo.private` 与写入权限，检测到公开仓库时展示高风险警告并默认拦截同步（除非用户显式勾选风险自担确认项）。

**2026-12-25**

- 增强 GitHub 私有仓库同步体验（`src/lib/githubSync.js`、`src/lib/documentStore.js`、`src/App.vue`、`src/components/WebDavDialog.vue`）：
  - 文件夹与文档按真实目录和可读标题名 1:1 同步至 GitHub（如 `sujian/写字板/写字板.md`、`sujian/欢迎来到素笺.md`），空文件夹以 `.gitkeep` 占位并在放入文档或删除/重命名时自动清理；已有旧版 `docs/<id>.md` 文件会在下次同步时自动无损迁移并删除旧路径。
  - 通过单次 `GET /git/trees/{branch}?recursive=1` 自动扫描仓库同步目录下用户手动创建的 `.md` / `.markdown` 文件与文件夹，支持与原路径双向同步（含网页端直接修改后的 SHA 变更检测、本地修改回写原路径与同步删除）。
  - `renameDocument` 同步更新 `updatedAt`，拉取到新文档后自动展开左侧文档栏，新增 `404` 权限自动诊断并更新弹窗配置指引。
