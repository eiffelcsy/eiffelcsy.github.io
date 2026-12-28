<script setup lang="ts">
import { projects, publications } from '~/work'

useScrollReveal()
const { night } = useNight()
const heading = ref<HTMLElement | null>(null)

const interests = [
  { name: 'World models', note: 'Imagining what comes next', motion: 'predict' },
  { name: 'Embodied intelligence', note: 'Learning by touch', motion: 'touch' },
  { name: 'Computer vision', note: 'Reading form from light', motion: 'see' },
  { name: 'Trustworthy AI', note: 'Holding steady', motion: 'steady' },
]

// The interest nearest the middle of the screen is the active one; a mouse can pick another.
const active = ref(-1)
const rows = ref<HTMLElement[]>([])
let io: IntersectionObserver | undefined
onMounted(() => {
  io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) active.value = rows.value.indexOf(e.target as HTMLElement)
  }, { rootMargin: '-50% 0px -50% 0px' })
  rows.value.forEach((r) => io!.observe(r))
})
onUnmounted(() => io?.disconnect())
</script>

<template>
  <main id="top">
    <section class="hero">
      <div class="hero__pin">
        <ClientOnly><WorldCanvas v-if="heading" :night="night" :heading="heading" /></ClientOnly>
        <h1 ref="heading" class="name"><span>Eiffel</span>{{ ' ' }}<span>Chong</span></h1>
        <ClientOnly><TinyArm v-if="heading" :heading="heading" /></ClientOnly>
      </div>
    </section>

    <section id="about" class="about">
      <h2 data-reveal>About</h2>
      <p class="statement" data-reveal>
        I am an aspiring AI researcher. I want to build systems that can perceive, reason and act reliably in the
        real world.
      </p>
      <ul class="interests" aria-label="Interests">
        <li
          v-for="(item, i) in interests"
          :key="item.name"
          ref="rows"
          :data-on="active === i"
          data-reveal
          @pointerenter="$event.pointerType === 'mouse' && (active = i)"
        >
          <span class="interests__name" :class="item.motion">{{ item.name }}</span>
          <span class="interests__note">{{ item.note }}</span>
        </li>
      </ul>
      <div class="facts">
        <p data-reveal>
          My focus is on benchmarking world models, AI safety and trustworthy embodied agents.
        </p>
        <p data-reveal>
          I am a final-year undergraduate at Singapore Management University, studying for a
          <a class="link link--set" href="https://computing.smu.edu.sg/bsc-information-systems/curriculum" target="_blank" rel="noopener">Bachelor of Science in Information Systems</a>.
          This website is where I try to make some of my thinking legible, to myself and to anyone else who is curious.
        </p>
      </div>
    </section>

    <section id="projects" class="projects">
      <h2 data-reveal>Projects</h2>
      <ul class="cards">
        <li v-for="work in projects" :key="work.slug" data-reveal><WorkCard :work="work" /></li>
      </ul>
    </section>

    <section id="publications" class="papers">
      <h2 data-reveal>Publications</h2>
      <article v-for="work in publications" :key="work.slug" data-reveal>
        <div class="papers__text">
          <h3><NuxtLink :to="`/work/${work.slug}`">{{ work.title }}</NuxtLink></h3>
          <p>{{ work.line }}</p>
          <p class="papers__status">{{ work.status }}</p>
          <p class="papers__links">
            <NuxtLink class="link link--set" :to="`/work/${work.slug}`" :aria-label="`Read about ${work.title}`">Read more</NuxtLink>
            <a v-for="l in work.links" :key="l.href" class="link link--set" :href="l.href" target="_blank" rel="noopener" :aria-label="`${work.title}: ${l.label}`">{{ l.label }}</a>
          </p>
        </div>
        <WorkFigure v-if="work.figure" :slug="work.slug" :figure="work.figure" />
      </article>
    </section>

    <section id="contact" class="contact">
      <h2 data-reveal>Contact</h2>
      <p class="contact__mail" data-reveal>
        <a class="link" href="mailto:eiffelchongsy@outlook.com">eiffelchongsy@outlook.com</a>
      </p>
      <p class="contact__foot" data-reveal>
        <a class="link link--set" href="https://github.com/eiffelcsy" target="_blank" rel="noopener">GitHub</a>
        <span>Singapore</span>
        <span>© 2026</span>
      </p>
      <div class="contact__world"><WorldCanvas :night="night" /></div>
    </section>
  </main>
</template>
