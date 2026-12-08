<script setup lang="ts">
// The Vite panel: a terminal that loops through `vite` (the dev server starts
// and three hot updates land, each flashing) and then `vite build`, fading
// between the two. It starts once 40% of it is on screen and pauses off
// screen. Without JavaScript, and with reduced motion, it shows the dev server
// with its three updates.
import { onBeforeUnmount, onMounted, ref } from 'vue'

type Tone = 'base' | 'grey' | 'dim' | 'purple' | 'cyan' | 'green'
type Line = Array<[string, Tone?]>

const hmr = (time: string, file: string): Line => [
  [time, 'dim'],
  [' [vite]', 'cyan'],
  [' (client)', 'dim'],
  [' hmr update '],
  [file, 'grey'],
]
// `null` is a blank line. Short paths keep the widest line at 51 characters.
const dev: Array<Line | null> = [
  [['$ ', 'grey'], ['vite']],
  null,
  [['VITE', 'purple'], [' v8.4.1', 'purple'], [' ready in ', 'grey'], ['159'], [' ms', 'grey']],
  null,
  [['➜', 'purple'], ['  Local:   '], ['http://localhost:5173/', 'cyan']],
  [['➜', 'dim'], ['  Network: use --host to expose', 'grey']],
  null,
  hmr('11:20:35', '/src/App.tsx'),
  hmr('11:20:38', '/src/Nav.tsx'),
  hmr('11:20:42', '/src/index.css'),
]
const build: Array<Line | null> = [
  [['$ ', 'grey'], ['vite build']],
  null,
  [['vite v8.4.1 ', 'purple'], ['building for production...', 'grey']],
  [['✓ ', 'green'], ['142 modules transformed.']],
  [['dist/index.html', 'dim'], ['                0.46 kB', 'grey'], [' │ gzip:  0.30 kB', 'dim']],
  [['dist/assets/', 'dim'], ['index-Bx2a9.css', 'purple'], ['    4.12 kB', 'grey'], [' │ gzip:  1.38 kB', 'dim']],
  [['dist/assets/', 'dim'], ['index-D9h2kL.js', 'cyan'], ['   38.42 kB', 'grey'], [' │ gzip: 13.85 kB', 'dim']],
  [['✓ built in 428ms', 'green']],
]
const firstUpdate = dev.length - 3
const phases = [
  { name: 'dev', lines: dev },
  { name: 'build', lines: build },
] as const

// Which phase is in front, and how many lines of each are showing.
const phase = ref<'dev' | 'build'>('dev')
const shown = ref({ dev: dev.length, build: 0 })

// Each step waits `ms`, then changes the scene. The script loops.
const script: Array<[number, () => void]> = [
  [0, () => ((phase.value = 'dev'), (shown.value = { dev: 1, build: 0 }))],
  [500, () => (shown.value.dev = firstUpdate)],
  [1300, () => shown.value.dev++],
  [1300, () => shown.value.dev++],
  [1300, () => shown.value.dev++],
  [2000, () => (phase.value = 'build')],
  [500, () => (shown.value.build = 1)],
  [600, () => (shown.value.build = 3)],
  [350, () => (shown.value.build = 4)],
  [200, () => shown.value.build++],
  [120, () => shown.value.build++],
  [120, () => shown.value.build++],
  [250, () => shown.value.build++],
  [3000, () => (phase.value = 'dev')],
  [500, () => {}],
]

const root = ref<HTMLElement>()
let step = 0
let timer: ReturnType<typeof setTimeout> | undefined
let visible = false
let observer: IntersectionObserver | undefined

function schedule() {
  clearTimeout(timer)
  if (!visible || document.hidden) return
  const [ms, run] = script[step]
  timer = setTimeout(() => {
    run()
    step = (step + 1) % script.length
    schedule()
  }, ms)
}

onMounted(() => {
  if (!root.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  shown.value.dev = 0
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio >= 0.4) visible = true
      else if (!entry.isIntersecting) visible = false
      schedule()
    },
    { threshold: [0, 0.4] },
  )
  observer.observe(root.value)
  document.addEventListener('visibilitychange', schedule)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  observer?.disconnect()
  document.removeEventListener('visibilitychange', schedule)
})
</script>

<template>
  <div
    ref="root"
    class="vite-dev"
    role="img"
    aria-label="Terminal: the Vite dev server is ready in 159 ms and applies hot module updates, then vite build bundles the app for production in 428ms."
  >
    <!-- Both phases share one grid cell, so the terminal is the size of the
         larger one throughout. Lines not shown yet keep their space. -->
    <div class="vite-screen">
      <div
        v-for="{ name, lines } in phases"
        :key="name"
        class="vite-phase"
        :class="{ 'is-front': phase === name }"
      >
        <div
          v-for="(line, i) in lines"
          :key="i"
          class="vite-line"
          :class="{ 'is-shown': i < shown[name], 'is-hmr': name === 'dev' && i >= firstUpdate }"
        >
          <template v-if="line"
            ><span v-for="([text, tone], j) in line" :key="j" :class="'tone-' + (tone ?? 'base')">{{
              text
            }}</span></template
          >
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vite-dev {
  container-type: inline-size;
}
.vite-screen {
  display: grid;
  overflow: hidden;
  border-radius: 4px;
  background: #14121a;
  color: #f4f3ec;
  font-family: var(--font-mono);
  /* 14px, as in the Void terminal, unless the widest line (51 characters of
     0.62em, plus 3em of padding) needs it smaller. */
  font-size: min(14px, 100cqw / 35);
  line-height: 1.5714;
  padding: 1.5em;
  white-space: pre;
}
.vite-phase {
  grid-area: 1 / 1;
  opacity: 0;
  transition: opacity 0.45s ease-out;
}
.vite-phase.is-front {
  opacity: 1;
}
.vite-line {
  min-height: 1.5714em;
  margin: 0 -0.4em;
  padding: 0 0.4em;
  border-radius: 3px;
  opacity: 0;
  transform: translateY(0.3em);
  transition:
    opacity 0.3s ease-out,
    transform 0.3s ease-out;
}
.vite-line.is-shown {
  opacity: 1;
  transform: none;
}
.vite-line.is-hmr.is-shown {
  animation: hmr-flash 1.2s ease-out;
}
@keyframes hmr-flash {
  from {
    background: #c880ff40;
  }
  to {
    background: transparent;
  }
}
.tone-grey {
  color: #f4f3ec80;
}
.tone-dim {
  color: #f4f3ec59;
}
.tone-purple {
  color: #c880ff;
}
.tone-cyan {
  color: #56c2c9;
}
.tone-green {
  color: #22ff73;
}
@media (prefers-reduced-motion: reduce) {
  .vite-screen * {
    transition: none !important;
    animation: none !important;
  }
}
</style>
