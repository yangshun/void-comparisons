<script setup lang="ts">
// /viteplus: ways to show what Vite+ does, each in a copy of its homepage panel.
// Every demo loops. Project names, versions and timings are made-up examples.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import viteplusBg from '../assets/backgrounds/viteplus.jpg'
import ProjectPanel from './ProjectPanel.vue'
import ViteplusTerminal from './ViteplusTerminal.vue'

const panel = {
  name: 'Vite+',
  heading: 'The unified toolchain for the web',
  description:
    'Vite+ is the entry point to web application development that manages your runtime, package manager, and frontend toolchain.',
  link: 'https://viteplus.dev',
  repo: 'https://github.com/voidzero-dev/vite-plus',
  stars: '6.8k',
  contributors: '136',
  background: viteplusBg,
}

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

// 2. Many tools, one command --------------------------------------------------
const swaps = [
  ['nvm use 22', 'runtime'],
  ['pnpm install', 'install'],
  ['vite', 'dev'],
  ['eslint .', 'lint'],
  ['prettier --check .', 'fmt --check'],
  ['tsc --noEmit', 'check'],
  ['vitest run', 'test'],
  ['vite build', 'build'],
]
const t2 = computed(() => now.value % (swaps.length * 0.7 + 3))
const swapped = computed(() => Math.floor(Math.max(0, t2.value - 0.8) / 0.7))

// 3. One dependency -----------------------------------------------------------
const deps = ['vite', 'vitest', 'eslint', 'prettier', 'typescript-eslint', 'eslint-plugin-react', 'lint-staged', 'husky']
const t3 = computed(() => now.value % 8)
const gone3 = computed(() => Math.floor(Math.max(0, t3.value - 1) / 0.3))
const merged3 = computed(() => gone3.value > deps.length)
</script>

<template>
  <div class="ideas">
    <header class="ideas-header">
      <p class="eyebrow">Vite+ panel</p>
      <h1>Ways to show a unified toolchain</h1>
      <p class="lede">
        Each demo shows what Vite+ replaces: the separate tools and commands a web project juggles, behind one
        <code>vp</code> command. Project names, versions and timings are examples.
      </p>
    </header>

    <!-- 1 -->
    <section class="idea">
      <div class="idea-text">
        <h2>1. The whole loop</h2>
        <p>One terminal runs create, dev, check, test and build in turn. The chips show the step and can be clicked.</p>
      </div>
      <ProjectPanel v-bind="panel"><ViteplusTerminal /></ProjectPanel>
    </section>

    <!-- 2 -->
    <section class="idea">
      <div class="idea-text">
        <h2>2. Many tools, one command</h2>
        <p>The commands a project runs today, one per tool, are crossed out one by one as each becomes a <code>vp</code> command.</p>
      </div>
      <ProjectPanel v-bind="panel">
        <div class="stage split">
          <div class="pane">
            <div class="pane-title">Before</div>
            <div v-for="([cmd], i) in swaps" :key="cmd" class="swap" :class="{ done: i < swapped }">
              <span class="muted">$</span> {{ cmd }}
            </div>
          </div>
          <div class="pane">
            <div class="pane-title">With Vite+</div>
            <div v-for="([cmd, vp], i) in swaps" :key="cmd" class="swap">
              <template v-if="i < swapped"><span class="muted">$</span> vp <span class="blue">{{ vp }}</span></template>
              <template v-else>&nbsp;</template>
            </div>
          </div>
        </div>
      </ProjectPanel>
    </section>

    <!-- 3 -->
    <section class="idea">
      <div class="idea-text">
        <h2>3. One dependency</h2>
        <p>A typical <code>package.json</code> sheds its tooling packages one by one until only <code>vite-plus</code> is left.</p>
      </div>
      <ProjectPanel v-bind="panel">
        <div class="stage term">
          <div class="pane-title">package.json</div>
          <div class="json">
            <div class="muted">{</div>
            <div class="i1"><span class="blue">"devDependencies"</span>: {</div>
            <TransitionGroup name="dep">
              <div v-for="dep in deps.slice(0, Math.max(0, deps.length - gone3))" :key="dep" class="i2 dep">
                <span class="blue">"{{ dep }}"</span>: <span class="green">"latest"</span>,
              </div>
            </TransitionGroup>
            <div v-if="merged3" class="i2 dep-in"><span class="blue">"vite-plus"</span>: <span class="green">"latest"</span></div>
            <div class="i1">}</div>
            <div class="muted">}</div>
          </div>
          <div v-if="merged3" class="small"><span class="green">✔</span> {{ deps.length }} packages → 1</div>
        </div>
      </ProjectPanel>
    </section>
  </div>
</template>

<style scoped src="./ideas.css"></style>
<style scoped>
.swap {
  font-size: 14px;
  white-space: nowrap;
  transition: opacity 0.3s;
}
.swap.done {
  opacity: 0.3;
  text-decoration: line-through;
}
.json {
  font-size: 14px;
  white-space: nowrap;
}
.i1 {
  padding-left: 2ch;
}
.i2 {
  padding-left: 4ch;
}
/* Removed rows fade and collapse, so the closing braces move up. */
.dep {
  max-height: 1.6em;
  overflow: hidden;
}
.dep-leave-active {
  transition: opacity 0.2s, max-height 0.2s;
}
.dep-leave-to {
  opacity: 0;
  max-height: 0;
}
.dep-in {
  animation: pop 0.3s ease-out;
}
@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}
</style>
