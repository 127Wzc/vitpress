---
title: 日常随笔
publish: false
sidebar: false
outline: false
author: false
date: false
readingTime: false
lastUpdated: false
---

<script setup>
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { useArticles } from '@blog-state'

const articles = useArticles()
const entries = computed(() => articles.value
  .filter(({ meta }) => !meta.hidden && meta.categories?.includes('日常随笔'))
  .sort((a, b) => b.meta.date.localeCompare(a.meta.date)))
</script>

# 日常随笔

<p v-if="!entries.length">还没写下第一篇随笔。</p>
<ul v-else>
  <li v-for="{ route, meta } in entries" :key="route">
    {{ meta.date.slice(0, 10) }} · <a :href="withBase(route + '.html')">{{ meta.title }}</a>
  </li>
</ul>
