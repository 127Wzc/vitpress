import { createContentLoader } from 'vitepress'

export default createContentLoader('**/*.md', {
  includeSrc: true,
  transform(pages) {
    return pages
      .filter(({ frontmatter: meta }) =>
        meta.publish !== false && !meta.hidden && [meta.categories].flat().includes('随笔'))
      .map(({ url, frontmatter: meta, src }) => ({
        url,
        title: meta.title || src?.match(/^#\s+(.+)$/m)?.[1] || '无标题',
        date: meta.date instanceof Date
          ? meta.date.toISOString().slice(0, 10)
          : String(meta.date || '').slice(0, 10).replaceAll('/', '-'),
      }))
      .sort((a, b) => b.date.localeCompare(a.date))
  },
})
