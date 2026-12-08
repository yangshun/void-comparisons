<script setup lang="ts">
// /rolldown: three ways to show what bundling does, and how fast Rolldown does
// it. Every demo loops.
// Real numbers are Rolldown's published benchmark (rolldown.rs home page,
// "Speed of Rust", rolldown/benchmarks commit f3997c8, 2025-12-21): 19k
// modules, minified, with source maps, in 1.61s. File names, code and request
// counts are made-up examples and are labelled as such on the page.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import RolldownBuild from './RolldownBuild.vue'
import RolldownPanel from './RolldownPanel.vue'

const ROLLDOWN = 1.61
const FILES = 19_000
const SOURCE = 'https://rolldown.rs/'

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

const loop = (period: number, lead = 0.8) => (now.value % period) - lead
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const spinner = computed(() => ['◒', '◐', '◓', '◑'][Math.floor(now.value * 12) % 4])
const secs = (t: number) => `${Math.max(0, t).toFixed(2)}s`
const type = (text: string, t: number, cps = 30) => text.slice(0, Math.max(0, Math.floor(t * cps)))

// 1. File tree collapse ------------------------------------------------------
const folders = ['components', 'pages', 'hooks', 'icons', 'utils', 'store']
const names = ['Button', 'Card', 'Header', 'Menu', 'Modal', 'Avatar', 'Table', 'Toast', 'Tabs', 'Badge']
const tree = Array.from({ length: 60 }, (_, i) => {
  const folder = folders[i % folders.length]
  const name = names[(i * 7) % names.length]
  return folder === 'icons' ? `src/icons/${name.toLowerCase()}-${i}.svg.js` : `src/${folder}/${name}${i}.jsx`
})
const t1 = computed(() => loop(5.5))
const p1 = computed(() => clamp(t1.value / ROLLDOWN))
const read1 = computed(() => Math.round(p1.value * FILES).toLocaleString('en-US'))

// 2. Code merge -------------------------------------------------------------
const sources = [
  {
    name: 'utils.js',
    code: [
      ['k', 'export const '],
      ['', 'cx = (...c) =>\n  c.filter(Boolean).join(" ")'],
    ],
  },
  {
    name: 'Button.jsx',
    imp: "import { cx } from './utils'",
    code: [
      ['k', 'export function '],
      ['', 'Button({ children }) {\n  return <button className={cx("btn")}>\n    {children}</button>\n}'],
    ],
  },
  {
    name: 'App.jsx',
    imp: "import { Button } from './Button'",
    code: [
      ['k', 'export default function '],
      ['', 'App() {\n  return <Button>Deploy</Button>\n}'],
    ],
  },
]
const bundled = [
  ['m', '// utils.js'],
  ['', 'const cx = (...c) => c.filter(Boolean).join(" ");'],
  ['m', '// Button.jsx'],
  ['', 'function Button({ children }) {\n  return jsx("button", { className: cx("btn"), children });\n}'],
  ['m', '// App.jsx'],
  ['', 'function App() {\n  return jsx(Button, { children: "Deploy" });\n}'],
  ['', 'export { App as default };'],
]
const minified =
  'const c=(...a)=>a.filter(Boolean).join(" ");function b({children:a}){return e("button",{className:c("btn"),children:a})}function d(){return e(b,{children:"Deploy"})}export{d as default};'
// Phases: 0 sources, 1 imports resolved, 2 merged, 3 minified, 4 scaled up.
const t2 = computed(() => now.value % 13)
const phase2 = computed(() => [1.5, 3.5, 6.5, 9].filter((at) => t2.value >= at).length)

</script>

