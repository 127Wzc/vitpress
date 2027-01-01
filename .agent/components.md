# 排版与组件示例

[维护指南](Agents.md) · [Sugar 组件](https://theme.sugarat.top/config/component.html) · [VitePress Markdown](https://vitepress.dev/zh/guide/markdown)

## 选哪种写法

| 场景 | 写法 | 来源 |
| --- | --- | --- |
| 提示、警告、折叠日志 | `::: tip`、`::: warning`、`::: danger`、`::: details` | VitePress |
| 同一操作的多种命令 | `::: code-group`，代码围栏带 `[标题]` | VitePress，主题默认开启 `groupIcon` |
| 切换整段图文 | `::: tabs` 内每段以 `== 标题` 开始 | 默认 `tabs` |
| 任务清单、时间线 | `- [x]`、`::: timeline 日期` | 默认 `taskCheckbox`、`timeline` |
| 项目卡片 | `::: card` | 默认 `productCard` |
| 流程图 | `mermaid` 代码块 | 本站显式启用 `mermaid: true` |

主题开关写在 [blog-theme.ts](../docs/.vitepress/blog-theme.ts)。以上默认扩展可分别设为 `false`，无须重复安装。`timeline` 渲染正文时间线，旧文的 `isTimeLine` 与它无关。

## 代码和长日志

````md
::: code-group
```sh [开发]
pnpm dev
```

```sh [构建后预览]
pnpm build && pnpm serve
```
:::

::: details 查看构建命令
```sh{2}
pnpm build:plugin
pnpm build
```
:::
````

`sh{2}` 高亮第 2 行。需要解释变更时，可在支持注释的语言中用 `// [!code ++]`、`// [!code --]` 或 `// [!code focus]`。展示 Vue 插值时用行内代码或代码块。

## 选项卡和时间线

```md
::: tabs
== 随笔
放在 `docs/life/`，按分类自动收录。
== 专栏
在对应栏目页补上链接。
:::

::: timeline 2027-01-01
- [x] 检查随笔列表
- [ ] 确认手机上的长图能放大
:::
```

## 项目卡片

沿用 [关于我](../docs/about.md) 的结构。每张卡从 `- title:` 开始，多张卡片用单独一行 `----` 分隔。

```md
::: card
- title: Yui Chat
  icon: 💬
  desc: 让 QQ 群机器人听懂日常说法。
  link: https://github.com/127Wzc/yui-chat
  github: https://github.com/127Wzc/yui-chat
  tags: [TypeScript, Vue 3]
  showCreated: false
  showUpdated: false
----
- title: ImgTag
  desc: 用一句话找回照片。
  link: https://github.com/127Wzc/ImgTag
  tags: [Python, Vue 3]
:::
```

`link` 是跳转地址，`github` 用于仓库信息。`showCreated` 和 `showUpdated` 可在单卡覆盖全局 `productCard` 默认值。卡片显示正常但缺日期时，检查开关和 GitHub 请求。

## 流程图

````md
```mermaid
flowchart TD
  A[发布文章] --> B{栏目}
  B -->|随笔| C[按分类收录]
  B -->|专栏| D[补目录链接]
  C --> E[构建并检查入口]
  D --> E
```
````

## 可选功能

- **独立作品页**。主题已注册 `<UserWorksPage />`。要新增作品页，在 Markdown 中设 `layout: page`，正文插入组件，并在主题配置中填 `works.title` 和 `works.list`。每项含 `title`、`description`、`time`，可补 `github`、`cover`、`tags`、`links`。本站暂未配置作品集。
- **数学公式**。本站未开启。需要时安装 `pnpm add -D markdown-it-mathjax3@^4`，在 `config.mts` 已有的 `markdown` 对象中添加 `math: true`，保留原来的 `config(md)`。
