<script setup lang="ts">
import { projects, publications, works } from '~/work'

const slug = useRoute().params.slug
const work = works.find((w) => w.slug === slug)!
if (!work) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const family = work.kind === 'project' ? projects : publications
const next = family[(family.indexOf(work) + 1) % family.length]!

useScrollReveal()
useSeoMeta({ title: `${work.title} · Eiffel Chong`, description: work.line, ogTitle: work.title, ogDescription: work.line })
</script>

<template>
  <main class="piece" :style="work.ground && { '--day': work.ground[0], '--night': work.ground[1] }">
    <header class="piece__head">
      <h1 :class="{ 'is-long': work.title.length > 14 }">{{ work.title }}</h1>
      <p class="piece__line">{{ work.line }}</p>
      <p class="piece__links">
        <a v-for="l in work.links" :key="l.href" class="link link--set" :href="l.href" target="_blank" rel="noopener">{{ l.label }}</a>
        <span v-if="work.status">{{ work.status }}</span>
      </p>
    </header>

    <WorkGallery v-if="work.shots?.length" :slug="work.slug" :title="work.title" :shots="work.shots" />
    <div v-if="work.figure" class="piece__figure"><WorkFigure :slug="work.slug" :figure="work.figure" /></div>

    <div class="piece__body">
      <div class="piece__text">
        <p v-for="p in work.about" :key="p" data-reveal>{{ p }}</p>
      </div>
      <dl class="piece__facts" data-reveal>
        <div v-if="work.fullTitle"><dt>Full title</dt><dd>{{ work.fullTitle }}</dd></div>
        <div><dt>Year</dt><dd>{{ work.year }}</dd></div>
        <div v-for="[k, v] in work.facts" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></div>
        <div v-if="work.shotsNote"><dt>Pictures</dt><dd>{{ work.shotsNote }}</dd></div>
      </dl>
    </div>

    <nav class="piece__next" aria-label="More work">
      <NuxtLink v-if="next !== work" :to="`/work/${next.slug}`"><span>Next</span><strong>{{ next.title }}</strong></NuxtLink>
      <NuxtLink class="link link--set" :to="work.kind === 'project' ? '/#projects' : '/#publications'">All {{ work.kind }}s</NuxtLink>
    </nav>
  </main>
</template>