<template>
  <div class="ideas">
    <header class="ideas-header">
      <p class="eyebrow">Rolldown panel</p>
      <h1>Ways to show bundling</h1>
      <p class="lede">
        Each demo shows what a bundler does: many source files in, a few output files out. Where a time appears it is
        Rolldown's published benchmark: 19k modules, minified, with source maps, in 1.61s.
        <a :href="SOURCE" target="_blank" rel="noopener noreferrer">Source: rolldown.rs</a>. File names and code are
        examples.
      </p>
    </header>

    <!-- 1 -->
    <section class="idea">
      <div class="idea-text">
        <h2>1. Config and build</h2>
        <p>The config prints, then <code>rolldown -c</code> builds it into two output files, on a loop.</p>
      </div>
      <RolldownPanel><RolldownBuild /></RolldownPanel>
    </section>
    <!-- 2 -->
    <section class="idea">
      <div class="idea-text">
        <h2>2. File tree collapse</h2>
        <p>The source tree streams past as it is read, at real speed, while the terminal builds it into one file.</p>
      </div>
      <RolldownPanel><div class="stage split">
        <div class="pane">
          <div class="pane-title">src/ <span class="muted">{{ read1 }} files read</span></div>
          <div class="tree-window">
            <div
              class="tree"
              :style="{ transform: `translateY(${-p1 * 75}%)`, opacity: t1 > ROLLDOWN ? 0.25 : 1 }"
            >
              <div v-for="(file, i) in tree" :key="file" :class="i / tree.length < p1 ? 'white' : 'muted'">
                {{ file }}
              </div>
            </div>
          </div>
        </div>
        <div class="pane">
          <div class="pane-title">Terminal</div>
          <div><span class="muted">$</span> rolldown -c</div>
          <template v-if="t1 > ROLLDOWN">
            <div class="out-file"><span class="blue">dist/main.js</span> <span class="muted">chunk</span></div>
            <div><span class="green">✔</span> Finished in <span class="green">{{ secs(ROLLDOWN) }}</span></div>
          </template>
          <div v-else-if="t1 > 0"><span class="blue">{{ spinner }}</span> Bundling… <span class="muted">{{ secs(t1) }}</span></div>
        </div>
      </div></RolldownPanel>
    </section>

    <!-- 3 -->
    <section class="idea">
      <div class="idea-text">
        <h2>3. Code being merged</h2>
        <p>
          Slow on purpose: imports resolve, the files merge in dependency order, then minify. Then it scales up to the
          real benchmark.
        </p>
      </div>
      <RolldownPanel><div class="stage split code">
        <div class="pane sources" :class="{ gone: phase2 >= 2 }">
          <div v-for="file in sources" :key="file.name" class="src-file">
            <div class="pane-title">{{ file.name }}</div>
            <pre><span v-if="file.imp" class="imp" :class="{ resolved: phase2 >= 1 }">{{ file.imp }}
</span><span v-for="(seg, i) in file.code" :key="i" :class="{ yellow: seg[0] === 'k' }">{{ seg[1] }}</span></pre>
          </div>
        </div>
        <div class="pane">
          <div class="pane-title">dist/main.js</div>
          <pre v-if="phase2 === 2"><span v-for="(seg, i) in bundled" :key="i" class="merge-line" :class="{ muted: seg[0] === 'm' }" :style="{ animationDelay: `${i * 0.12}s` }">{{ seg[1] }}
</span></pre>
          <pre v-else-if="phase2 >= 3" class="wrap">{{ minified }}</pre>
          <div v-if="phase2 >= 4" class="scale">
            <span class="white">× 19,000 modules</span> <span class="muted">in&nbsp;</span><span class="green">{{ secs(ROLLDOWN) }}</span>
          </div>
        </div>
      </div></RolldownPanel>
    </section>

  </div>
</template>

<style scoped src="./ideas.css"></style>
<style scoped>
/* 1 */
.tree-window {
  height: 11rem;
  overflow: hidden;
  mask-image: linear-gradient(#000 70%, transparent);
}
.tree {
  transition: opacity 0.3s;
}
.out-file {
  font-size: 16px;
  animation: pop 0.3s ease-out;
}

/* 2 */
.sources {
  display: grid;
  gap: 0.6rem;
}
/* Dim the code, not the pane, so its dark background stays. */
.sources > * {
  transition: opacity 0.5s;
}
.sources.gone > * {
  opacity: 0.25;
}
.src-file pre {
  font-size: 12px;
}
.imp {
  color: #c4a5ff;
  transition: opacity 0.4s, background-color 0.4s;
}
.imp.resolved {
  background: #6c3bff33;
  opacity: 0.35;
  text-decoration: line-through;
}
.merge-line {
  animation: slide-in 0.35s ease-out both;
}
.scale {
  margin-top: 1rem;
  font-size: 16px;
  animation: pop 0.3s ease-out;
}

@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}
@keyframes slide-in {
  from {
    opacity: 0;
    transform: translateX(-24px);
  }
}
</style>
