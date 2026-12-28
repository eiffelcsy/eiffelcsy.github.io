<script setup lang="ts">
import type { Figure } from '~/work'

const props = defineProps<{ slug: string; figure: Figure }>()
const percent = (v: number) => `${Math.round(v * 100)}%`

// Film: starts on the last step so the outcome shows without scripts, and plays once when it comes into view.
const film = props.figure.type === 'film' ? props.figure : null
const step = ref(film ? film.steps - 1 : 0)
const playing = ref(false)
const root = ref<HTMLElement>()
let timer: ReturnType<typeof setInterval> | undefined
function pause() {
  clearInterval(timer)
  playing.value = false
}
function play() {
  pause()
  if (step.value >= film!.steps - 1) step.value = 0
  playing.value = true
  timer = setInterval(() => {
    step.value++
    if (step.value >= film!.steps - 1) pause()
  }, 650)
}
let io: IntersectionObserver | undefined
onMounted(() => {
  if (!film || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  io = new IntersectionObserver(([e]) => {
    if (!e!.isIntersecting) return
    io!.disconnect()
    play()
  }, { threshold: 0.6 })
  io.observe(root.value!)
})
onUnmounted(() => { pause(); io?.disconnect() })

// Lines are drawn in a 100 by 100 box that stretches to fit; labels are HTML so they never stretch.
const x = (i: number, n: number) => (i / (n - 1)) * 100
const y = (v: number, from: number) => (1 - (v - from) / (1 - from)) * 100
const path = (values: number[], from: number) => values.map((v, i) => `${x(i, values.length)},${y(v, from)}`).join(' ')
</script>

<template>
  <figure ref="root" class="figure">
    <p class="figure__title">{{ figure.title }}</p>

    <template v-if="figure.type === 'lines'">
      <div class="lines">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line v-for="g in [1, (1 + figure.from) / 2, figure.from]" :key="g" x1="0" x2="100" :y1="y(g, figure.from)" :y2="y(g, figure.from)" class="lines__grid" />
          <polyline v-for="(s, k) in figure.series" :key="s.name" :class="{ 'is-second': k }" :points="path(s.values, figure.from)" />
        </svg>
        <template v-for="(s, k) in figure.series" :key="s.name">
          <span v-for="(v, i) in s.values" :key="i" class="lines__dot" :class="{ 'is-second': k }" :style="{ left: `${x(i, s.values.length)}%`, top: `${y(v, figure.from)}%` }">
            <b>{{ percent(v) }}</b>
          </span>
          <span class="lines__name" :class="{ 'is-second': k }" :style="{ top: `${y(s.values.at(-1)!, figure.from)}%` }">{{ s.name }}</span>
        </template>
      </div>
      <div class="lines__steps" aria-hidden="true"><span v-for="s in figure.steps" :key="s">{{ s }}</span></div>
      <table class="hidden">
        <caption>{{ figure.title }}</caption>
        <tbody>
          <tr><td /><th v-for="s in figure.steps" :key="s" scope="col">{{ s }}</th></tr>
          <tr v-for="s in figure.series" :key="s.name"><th scope="row">{{ s.name }}</th><td v-for="(v, i) in s.values" :key="i">{{ percent(v) }}</td></tr>
        </tbody>
      </table>
    </template>

    <template v-else-if="figure.type === 'range'">
      <p class="range__key"><span class="range__dot" /> {{ figure.low }} <span class="range__dot is-high" /> {{ figure.high }}</p>
      <table class="range">
        <caption class="hidden">{{ figure.title }}</caption>
        <thead class="hidden"><tr><th scope="col">Task</th><th scope="col">Position from 0 to 1</th><th scope="col">{{ figure.low }}</th><th scope="col">{{ figure.high }}</th></tr></thead>
        <tbody>
          <tr v-for="r in figure.rows" :key="r.name">
            <th scope="row">{{ r.name }} <small>{{ r.metric }}</small></th>
            <td class="range__track" aria-hidden="true">
              <i :style="{ left: `${r.low * 100}%`, width: `${(r.high - r.low) * 100}%` }" />
              <span class="range__dot is-high" :style="{ left: `${r.high * 100}%` }" />
              <span class="range__dot" :style="{ left: `${r.low * 100}%` }" />
            </td>
            <td>{{ r.low.toFixed(2) }}</td>
            <td>{{ r.high.toFixed(2) }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <template v-else>
      <ul class="film">
        <li v-for="(p, i) in figure.panels" :key="p">
          <span
            class="film__frame"
            :style="{
              backgroundImage: `url(/work/${slug}/${figure.file}.webp)`,
              backgroundSize: `${figure.panels.length * 100}% ${figure.steps * 100}%`,
              backgroundPosition: `${(i / (figure.panels.length - 1)) * 100}% ${(step / (figure.steps - 1)) * 100}%`,
            }"
          />
          {{ p }}
        </li>
      </ul>
      <div class="film__bar">
        <button class="link" type="button" @click="playing ? pause() : play()">{{ playing ? 'Pause' : 'Play' }}</button>
        <input v-model.number="step" type="range" min="0" :max="figure.steps - 1" aria-label="Step" @input="pause">
        <span>Step {{ step }} of {{ figure.steps - 1 }}</span>
      </div>
    </template>

    <figcaption>{{ figure.note }}</figcaption>
  </figure>
</template>
