<script setup lang="ts">
// /vitest: ways to show what Vitest does, each in a copy of its homepage panel.
// Every demo loops. File names, code and timings are made-up examples.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import vitestBg from '../assets/backgrounds/vitest.jpg'
import ProjectPanel from './ProjectPanel.vue'
import VitestRun from './VitestRun.vue'

const panel = {
  name: 'Vitest',
  heading: 'The next-generation test runner',
  description:
    'Vitest is a feature-rich test runner that understands your Vite config, is Jest-compatible, and works out-of-the-box with TypeScript & ESM.',
  link: 'https://vitest.dev',
  repo: 'https://github.com/vitest-dev/vitest',
  stars: '17.7k',
  contributors: '849',
  background: vitestBg,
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

// 2. Red to green -------------------------------------------------------------
// Phases: 0 bug on screen, 1 failing, 2 typing the fix, 3 passing.
const t2 = computed(() => now.value % 11)
const phase2 = computed(() => [1.2, 4, 5.5].filter((at) => t2.value >= at).length)
const BUG = 'a - b'
const FIX = 'a + b'
const typed2 = computed(() => {
  if (phase2.value < 2) return BUG
  const n = Math.floor((t2.value - 4) * 8)
  return n < BUG.length ? BUG.slice(0, BUG.length - n) : FIX.slice(0, Math.min(FIX.length, n - BUG.length))
})

// 3. Only what changed reruns -------------------------------------------------
const tests = [
  { name: 'cart.test.ts', deps: ['price.ts', 'cart.ts'] },
  { name: 'checkout.test.ts', deps: ['price.ts', 'cart.ts', 'pay.ts'] },
  { name: 'price.test.ts', deps: ['price.ts'] },
  { name: 'auth.test.ts', deps: ['auth.ts'] },
  { name: 'profile.test.ts', deps: ['auth.ts', 'user.ts'] },
  { name: 'search.test.ts', deps: ['search.ts'] },
]
const saves = ['cart.ts', 'auth.ts', 'pay.ts', 'price.ts']
const t3 = computed(() => now.value % (saves.length * 3))
const saved = computed(() => saves[Math.floor(t3.value / 3)])
const into3 = computed(() => t3.value % 3)
const affected = (test: (typeof tests)[number]) => test.deps.includes(saved.value)
const rerunCount = computed(() => tests.filter(affected).length)
</script>

<template>
  <div class="ideas">
    <header class="ideas-header">
      <p class="eyebrow">Vitest panel</p>
      <h1>Ways to show a fast test runner</h1>
      <p class="lede">
        Each demo shows Vitest's watch loop: save a file, see the result. File names, code and timings are examples.
      </p>
    </header>

    <!-- 1 -->
    <section class="idea">
      <div class="idea-text">
        <h2>1. Watch mode run</h2>
        <p>A full run of five test files, then saves take turns: one test file reruns alone, a source file reruns them all.</p>
      </div>
      <ProjectPanel v-bind="panel"><VitestRun /></ProjectPanel>
    </section>

    <!-- 2 -->
    <section class="idea">
      <div class="idea-text">
        <h2>2. Red to green</h2>
        <p>A bug in the editor fails a test with a diff. The fix is typed, saved, and the test passes at once.</p>
      </div>
      <ProjectPanel v-bind="panel">
        <div class="stage split">
          <div class="pane">
            <div class="pane-title">src/sum.ts</div>
            <pre><span class="yellow">export function</span> sum(a, b) {
  <span class="yellow">return</span> <span :class="{ edit: phase2 === 2 }">{{ typed2 }}</span>
}</pre>
          </div>
          <div class="pane">
            <div class="pane-title">Terminal</div>
            <template v-if="phase2 === 1 || phase2 === 2">
              <div><span class="red">✗</span> sum.test.ts <span class="muted">(1 test | 1 failed)</span></div>
              <div class="small"><span class="red">AssertionError:</span> expected -1 to be 3</div>
              <div class="small"><span class="green">- Expected</span> 3</div>
              <div class="small"><span class="red">+ Received</span> -1</div>
            </template>
            <template v-else-if="phase2 === 3">
              <div class="muted small">RERUN src/sum.ts</div>
              <div class="pop"><span class="green">✓</span> sum.test.ts <span class="muted">(1 test)</span> <span class="green">2ms</span></div>
              <div class="pop small"><span class="green">PASS</span> Waiting for file changes...</div>
            </template>
            <div v-else class="muted">Waiting for file changes...</div>
          </div>
        </div>
      </ProjectPanel>
    </section>

    <!-- 3 -->
    <section class="idea">
      <div class="idea-text">
        <h2>3. Only what changed reruns</h2>
        <p>Saving a source file reruns only the tests that import it, through the module graph. The rest stay put.</p>
      </div>
      <ProjectPanel v-bind="panel">
        <div class="stage term">
          <div class="pane-title"><span class="muted">saved</span> <span class="blue">src/{{ saved }}</span></div>
          <div v-for="test in tests" :key="test.name" class="test" :class="{ skip: !affected(test) }">
            <template v-if="affected(test)">
              <span v-if="into3 < 0.6" class="yellow">❯</span><span v-else class="green">✓</span>
            </template>
            <span v-else class="muted">·</span>
            {{ test.name }}
          </div>
          <div class="small">
            <span class="green">{{ rerunCount }}</span> <span class="muted">of {{ tests.length }} files rerun</span>
          </div>
        </div>
      </ProjectPanel>
    </section>
  </div>
</template>

<style scoped src="./ideas.css"></style>
<style scoped>
.pane,
.term {
  font-size: 14px;
}
.red {
  color: #ff6b6b;
}
.edit {
  background: #8c9fff33;
}
.pop {
  animation: pop 0.3s ease-out;
}
.test {
  transition: opacity 0.3s;
}
.test.skip {
  opacity: 0.35;
}
@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}
</style>
