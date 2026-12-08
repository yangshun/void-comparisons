<script setup lang="ts">
// /vite: the homepage's Vite panel, which plays four demos in turn
// (ViteShowcase.vue), then each demo on its own, looping on one shared clock.
// Code, file names, request names and timings are examples, and the page says
// so. create-vite's prompts and options are copied from its source (see
// viteDemos.ts).
import { onBeforeUnmount, onMounted, ref } from 'vue'
import ViteCreate from './ViteCreate.vue'
import ViteDevServer from './ViteDevServer.vue'
import ViteHotUpdate from './ViteHotUpdate.vue'
import ViteOnDemand from './ViteOnDemand.vue'
import VitePanel from './VitePanel.vue'
import ViteShowcase from './ViteShowcase.vue'
import { CREATE_DURATION, HMR, NET } from './viteDemos'

// One clock, in seconds since the page mounted, shared by every demo.
const now = ref(0)
let frame = 0
onMounted(() => {
  const start = performance.now()
  const tick = (time: number) => {
    now.value = (time - start) / 1000
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

// A demo's time in its loop, and whether it is fading out before it restarts.
const loop = (duration: number) => now.value % duration
const ending = (duration: number) => loop(duration) > duration - 0.6
</script>

<template>
  <div class="ideas">
    <header class="ideas-header">
      <p class="eyebrow">Vite panel</p>
      <h1>Ways to show Vite</h1>
      <p class="lede">
        Each demo shows something Vite does while you build an app.
        Code, file names, requests and timings are examples. create-vite's prompts and options are copied from its source
        (create-vite 9.4).
      </p>
    </header>

    <section class="idea">
      <div class="idea-text">
        <h2>1. All four in turn</h2>
        <p>The four demos below play in turn. Each pill fills up while its demo plays, then the next one starts. Click a pill to jump to it.</p>
      </div>
      <VitePanel><ViteShowcase /></VitePanel>
    </section>

    <section class="idea">
      <div class="idea-text">
        <h2>2. Dev server and build</h2>
        <p>
          <code>vite</code> starts the dev server, three hot updates land, then <code>vite build</code> bundles the app
          for production.
        </p>
      </div>
      <VitePanel><ViteDevServer /></VitePanel>
    </section>

    <section class="idea">
      <div class="idea-text">
        <h2>3. Hot update</h2>
        <p>
          The counter is clicked to 3, then the heading is edited and saved. The page updates in place without reloading,
          so the counter stays at 3.
        </p>
      </div>
      <VitePanel>
        <div class="loop" :class="{ ending: ending(HMR.duration) }"><ViteHotUpdate :time="loop(HMR.duration)" /></div>
      </VitePanel>
    </section>

    <section class="idea">
      <div class="idea-text">
        <h2>4. Served on demand</h2>
        <p>
          In development Vite doesn't bundle the app. The browser requests each module as it reaches an import, and Vite
          transforms just that file. Opening Settings loads its modules only then.
        </p>
      </div>
      <VitePanel>
        <div class="loop" :class="{ ending: ending(NET.duration) }"><ViteOnDemand :time="loop(NET.duration)" /></div>
      </VitePanel>
    </section>

    <section class="idea">
      <div class="idea-text">
        <h2>5. Any framework</h2>
        <p>
          <code>npm create vite@latest</code>, picking a different framework each time. Several options are full
          frameworks built on Vite, like Nuxt, SvelteKit and Analog.
        </p>
      </div>
      <VitePanel><ViteCreate :time="loop(CREATE_DURATION)" /></VitePanel>
    </section>
  </div>
</template>

<style scoped>
.ideas {
  max-width: 80rem;
  margin: 0 auto;
  padding: 4rem 1.5rem 6rem;
}
.ideas-header {
  margin-bottom: 3rem;
}
.eyebrow {
  color: #867e8e;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.ideas h1 {
  margin-top: 0.5rem;
  font-size: 2.5rem;
  line-height: 1.1;
}
.lede {
  max-width: 44rem;
  margin-top: 1rem;
  color: #5c5664;
}
.idea {
  display: grid;
  gap: 1.5rem;
  padding: 2rem 0;
  border-top: 1px solid #e7e4ec;
}
.idea h2 {
  font-size: 1.35rem;
}
.idea-text p {
  max-width: 44rem;
  margin-top: 0.5rem;
  color: #5c5664;
}
.loop {
  transition: opacity 0.5s;
}
.loop.ending {
  opacity: 0;
}
</style>
