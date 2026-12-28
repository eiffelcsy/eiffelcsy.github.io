<script setup lang="ts">
// A very small robot arm standing on the "n", quietly reaching for the cursor.
// It is only a garnish: to retire it, delete this file and its one line in index.vue.
const props = defineProps<{ heading: HTMLElement }>()
const svg = ref<SVGSVGElement>()
const arm = ref('')
const hand = ref('')
const elbow = ref({ x: 50, y: 85 })
const spot = ref<Record<string, string>>()

const BASE = { x: 50, y: 95.5 }
const UPPER = 11
const FORE = 10

let cleanup = () => {}
let alive = true
onUnmounted(() => { alive = false; cleanup() })

onMounted(async () => {
  await document.fonts.load(getComputedStyle(props.heading).font)
  if (!alive) return

  function stand() {
    const style = getComputedStyle(props.heading)
    const word = props.heading.children[1] as HTMLElement
    const ctx = document.createElement('canvas').getContext('2d')!
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    const m = ctx.measureText('n')
    const before = ctx.measureText('Cho').width
    const base = (word.offsetHeight - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent
    spot.value = {
      left: `${props.heading.offsetLeft + word.offsetLeft + before + m.width * 0.62}px`,
      '--foot': `${props.heading.offsetTop + word.offsetTop + base - m.actualBoundingBoxAscent * 0.985}px`,
      fontSize: style.fontSize,
    }
  }
  const watcher = new ResizeObserver(stand)
  watcher.observe(document.documentElement)

  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const pointer = { x: -1, y: -1 }
  const onPointer = (e: PointerEvent) => { pointer.x = e.clientX; pointer.y = e.clientY }
  addEventListener('pointermove', onPointer, { passive: true })

  // Shoulder, elbow, wrist. Angles in radians, each measured from straight on, so all zeros is bolt upright.
  // Every joint has its own top speed (rad/s) and acceleration (rad/s²); nothing else moves the arm.
  const joints = [
    { q: 0.5, v: 0, speed: 2.4, force: 9 },
    { q: 1, v: 0, speed: 3, force: 12 },
    { q: 0, v: 0, speed: 4.5, force: 24 },
  ]
  let side = 1
  let crossing = false
  let raf = 0
  let last = performance.now()

  function move(goal: number[], dt: number) {
    const off = joints.map((j, i) => (crossing ? 0 : goal[i]!) - j.q)
    // While crossing, the joints share one clock so they all pass through upright together.
    const most = Math.max(...off.map(Math.abs))
    joints.forEach((j, i) => {
      const left = Math.abs(off[i]!)
      let want = Math.min(j.speed, Math.sqrt(1.6 * j.force * left), left * 14)
      if (crossing) want = Math.min(2.4, Math.sqrt(1.6 * 9 * most) + 0.9) * (left / (most || 1))
      const push = Math.sign(off[i]!) * want - j.v
      j.v += Math.min(Math.max(push, -j.force * dt), j.force * dt)
      j.q += j.v * dt
    })
    if (crossing && most < 0.16) crossing = false
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min((now - last) / 1000, 0.04)
    last = now
    const b = svg.value?.getBoundingClientRect()
    if (!b || b.bottom < 0 || !b.width || (calm.matches && arm.value)) return
    const s = calm.matches ? 0 : now / 1000
    const unit = b.width / 100
    const seen = pointer.x >= 0
    const dx = seen ? (pointer.x - b.left) / unit - BASE.x : 30 + 10 * Math.sin(s * 0.45)
    const dy = seen ? (pointer.y - b.top) / unit - BASE.y : -34 + 14 * Math.sin(s * 0.7)
    const far = Math.hypot(dx, dy) || 1
    const reach = Math.min(Math.max(far * 0.12 + 9, 11), 19.5)

    // A little slack around the middle, so a cursor straight above does not make it dither.
    if (dx * side < -4) { side = -side; crossing = true }

    const rx = (dx / far) * reach
    const ry = Math.min((dy / far) * reach + 0.5 * Math.sin(s * 1.6), -6)
    const r = Math.min(Math.hypot(rx, ry), UPPER + FORE - 0.2)
    const inner = Math.acos(Math.min(Math.max((UPPER ** 2 + r * r - FORE ** 2) / (2 * UPPER * r), -1), 1))
    const bend = Math.PI - Math.acos(Math.min(Math.max((UPPER ** 2 + FORE ** 2 - r * r) / (2 * UPPER * FORE), -1), 1))
    const shoulder = Math.atan2(rx, -ry) - side * inner
    const fore = shoulder + side * bend
    const look = Math.atan2(dx - rx, ry - dy)
    const wrist = Math.atan2(Math.sin(look - fore), Math.cos(look - fore))
    const goal = [shoulder, side * bend, Math.min(Math.max(wrist, -1.9), 1.9)]

    if (calm.matches) joints.forEach((j, i) => { j.q = goal[i]! })
    else move(goal, dt)

    const [a, e, w] = joints.map((j) => j.q) as [number, number, number]
    elbow.value = { x: BASE.x + UPPER * Math.sin(a), y: BASE.y - UPPER * Math.cos(a) }
    const tip = { x: elbow.value.x + FORE * Math.sin(a + e), y: elbow.value.y - FORE * Math.cos(a + e) }
    const grip = 1.5 + (seen ? 0.9 * Math.min(Math.max((60 - far) / 30, 0), 1) : 0) + 0.3 * Math.sin(s * 0.9)
    arm.value = `M${BASE.x} ${BASE.y}L${elbow.value.x} ${elbow.value.y}L${tip.x} ${tip.y}`
    hand.value = `translate(${tip.x} ${tip.y}) rotate(${((a + e + w) * 180) / Math.PI - 90}) scale(1 ${grip / 1.6})`
  }
  raf = requestAnimationFrame(frame)
  cleanup = () => {
    cancelAnimationFrame(raf)
    watcher.disconnect()
    removeEventListener('pointermove', onPointer)
  }
})
</script>

<template>
  <svg v-show="spot" ref="svg" class="arm" :style="spot" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M46.4 100L47.6 96.4H52.4L53.6 100Z" fill="currentColor" />
    <path :d="arm" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" />
    <circle v-for="(p, i) in [BASE, elbow]" :key="i" :cx="p.x" :cy="p.y" r="1.75" fill="currentColor" />
    <g :transform="hand" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M0 0L1.6 -1.7L4.2 -1.3M0 0L1.6 1.7L4.2 1.3" />
    </g>
  </svg>
</template>
