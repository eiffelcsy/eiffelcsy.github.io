<script setup lang="ts">
import type { Shot } from '~/work'

const props = defineProps<{ slug: string; title: string; shots: Shot[] }>()
const strip = ref<HTMLElement>()
const dialog = ref<HTMLDialogElement>()
const at = ref(0)
const open = ref(false)
const shot = computed(() => props.shots[at.value]!)

// The picture nearest the middle is the current one, except at the ends, which can never reach the middle.
function follow() {
  if (open.value) return // the enlarged picture is in charge
  const el = strip.value!
  const items = [...el.children] as HTMLElement[]
  if (el.scrollLeft < 8) at.value = 0
  else if (el.scrollLeft > el.scrollWidth - el.clientWidth - 8) at.value = items.length - 1
  else {
    const middle = el.scrollLeft + el.clientWidth / 2
    const away = items.map((i) => Math.abs(i.offsetLeft + i.offsetWidth / 2 - middle))
    at.value = away.indexOf(Math.min(...away))
  }
}
const middle = (i: number) => {
  const el = strip.value!
  const item = el.children[i] as HTMLElement
  return Math.min(Math.max(item.offsetLeft + item.offsetWidth / 2 - el.clientWidth / 2, 0), el.scrollWidth - el.clientWidth)
}
// On the page, go to the next picture that actually moves the strip: several can be in view at once.
function slide(step: 1 | -1) {
  const el = strip.value!
  const stops = props.shots.map((_, i) => middle(i))
  const to = step > 0 ? stops.find((s) => s > el.scrollLeft + 8) : stops.findLast((s) => s < el.scrollLeft - 8)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (to !== undefined) el.scrollTo({ left: to, behavior: calm ? 'instant' : 'smooth' })
}
// Enlarged, go one at a time, and keep the strip behind in step.
function go(step: number) {
  at.value = Math.min(Math.max(at.value + step, 0), props.shots.length - 1)
  strip.value!.scrollTo({ left: middle(at.value), behavior: 'instant' })
}
function enlarge(i: number) {
  at.value = i
  open.value = true
  dialog.value!.showModal()
}
let from = 0
function swipe(e: PointerEvent) {
  if (e.pointerType === 'mouse') return
  const moved = e.clientX - from
  if (Math.abs(moved) > 40) go(moved < 0 ? 1 : -1)
}
</script>

<template>
  <div class="gallery" :class="{ 'gallery--wide': shots.some((s) => s.w > s.h) }">
    <ul ref="strip" class="gallery__strip" tabindex="0" :aria-label="`Pictures of ${title}`" @scroll.passive="follow">
      <li v-for="(s, i) in shots" :key="s.file" :style="{ '--r': s.w / s.h }">
        <button type="button" :aria-label="`Enlarge picture ${i + 1} of ${shots.length}`" @click="enlarge(i)">
          <WorkShot :slug="slug" :shot="s" :eager="i < 2" :style="i === 0 && { viewTransitionName: `shot-${slug}` }" />
        </button>
        <p>{{ s.caption }}</p>
      </li>
    </ul>
    <div class="gallery__bar">
      <span aria-live="polite">{{ at + 1 }} of {{ shots.length }}</span>
      <button class="link" type="button" :disabled="at === 0" @click="slide(-1)">Previous</button>
      <button class="link" type="button" :disabled="at === shots.length - 1" @click="slide(1)">Next</button>
    </div>

    <dialog
      ref="dialog"
      class="viewer"
      :aria-label="`${title}, enlarged`"
      @close="open = false"
      @click="($event.target as HTMLElement).closest('button, img') || dialog!.close()"
      @keydown.left.prevent="go(-1)"
      @keydown.right.prevent="go(1)"
      @pointerdown="from = $event.clientX"
      @pointerup="swipe"
    >
      <template v-if="open">
        <WorkShot :key="shot.file" :slug="slug" :shot="shot" eager />
        <p>{{ shot.caption }}</p>
        <div class="gallery__bar">
          <span aria-live="polite">{{ at + 1 }} of {{ shots.length }}</span>
          <button class="link" type="button" :disabled="at === 0" @click="go(-1)">Previous</button>
          <button class="link" type="button" :disabled="at === shots.length - 1" @click="go(1)">Next</button>
          <button class="link" type="button" autofocus @click="dialog!.close()">Close</button>
        </div>
      </template>
    </dialog>
  </div>
</template>
