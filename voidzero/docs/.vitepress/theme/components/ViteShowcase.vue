<script setup lang="ts">
// The homepage's Vite panel: four demos in turn, each named by a pill, like the
// Vite+ panel's, that fills up while it plays. Clicking a pill jumps to it.
// 1. Dev server (ViteDevServer.vue): `vite`, three hot updates, then `vite build`.
// 2. Hot update (ViteHotUpdate.vue): a saved edit lands without losing state.
// 3. On demand (ViteOnDemand.vue): modules are requested as the page needs them.
// 4. Any framework (ViteCreate.vue): `npm create vite@latest`. It shows two of
//    its four picks per turn, so a turn stays short: Vue and React, then Svelte
//    and Angular the next turn.
// The demos share one grid cell, so the panel is the height of the tallest and
// never jumps. The clock runs while 40% of the panel is on screen. With reduced
// motion, nothing advances and each tab shows its demo's finished state.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import ViteCreate from './ViteCreate.vue'
import ViteDevServer from './ViteDevServer.vue'
import ViteHotUpdate from './ViteHotUpdate.vue'
import ViteOnDemand from './ViteOnDemand.vue'
import { CREATE_DURATION, CREATE_SPLIT, HMR, NET } from './viteDemos'

const tabs = ['Dev server', 'Hot update', 'On demand', 'Any framework']
// ViteDevServer runs its own script: the dev server and three updates, then the
// build, held for 3s. The panel moves on just before it fades back.
const DEV_DURATION = 11.3

const active = ref(0)
const elapsed = ref(0)
const turn = ref(0)
// A new key restarts ViteDevServer's script each time its tab comes round.
const devKey = ref(0)
const still = ref(false)

const createWindow = computed(() => (turn.value % 2 === 0 ? [0, CREATE_SPLIT] : [CREATE_SPLIT, CREATE_DURATION]))
const durations = computed(() => [
  DEV_DURATION,
  HMR.duration,
  NET.duration,
  createWindow.value[1] - createWindow.value[0],
])
// With reduced motion the chosen pill stays full.
const progress = computed(() => (still.value ? 1 : Math.min(1, elapsed.value / durations.value[active.value])))
// Each demo's time: the clock for the one in front, its end with reduced motion.
const timeFor = (i: number) => (still.value ? durations.value[i] - 0.01 : i === active.value ? elapsed.value : 0)
const createTime = computed(() => createWindow.value[0] + timeFor(3))

function show(i: number) {
  if (i === 0) devKey.value++
  active.value = i
  elapsed.value = 0
}

const root = ref<HTMLElement>()
let frame = 0
let last = 0
let visible = false
let observer: IntersectionObserver | undefined

function tick(time: number) {
  elapsed.value += Math.min(0.1, (time - last) / 1000)
  last = time
  if (elapsed.value >= durations.value[active.value]) {
    const next = (active.value + 1) % tabs.length
    if (next === 0) turn.value++
    show(next)
  }
  frame = requestAnimationFrame(tick)
}

function sync() {
  cancelAnimationFrame(frame)
  if (!visible || document.hidden) return
  last = performance.now()
  frame = requestAnimationFrame(tick)
}

onMounted(() => {
  if (!root.value) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    still.value = true
    return
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.intersectionRatio >= 0.4) visible = true
      else if (!entry.isIntersecting) visible = false
      sync()
    },
    { threshold: [0, 0.4] },
  )
  observer.observe(root.value)
  document.addEventListener('visibilitychange', sync)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  document.removeEventListener('visibilitychange', sync)
})
</script>

<template>
  <div ref="root" class="showcase">
    <div class="pills" role="tablist" aria-label="Vite demos">
      <button
        v-for="(tab, i) in tabs"
        :key="tab"
        type="button"
        role="tab"
        class="pill"
        :class="{ active: i === active }"
        :aria-selected="i === active"
        @click="show(i)"
      >
        <span class="fill" :style="{ transform: `scaleX(${i === active ? progress : 0})` }" />
        <span class="label">{{ tab }}</span>
      </button>
    </div>
    <div class="stack">
      <div class="layer" :class="{ front: active === 0 }" :aria-hidden="active !== 0" :inert="active !== 0 || undefined">
        <ViteDevServer :key="devKey" />
      </div>
      <div class="layer" :class="{ front: active === 1 }" :aria-hidden="active !== 1" :inert="active !== 1 || undefined">
        <ViteHotUpdate :time="timeFor(1)" />
      </div>
      <div class="layer" :class="{ front: active === 2 }" :aria-hidden="active !== 2" :inert="active !== 2 || undefined">
        <ViteOnDemand :time="timeFor(2)" />
      </div>
      <div class="layer" :class="{ front: active === 3 }" :aria-hidden="active !== 3" :inert="active !== 3 || undefined">
        <ViteCreate :time="createTime" />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Laid out like the Vite+ panel: pills on the frame, the screen below. */
.showcase {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
/* The Vite+ pills, at 13px when the four fit on one line and smaller when they
   don't: the labels are 23em wide in Inter, plus 0.92em of padding a side,
   three 0.46em gaps, 8px of borders and a little slack. */
.pills {
  display: flex;
  gap: 0.46em;
  font-size: min(13px, (100cqw - 8px) / 32.4);
}
.pill {
  position: relative;
  overflow: hidden;
  padding: 0.385em 0.92em;
  border: 1px solid #ffffff1f;
  border-radius: 999px;
  background: transparent;
  color: #aaa6b2;
  /* Inter, like the panel's other buttons. `--font-sans` is APK Protocol on
     marketing pages, so the font is inherited from the body instead. */
  font-family: inherit;
  font-size: inherit;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition:
    color 0.3s,
    border-color 0.3s;
}
.pill:hover,
.pill.active {
  color: #fff;
}
.pill.active {
  border-color: #c880ff;
}
.pill:focus-visible {
  outline: 2px solid #c880ff;
  outline-offset: 2px;
}
/* Fills the pill from the left while its demo plays. */
.fill {
  position: absolute;
  inset: 0;
  background: #c880ff38;
  transform-origin: left;
}
.label {
  position: relative;
}
/* The screen: the demos share one grid cell. It fills the panel's frame when
   that is taller than the demos. */
.stack {
  display: grid;
  flex: 1;
  overflow: hidden;
  border-radius: 8px;
  background: #14121a;
}
.layer {
  grid-area: 1 / 1;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.45s ease-out;
}
.layer.front {
  opacity: 1;
  pointer-events: auto;
}
@media (prefers-reduced-motion: reduce) {
  .layer {
    transition: none;
  }
}
</style>
