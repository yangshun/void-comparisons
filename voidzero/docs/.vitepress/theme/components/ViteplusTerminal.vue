<script setup lang="ts">
// The Vite+ panel: one terminal that runs the whole loop, vp create → dev →
// check → test → build, then starts over. Chips above show which step is
// running, fill up while it runs, like the Vite panel's, and can be clicked. Wording follows the Vite+ docs' transcripts
// (vite-plus/docs/.vitepress/theme/data/terminal-transcripts.ts). It plays
// only while on screen. Without JavaScript or with reduced motion it shows
// the first step complete and does not cycle.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

type Tone = 'base' | 'muted' | 'blue' | 'green'
type Line = Array<[string, Tone?]>
interface Step {
  id: string
  command: string
  lines: Line[]
}

const steps: Step[] = [
  {
    id: 'create',
    command: 'vp create acme-web --template react-ts',
    lines: [
      [['◇ ', 'blue'], ['Scaffolded ', 'muted'], ['acme-web', 'blue'], [' with React + TypeScript', 'muted']],
      [['• ', 'muted'], ['Node ', 'muted'], ['22.15.1', 'blue'], ['  pnpm ', 'muted'], ['10.17.0', 'blue']],
      [['✓ ', 'green'], ['Dependencies installed'], [' in 1.1s', 'muted']],
      [['→ ', 'blue'], ['Next: ', 'muted'], ['cd acme-web && vp dev', 'blue']],
    ],
  },
  {
    id: 'dev',
    command: 'vp dev',
    lines: [
      [['VITE+ ', 'blue'], ['ready in ', 'muted'], ['68ms']],
      [['→ ', 'blue'], ['Local ', 'muted'], ['http://localhost:5173/', 'blue']],
      [['[hmr] ', 'blue'], ['updated ', 'muted'], ['src/App.tsx', 'blue'], [' in 14ms', 'muted']],
    ],
  },
  {
    id: 'check',
    command: 'vp check',
    lines: [
      [['pass: ', 'blue'], ['All 42 files are correctly formatted'], [' (88ms)', 'muted']],
      [['pass: ', 'blue'], ['No lint or type errors'], [' in 42 files', 'muted']],
    ],
  },
  {
    id: 'test',
    command: 'vp test',
    lines: [
      [['RUN ', 'muted'], ['test/button.spec.ts', 'blue'], [' (3 tests)', 'muted']],
      [['✓ ', 'green'], ['12 tests passed'], [' across 4 files', 'muted']],
      [['Duration ', 'muted'], ['312ms', 'blue']],
    ],
  },
  {
    id: 'build',
    command: 'vp build',
    lines: [
      [['Rolldown ', 'blue'], ['building for production', 'muted']],
      [['✓ ', 'green'], ['128 modules transformed']],
      [['dist/assets/index-B6h2Q8.js', 'blue'], ['  46.2 kB', 'muted']],
      [['✓ ', 'green'], ['built in 212ms', 'green']],
    ],
  },
]

const START_MS = 250
const CHAR_MS = 22
const LINE_MS = 260
const HOLD_MS = 1600

const root = ref<HTMLElement>()
const index = ref(0)
const typed = ref(steps[0].command.length)
const shown = ref(steps[0].lines.length)
const step = computed(() => steps[index.value])
const typing = computed(() => typed.value < step.value.command.length)

// The active chip fills from the first typed character to the end of the
// hold. Each wait adds its share, and the fill slides there in the same time,
// so it moves at an even pace. `run` gives each step a new fill element, so it
// starts empty instead of shrinking back from the last one.
const fillMs = (s: Step) => CHAR_MS * s.command.length + LINE_MS * s.lines.length + HOLD_MS
const fill = ref(1)
const fillStep = ref(0)
const run = ref(0)
let spent = 0

let timer: ReturnType<typeof setTimeout> | undefined
let visible = false
let started = false
let reduced = false

function schedule(fn: () => void, ms: number, fills = true) {
  clearTimeout(timer)
  if (fills) {
    spent += ms
    fill.value = Math.min(1, spent / fillMs(step.value))
    fillStep.value = ms
  }
  timer = setTimeout(() => (visible && !document.hidden ? fn() : (timer = undefined)), ms)
}

function tick() {
  const s = step.value
  if (typed.value < s.command.length) {
    typed.value++
    schedule(tick, CHAR_MS)
  } else if (shown.value < s.lines.length) {
    shown.value++
    schedule(tick, LINE_MS)
  } else {
    schedule(() => go((index.value + 1) % steps.length), HOLD_MS)
  }
}

function go(i: number) {
  index.value = i
  typed.value = 0
  shown.value = 0
  run.value++
  spent = 0
  fill.value = 0
  fillStep.value = 0
  if (reduced) {
    typed.value = steps[i].command.length
    shown.value = steps[i].lines.length
    fill.value = 1
    return
  }
  schedule(tick, START_MS, false)
}

