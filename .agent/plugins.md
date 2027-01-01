# 全局配置与插件

[维护指南](Agents.md) · [Sugar 全局配置](https://theme.sugarat.top/config/global.html) · [组件示例](components.md)

[config.mts](../docs/.vitepress/config.mts) 用 `extends: blogTheme` 接入主题。下表的主题字段均写在 [blog-theme.ts](../docs/.vitepress/blog-theme.ts) 的 `getThemeConfig({ … })` 中。**已配置**指仓库显式设置，**默认**指当前主题自动加载，**可选**指本站尚未启用。外部服务是否可用还要看部署环境。

## 首页与文章

首页的三个配置位置容易混淆。`docs/index.md` 里的 `blog` 是首页内容，主题的 `home` 提供全局默认值，`getThemeConfig({ blog: false })` 则退出博客模式，改用 VitePress 的 `hero` 和 `features` 布局。

| 选项 | 本站用法和可调字段 |
| --- | --- |
| `home`、`homeTags` | 首页文案在 [index.md](../docs/index.md)。标签默认显示，可设 `title`、`limit`、`showCount`，`sort: 'desc'` 按出现次数降序 |
| `hotArticle` | 已配置 `pageSize: 12`，读取文章 `sticky`。`title`、`nextText`、`empty` 改精选区文案，`false` 关掉整个区块 |
| `recommend` | 已配置 `style: 'sidebar'`、`showSelf: true`、`nextText: '下一页'`。默认 `mode: 'directory'` 取同目录文章，`'home'` 改用首页顺序 |
| `recommend` 列表 | `pageSize` 控制条数，`pagination` 选 `'pager'` 或 `'next'`。`search`、`showDate`、`showNum` 控制列表内搜索、日期、序号。目录模式可用 `sort: 'filename'` |
| `sidebar` | 折叠开关 `collapsible`、初始折叠 `collapsed`、文案 `collapseText` / `expandText`。旧版放在 `recommend` 的折叠字段已弃用 |
| `article` | `readingTime`、`hiddenCover` 控制全站阅读统计和正文封面，单页可覆盖。`readingTimePosition` 可选 `'inline'`、`'newLine'`、`'top'`，`analyzeTitles` 改统计文案 |
| 文章信息位置（官网称 `docMetaInsert`） | 实际是两个平级字段 `docMetaInsertSelector: 'h1'` 和 `docMetaInsertPosition: 'after'`。也能在单页指定 |
| `author`、`authorList` | 默认作者 Warden·Cusp。有多名作者时用 `authorList` 配置 `nickname`、`des`、`url` |
| `formatShowDate`、`timeZone` | 本站用 `toLocaleDateString()` 显示日期。`timeZone` 可指定主题解析日期的时区偏移，随笔页另有日期处理 |
| `friend`、`footer` | 已配置友链数组和版权。友链项用 `nickname/des/avatar/url`，可改为 `{ list, random, limit, scrollSpeed }`。页脚支持 `message`、`list`、`copyright`、`icpRecord`、`securityRecord` |
| `locales` | 本站单语言，暂未设置。多语言时在 VitePress 配置语言路由，在主题 `locales` 下用相同语言键覆盖作者、精选标题等，可用 `defineLocaleConfig` 约束类型 |

例如要显示热门标签数量并允许折叠侧栏，可向已有配置加入下面两项。保留原有 `recommend`。

```ts
homeTags: { limit: 16, showCount: true, sort: 'desc' },
sidebar: { collapsible: true, collapsed: false },
```

## 插件与服务

| 功能 | 状态 | 设置和检查 |
| --- | --- | --- |
| Pagefind 全文搜索 | 默认 | `search` 可设 `placeholder`、`pageResultCount`、`excludeSelector`、`showDate`。构建后查 `dist/pagefind/`，在预览站搜一段正文。切换其他搜索方案前用 `search: false` 关闭 |
| RSS | 已配置 | `RSS` 注意大小写。`baseUrl` 决定文章域名，`filename`、`limit`、`filter` 控制输出。检查 `docs/.vitepress/dist/feed.rss` 的链接 |
| Giscus | 已配置 | `comment.type: 'giscus'`。`options` 里设置 `repo/repoId`、`category/categoryId`、`mapping`、`inputPosition`。本项目从 `VITE_GISCUS_REPO_ID` 取仓库 ID，`mobileMinify` 在 `comment` 下。单页可设 `comment: false` |
| Artalk | 可选 | 切换评论提供方时用 `comment: { type: 'artalk', options: { site, server } }` |
| 图片预览 | 默认 | `imagePreview` 可调 `selector`、`zoomRatio`、`minScale/maxScale`、`showProgress`、`toolbar`。改完用长图和多图测试 |
| 返回顶部 | 默认 | `backToTop` 可设 `top`、`icon`、`iconSize`、`marginBottom`，或设为 `false`。小屏检查是否挡住评论入口 |
| Live2D | 已配置 | `oml2d` 当前使用兼容字段 `models` 和 `mobileDisplay`。0.5.34 使用 `l2d-widget`，新配置优先用 `model`，可调 `size`、`mobileSize`。改后检查模型资源加载 |
| 提示和公告 | 可选 | `alert` 用 `type/title/description/duration`。`popover` 用 `title/body/duration`，项目已有注释示例，可放文字、图片、按钮 |
| 文末按钮 | 可选 | `buttonAfterArticle` 设置全站默认，单页可覆盖。常用字段见[文章配置](frontmatter.md) |
| 作品展示 | 可选 | `works` 给 `<UserWorksPage />` 提供数据。关于页目前用 `::: card`，两者分别维护 |

## 本站接入点

- **搜索切换**。本站由主题加载 Pagefind。要用 VitePress 内置的 MiniSearch，在主题关闭 Pagefind，再设 `themeConfig.search: { provider: 'local' }`。Algolia 使用 `provider: 'algolia'` 并配置应用与索引。FlexSearch 需另接插件。侧栏的 `recommend.search` 只搜推荐列表。
- **导航与工具箱**。在 [site.config.ts](../docs/.vitepress/site.config.ts) 的 `SERVICES` 定义外链，再在 `config.mts → themeConfig.nav` 引用。新栏目同时检查 `activeMatch`，只发文章无需改顶栏。
- **域名**。`VITE_DOMAIN` 未设置时，RSS 回退到 `clannad.me`，图床和工具箱回退到 `559558.xyz`。迁移域名时分别检查订阅链接、旧图及工具箱。正文里的完整 URL 不随变量变化。
- **Umami**。`config.mts → vite.plugins` 注册[本地插件](../package/vitepress-plugin-umami/src/index.ts)，`apply: 'all'` 覆盖开发与构建。`VITE_UMAMI_WEBSITE_ID` 为空时不注入脚本，`VITE_UMAMI_HOST_URL` 填完整脚本 URL。检查生成 HTML 的 `data-website-id` 与 `src`。可用 `domains` 限定统计域名。
- **Markdown**。扩展 `markdown.config` 时保留 `blogTheme.markdown?.config?.(md)` 和 `markdownReplacements`。用[关于页卡片](../docs/about.md)和[含图床占位符的旧文](../docs/ai/debug/openlist.md)一起验证。
