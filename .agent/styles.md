# 样式与布局

[维护指南](Agents.md) · [Sugar 样式配置](https://theme.sugarat.top/config/style.html) · [文章字段](frontmatter.md)

## 先选修改范围

| 需求 | 改哪里 |
| --- | --- |
| 隐藏单篇侧栏、目录或封面 | 文章顶部的 `sidebar`、`outline`、`hiddenCover` |
| 调整一张图片或一个组件 | 在本页写 `<style scoped>`，参考[关于我](../docs/about.md) 的头像 |
| 同类页面复用样式 | 文章设 `pageClass`，在 [style.scss](../docs/.vitepress/theme/style.scss) 用该类限定范围 |
| 改首页背景和全站样式 | `style.scss`，由 [theme/index.ts](../docs/.vitepress/theme/index.ts) 导入 |
| 换主题色、调整深浅色切换 | [blog-theme.ts](../docs/.vitepress/blog-theme.ts) 的 `themeColor`、`darkTransition` |

## 长图在桌面太宽

给这张图单独加一个容器，保留 Markdown 原图链接。容器和图片之间留空行。

```md
<div class="report">

![机器人年度统计](https://pic.559558.xyz/blog/content/2027/01/00a18f877a94bc81a5e29c01267c122d.png)

</div>

<style scoped>
.report {
  width: min(100%, 420px);
  margin: 1.5rem auto;
}
</style>
```

如果整类随笔都要相同的段落行距，在这些页面设 `pageClass: essay`，再把下面的规则放进 `style.scss`。

```scss
.essay .vp-doc p {
  line-height: 1.9;
}
```

## 封面怎么取

| 需求 | 主题配置 |
| --- | --- |
| 只换一篇封面 | 在文章 frontmatter 写 `cover`。未指定时主题从 Markdown 图片和 `<img src>` 中取靠前的一张 |
| 从自定义组件提取封面 | `coverRule: [{ element: 'Photo', attr: 'src' }]` 把该组件加入候选，也可传入接收正文、返回 URL 的函数 |
| 首页卡片使用缩略图 | `imageStyle.coverPreview` 用 `rule` 匹配地址，配 `suffix` 或 `replace` 改写。先确认图床支持对应规则，正文保留原图 |

## 首页和配色

- 背景图在 `.VPHome::before`。本站用 `https://pic.#{$domain}/blog/index_back.jpg`，`$domain` 由 [site.config.ts](../docs/.vitepress/site.config.ts) 注入。遮罩在 `.VPHome` 的径向渐变中调。
- 主题色当前是 `el-blue`。可选 `vp-default`、`vp-green`、`vp-yellow`、`vp-red`、`el-blue`、`el-yellow`、`el-green`、`el-red`。
- 自定义颜色时，先修改 [user-theme.css](../docs/.vitepress/theme/user-theme.css) 中的示例色，再在 `theme/index.ts` 取消对应导入的注释。用 `html[theme]` 和 `html[theme].dark` 分别设置 `--vp-c-brand-1/2/3` 与 `--vp-c-brand-soft`。
- 首页置顶角标用 `.blog-item .pin.pin::before`。改颜色时覆盖 `background-image`，置顶顺序仍由文章 `top` 控制。

预览时检查窄屏和桌面、浅色和深色。单页改动再打开一篇普通文章，确认样式没有外溢。

## Layout 插槽

需要给多篇文章插入同一块内容时，在 [theme/index.ts](../docs/.vitepress/theme/index.ts) 包装现有 `BlogTheme.Layout`。保留主题原有注册逻辑和样式导入。只改一个页面时，直接在 Markdown 里写即可。

| 位置 | 常用插槽 |
| --- | --- |
| 整个站点 | `layout-top`、`layout-bottom` |
| 导航栏、移动端菜单 | `nav-bar-content-after`、`nav-screen-content-after` |
| 首页和独立页 | `home-hero-before`、`home-hero-after`、`page-top`、`page-bottom` |
| 文章与页尾 | `doc-before`、`doc-after`、`doc-footer-before` |
| 侧栏与大纲 | `sidebar-nav-before`、`sidebar-nav-after`、`aside-outline-before`、`aside-outline-after` |

例如只在随笔末尾加返回链接。用 `withBase` 兼容子路径部署，保留主题自己的文末按钮。

```ts
import BlogTheme from '@sugarat/theme'
import { h } from 'vue'
import { useData, withBase } from 'vitepress'
import './style.scss'

export default {
  ...BlogTheme,
  Layout() {
    const { frontmatter } = useData()
    return h(BlogTheme.Layout, null, {
      'doc-after': () => [frontmatter.value.categories].flat().includes('随笔')
        ? h('a', { href: withBase('/life/') }, '返回随笔')
        : null
    })
  }
}
```

更多位置见 [Sugar Layout 插槽](https://theme.sugarat.top/config/slots.html)。升级后对照主题的 `dist/components/BlogApp.vue` 确认插槽位置。
