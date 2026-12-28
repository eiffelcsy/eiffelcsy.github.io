<script setup lang="ts">
import type { Shot } from '~/work'

// Both versions are in the page and CSS picks one, so the right picture shows before any script runs.
defineProps<{ slug: string; shot: Shot; eager?: boolean }>()
</script>

<template>
  <span class="shot" :class="{ 'shot--pair': shot.dark }" :style="{ '--r': shot.w / shot.h }">
    <img :src="`/work/${slug}/${shot.file}.webp`" :width="shot.w" :height="shot.h" :alt="shot.alt" :loading="eager ? 'eager' : 'lazy'" decoding="async">
    <img v-if="shot.dark" :src="`/work/${slug}/${shot.file}-dark.webp`" :width="shot.w" :height="shot.h" :alt="shot.alt" loading="lazy" decoding="async">
  </span>
</template>
