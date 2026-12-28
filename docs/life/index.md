---
title: 随笔
publish: false
sidebar: false
outline: false
author: false
date: false
readingTime: false
lastUpdated: false
---

<script setup>
import { withBase } from 'vitepress'
import { data as entries } from './entries.data'
</script>

# 随笔

<p v-if="!entries.length">还没写下第一篇随笔。</p>
<ul v-else>
  <li v-for="{ url, date, title } in entries" :key="url">
    <time v-if="date" :datetime="date">{{ date }} · </time><a :href="withBase(url)">{{ title }}</a>
  </li>
</ul>
