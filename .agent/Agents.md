# 博客维护指南

本站用 VitePress 1.6.4 和 `@sugarat/theme` 0.5.34。按任务查一页，动手前对照仓库现有写法。

| 要做什么 | 看哪里 |
| --- | --- |
| 写随笔、发专栏、改摘要、封面或排序 | [首页与文章字段](frontmatter.md) |
| 改导航、推荐、搜索、评论、订阅或统计 | [全局配置与插件](plugins.md) |
| 写卡片、选项卡、时间线、流程图或作品页 | [排版与组件示例](components.md) |
| 换配色、改背景、调整单页样式或插入全站组件 | [样式与 Layout 插槽](styles.md) |

## 写作约定

- 随笔用第一人称，挑具体的事写，保留作者口吻。技术文讲清问题、做法和验证结果。
- 图床原链接直接写成 `![说明](原图地址)`。只改排版时保留原意、发布日期和路径。
- 随笔按分类自动收录，专栏手动补目录。局部需求优先用单页配置。

## 本地检查

按 [README](../README.md) 启动。改完站点内容或配置，运行 `pnpm build`，再用 `pnpm serve` 检查文章和栏目入口。改过本地 Umami 插件时用 `pnpm build:all`。

升级后用 `pnpm list vitepress @sugarat/theme --depth 0` 核对版本。主题字段查 `node_modules/@sugarat/theme/node.d.ts`，默认插件查同目录 `node.mjs`。