// Resume wherever it stopped when it comes back on screen.
function resume() {
  if (reduced || !visible || document.hidden || timer) return
  if (!started) {
    started = true
    go(0)
  } else {
    schedule(tick, 200, false)
  }
}

let observer: IntersectionObserver | undefined
onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduced) {
    typed.value = 0
    shown.value = 0
    fill.value = 0
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio >= 0.4) visible = true
      else if (!entry.isIntersecting) visible = false
      resume()
    },
    { threshold: [0, 0.4] },
  )
  if (root.value) observer.observe(root.value)
  document.addEventListener('visibilitychange', resume)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  observer?.disconnect()
  document.removeEventListener('visibilitychange', resume)
})
</script>

<template>
  <div ref="root" class="vpt">
    <div class="vpt-chips">
      <button
        v-for="(s, i) in steps"
        :key="s.id"
        type="button"
        class="vpt-chip"
        :class="{ 'is-active': i === index }"
        :aria-pressed="i === index"
        @click="go(i)"
      >
        <span
          :key="i === index ? run : -1"
          class="vpt-fill"
          :style="i === index ? { transform: `scaleX(${fill})`, transitionDuration: `${fillStep}ms` } : undefined"
        />
        <span class="vpt-chip-label">{{ s.id }}</span>
      </button>
    </div>
    <div class="vpt-screen" role="img" :aria-label="`Terminal: ${step.command}`">
      <!-- Every step, laid out invisibly in the same cell, so the screen is
           always as tall as the tallest step, wrapping included. -->
      <div v-for="s in steps" :key="s.id" class="vpt-layer vpt-sizer" aria-hidden="true">
        <div class="vpt-line vpt-prompt">$ {{ s.command }}</div>
        <div class="vpt-gap" />
        <div v-for="(line, n) in s.lines" :key="n" class="vpt-line">
          <span v-for="([text], k) in line" :key="k">{{ text }}</span>
        </div>
      </div>
      <div class="vpt-layer">
        <div class="vpt-line vpt-prompt">
          <span class="tone-muted">$ </span>{{ step.command.slice(0, typed) }}<span v-if="typing" class="vpt-caret" />
        </div>
        <div class="vpt-gap" />
        <div
          v-for="(line, n) in step.lines"
          :key="`${step.id}-${n}`"
          class="vpt-line"
          :class="{ 'is-shown': n < shown }"
        >
          <span v-for="([text, tone], k) in line" :key="k" :class="'tone-' + (tone ?? 'base')">{{ text }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vpt {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-family: var(--font-mono);
}
.vpt-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.vpt-chip {
  position: relative;
  overflow: hidden;
  padding: 5px 12px;
  border: 1px solid #ffffff1f;
  border-radius: 999px;
  background: transparent;
  color: #aaa6b2;
  font-size: 13px;
  line-height: 1.2;
  cursor: pointer;
  transition:
    color 0.3s,
    background-color 0.3s,
    border-color 0.3s;
}
.vpt-chip:hover {
  color: #fff;
}
.vpt-chip.is-active {
  border-color: #8c9fff;
  color: #fff;
}
.vpt-fill {
  position: absolute;
  inset: 0;
  background: #8c9fff38;
  transform: scaleX(0);
  transform-origin: left;
  transition-property: transform;
  transition-timing-function: linear;
}
.vpt-chip-label {
  position: relative;
}
.vpt-chip:focus-visible {
  outline: 2px solid #8c9fff;
  outline-offset: 2px;
}
/* Matches the Void panel's terminal: 14px text on 22px lines. */
.vpt-screen {
  display: grid;
  /* Fills the panel's terminal frame when that is taller than the text. */
  flex: 1;
  padding: 1.25em 1.5em;
  border-radius: 8px;
  background: #111;
  color: #fff;
  font-size: 14px;
  font-variant-ligatures: none;
}
.vpt-layer {
  grid-area: 1 / 1;
}
.vpt-sizer {
  visibility: hidden;
}
.vpt-line {
  min-height: 1.5714em;
  line-height: 1.5714em;
  white-space: pre-wrap;
  opacity: 0;
  transform: translateY(4px);
  transition:
    opacity 0.25s ease-out,
    transform 0.25s ease-out;
}
.vpt-line.is-shown,
.vpt-prompt,
.vpt-sizer .vpt-line {
  opacity: 1;
  transform: none;
}
.vpt-prompt {
  font-weight: 700;
}
.vpt-gap {
  height: 0.75em;
}
.vpt-caret {
  display: inline-block;
  width: 0.55em;
  height: 1.05em;
  margin-left: 1px;
  vertical-align: -0.2em;
  background: #cbd2ff;
}
.tone-base {
  color: #fff;
}
.tone-muted {
  color: #aaa6b2;
}
.tone-blue {
  color: #8c9fff;
}
.tone-green {
  color: #22ff73;
}
@media (prefers-reduced-motion: reduce) {
  .vpt-line,
  .vpt-chip {
    transition: none;
  }
}
</style>
