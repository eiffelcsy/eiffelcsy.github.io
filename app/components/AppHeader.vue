<script setup lang="ts">
const { night, toggle } = useNight()
const route = useRoute()
</script>

<template>
  <header class="header">
    <nav aria-label="Primary">
      <NuxtLink v-if="route.path !== '/'" class="link" to="/">Eiffel Chong</NuxtLink>
      <NuxtLink v-else class="link" to="/#about">About</NuxtLink>
      <NuxtLink class="link" to="/#projects">Projects</NuxtLink>
      <NuxtLink class="link" to="/#publications">Publications</NuxtLink>
      <NuxtLink v-if="route.path === '/'" class="link" to="/#contact">Contact</NuxtLink>
      <button class="link" type="button" :aria-label="night ? 'Switch to day' : 'Switch to night'" @click="toggle">
        {{ night ? 'Day' : 'Night' }}
      </button>
    </nav>
  </header>
</template>
