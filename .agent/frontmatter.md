# 首页与文章字段

[维护指南](Agents.md) · [Sugar 首页与文章](https://theme.sugarat.top/config/frontmatter.html) · [VitePress 页面配置](https://vitepress.dev/zh/reference/frontmatter-config)

## 新文章

复制到 Markdown 文件开头。标题或摘要含英文冒号加空格时，把整段用引号包起来。布尔值不要加引号。

```md
---
title: 周末给机器人搬了个家
description: 消息能收能发，定时任务却还在旧机器上跑。
categories: 随笔
date: 2027-01-01
tag: [QQ 机器人, 自托管]
readingTime: true
---

# 周末给机器人搬了个家
```

**随笔**放 `docs/life/`。[列表](../docs/life/entries.data.mts) 扫描全站，按 `categories` 含「随笔」筛选，排除 `hidden: true` 和 `publish: false`，按日期倒序。只填 `tag` 或 `isTimeLine` 不会收录。

**专栏**用下表的栏目名作 `categories`。手动补栏目页链接，子目录有导航页时也一起更新。部分 `index.md` 是正文，如 [Android](../docs/debug/android/index.md)。

| 栏目入口 | 正文常用位置（相对 `docs/`） |
| --- | --- |
| [编程开发](../docs/coding/index.md) | `coding/java/`、`coding/shell/` |
| [人工智能](../docs/ai/index.md) | `ai/prompt/`、`ai/rag/` |
| [数据库](../docs/db/index.md) | `db/mysql/`、`db/postgresql/` |
| [系统运维](../docs/ops/index.md) | `ops/linux/`、`ops/docker/` |
| [逆向分析](../docs/debug/index.md) | `debug/android/`、`debug/miniprogram/` |
| [开发工具](../docs/ops/tools.md) | `ops/git/`、`ops/node/` |
| [自托管](../docs/ops/self-hosting.md) | 就近放，已有案例在 `ai/debug/` |

## 首页卡片与文章信息

下面的写法放在文章顶部的两行 `---` 之间，按需选用。

| 写法 | 作用 |
| --- | --- |
| `title: 迁移笔记` | 首页卡片标题。未填时取正文一级标题，二者可不同 |
| `description: 记录这次遗漏的定时任务。` | 纯文本摘要。未填时主题从去掉标题的正文提取约 100 个字符 |
| `descriptionHTML: '<strong>更新</strong> 补了迁移步骤'` | 优先显示在首页卡片，直接渲染 HTML。只用可信内容，保留纯文本摘要给其他用途 |
| `cover: /logo.png` | 显式指定时，首页和正文顶部都显示。省略时首页尝试提取首图，`cover: false` 禁用封面 |
| `hiddenCover: true` | 只隐藏正文顶部的封面，保留首页缩略图和正文内原有配图 |
| `author: cc` | 覆盖默认署名。`author: false` 隐藏正文作者信息 |
| `date: 2027-01-01` | 也可写 `'2027-01-01 20:00:00'`。省略时主题回退到文件修改时间，随笔列表不会补日期。`date: false` 隐藏正文日期 |
| `readingTime: false` | 隐藏正文的字数和预计阅读时长 |
| `comment: false` | 只关闭本页评论。开启评论还需全站配置评论服务 |
| `categories: 随笔` | 本站栏目名，也可用数组，如 `[随笔, 自托管]`。随笔列表只认这个字段 |
| `tag: [Docker, Linux]`、`tags: [部署]` | 主题把两者与分类合并展示。本站统一用 `tag` 写关键词，避免重复 |

## 隐藏文章时怎么选

以下按本站默认目录推荐模式、已分类为随笔的普通文章说明。

| 单独设置 | 首页主列表 | 随笔列表 | 其他文章的相关推荐 | 首页文章总数 |
| --- | --- | --- | --- | --- |
| `hidden: true` | 隐藏 | 隐藏 | 仍可能出现 | 计入 |
| `recommend: false` | 显示 | 显示 | 排除 | 计入 |
| `publish: false` | 隐藏 | 隐藏 | 排除 | 不计入 |

目录页用 `publish: false`。它会同时设置 `hidden: true` 和 `recommend: false`，首页统计还会单独检查 `publish`。以上设置都保留页面 URL 和手写链接，不能用于保密。已加入精选的文章还需移除 `sticky`。

## 三种排序

| 场景 | 示例 | 顺序 |
| --- | --- | --- |
| 首页主列表置顶 | `top: 1` | 从 1 开始，小的在前 |
| 首页「精选文章」 | `sticky: 10` | 大的在前，本站每组 12 篇 |
| 文章侧栏「相关文章」 | `recommend: 1` | 小的在前，`false` 退出推荐 |

跨目录推荐时，给两篇文章分别写 `recommend: [容器日志, 1]` 和 `recommend: [容器日志, 2]`。主题按共同的推荐关键词关联，末尾数字控制顺序。普通 `tag` 不参与匹配。

只要关联时，两篇都写 `recommend: 容器日志` 即可。随笔页独立按日期排序，不受这三个字段影响。

## 文末按钮

例如给一篇迁移笔记加一段可展开的补充说明。页面配置与全站 `buttonAfterArticle` 合并，同名字段以页面为准。整项填 `false` 可单独关闭。

```yaml
buttonAfterArticle:
  openTitle: 查看迁移清单
  closeTitle: 收起清单
  content: '<p>核对定时任务、挂载目录和服务自启。</p>'
  size: small
  expand: false
```

`size` 可选 `small`、`default`、`large`。`expand` 控制初始展开状态。可选 `icon` 支持 `aliPay`、`wechatPay` 或可信 SVG。`content` 按 HTML 渲染。

## 单页布局

| 字段 | 用法 |
| --- | --- |
| `layout`、`navbar`、`sidebar`、`aside` | 普通文章用默认 `doc`，独立页可用 `page`。后三项设 `false` 分别关闭顶栏、左栏、侧边辅助区 |
| `outline`、`lastUpdated`、`editLink` | 本站大纲默认二、三级。`outline: 2` 只看二级，`false` 关闭。后两项控制更新时间和编辑链接，依赖全站配置 |
| `docMetaInsertSelector`、`docMetaInsertPosition` | 默认在 `h1` 后插入文章信息。可改目标选择器和 `before` / `after` |
| `titleTemplate`、`head`、`pageClass` | `titleTemplate: false` 去掉浏览器标题的站名后缀。`head` 追加头部标签，`pageClass` 给页面加 [CSS 类](styles.md) |

## 首页

改 [docs/index.md](../docs/index.md) 已有的 `blog`。下面示例保留每页 6 篇，调整移动端头像和统计文案，按需合并字段。

```yaml
layout: home
blog:
  name: Warden·Cusp
  pageSize: 6
  avatarMode: card
  minScreenAvatar: false
  analysis:
    articles:
      title: [文章总数, 本月新增, 本周新增]
```

| `blog` 下的字段 | 效果 |
| --- | --- |
| `name`、`motto` | 首页名称和格言 |
| `inspiring`、`inspiringTimeout` | 单条文案或数组。数组可点击切换，本站每 3000 毫秒自动轮换 |
| `pageSize` | 首页主列表每页 6 篇，独立于精选和推荐 |
| `author`、`logo` | 首页作者和头像。优先取页面顶层同名字段，其次是 `blog` 下的值，再回退到主题 `home` 和站点默认值 |
| `avatarMode` | `card` 把头像放进统计卡片，`split` 分开展示 |
| `minScreenAvatar` | 默认在小于 768px 的屏幕显示头部头像。设为 `false` 隐藏，写在首页 `blog` 下 |
| `analysis.articles.title` | 按总文章数、本月、本周的顺序传入三个标题。只改名称，不改统计口径 |

全局 `home.blogInfoCollapsible` 控制信息区折叠，`home.hoverSpin` 调头像悬停旋转。首页标签、友链和推荐参数见[全局配置](plugins.md)。
