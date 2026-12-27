<script setup>
import { computed } from 'vue'
import { useRouter } from 'vitepress'
import { useActiveTag, useArticles, useCurrentPageNum } from '@blog-state'

const router = useRouter()
const activeTag = useActiveTag()
const page = useCurrentPageNum()
const articles = useArticles()
const categories = ['', '技术笔记', 'AI 探索', '日常随笔']
const empty = computed(() => activeTag.value.label &&
  !articles.value.some(({ meta }) => !meta.hidden && meta.tag?.includes(activeTag.value.label)))

function select(label) {
  activeTag.value = { label, type: '' }
  page.value = 1
  router.go(router.route.path + (label ? '?tag=' + encodeURIComponent(label) : ''))
}
</script>

<template>
  <Teleport to=".VPHome .blog-list-wrapper">
    <div class="home-categories" data-pagefind-ignore="all">
      <nav aria-label="文章分类">
        <button v-for="label in categories" :key="label" type="button"
          :aria-pressed="activeTag.label === label" @click="select(label)">
          {{ label || '全部文章' }}
        </button>
      </nav>
      <p v-if="empty" role="status">这里还没有文章。</p>
    </div>
  </Teleport>
</template>

<style scoped>
:global(.VPHome .blog-list-wrapper) {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
:global(.VPHome .el-pagination-wrapper:has(.sugar-pager li:only-child)) {
  display: none;
}
.home-categories {
  order: -1;
  margin-bottom: 16px;
  padding: 4px;
  border-radius: 6px;
  background: rgba(var(--bg-gradient));
  box-shadow: var(--box-shadow);
}
nav {
  display: flex;
  gap: 4px;
}
button {
  padding: 0 16px;
  line-height: 38px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
}
button:hover {
  color: var(--vp-c-brand-1);
}
button[aria-pressed="true"] {
  background: var(--vp-c-bg-elv);
  box-shadow: inset 0 -2px var(--vp-c-brand-1);
  font-weight: 600;
}
p {
  padding: 36px 0;
  text-align: center;
  color: var(--vp-c-text-2);
}
@media (max-width: 540px) {
  button {
    flex: 1;
    padding: 0;
    font-size: 13px;
  }
}
</style>
