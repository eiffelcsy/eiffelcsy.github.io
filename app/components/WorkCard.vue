<script setup lang="ts">
import type { Work } from '~/work'

const props = defineProps<{ work: Work }>()
const tall = computed(() => !!props.work.shots?.length && props.work.shots[0]!.h > props.work.shots[0]!.w)
const shown = computed(() => props.work.shots?.slice(0, tall.value ? 3 : 1) ?? [])
</script>

<template>
  <NuxtLink class="card" :to="`/work/${work.slug}`" :style="work.ground && { '--day': work.ground[0], '--night': work.ground[1] }">
    <span class="card__stage" :class="{ 'card__stage--tall': tall }">
      <WorkShot
        v-for="(shot, i) in shown"
        :key="shot.file"
        :slug="work.slug"
        :shot="shot"
        :style="i === 0 && { viewTransitionName: `shot-${work.slug}` }"
      />
      <span v-if="!shown.length" class="card__blank" aria-hidden="true">{{ work.title }}</span>
    </span>
    <span class="card__text">
      <h3>{{ work.title }}</h3>
      <span class="card__line">{{ work.line }}</span>
    </span>
  </NuxtLink>
</template>
