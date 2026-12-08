<script setup lang="ts">
// Hot update: an editor and a browser. The counter is clicked to 3, the heading
// is edited and saved, the terminal logs the update, and the page changes in
// place with the counter still at 3. Drawn from `time`, in seconds.
import { computed } from 'vue'
import { HMR } from './viteDemos'
import './viteDemos.css'

const props = defineProps<{ time: number }>()
const t = computed(() => props.time)

const count = computed(() => HMR.clicks.filter((at) => t.value >= at).length)
const pressed = computed(() => HMR.clicks.some((at) => t.value >= at && t.value < at + 0.15))
const typed = computed(() => (t.value < HMR.type ? 'Vite' : 'VoidZero'.slice(0, Math.floor((t.value - HMR.type) * 10))))
const selecting = computed(() => t.value >= HMR.select && t.value < HMR.type)
const unsaved = computed(() => t.value >= HMR.type && t.value < HMR.save)
const updated = computed(() => t.value >= HMR.save + 0.1)
const flash = computed(() => updated.value && t.value < HMR.save + 1.2)
const pointer = computed(() => t.value > 0.4 && t.value < 2.4)
</script>

<template>
  <div
    class="vite-demo hmr"
    role="img"
    aria-label="An editor next to a browser. The page's counter is clicked to 3, then the heading in App.tsx is changed and saved. Vite logs an hmr update and the page changes in place, with the counter still at 3."
  >
    <div class="pane editor" aria-hidden="true">
      <div class="pane-title">App.tsx<span v-if="unsaved" class="unsaved"> ●</span></div>
      <pre class="code"><span class="ln">1</span><span class="kw">import</span> { useState } <span class="kw">from</span> <span class="str">'react'</span>
<span class="ln">2</span>
<span class="ln">3</span><span class="kw">export default function</span> App() {
<span class="ln">4</span>  <span class="kw">const</span> [count, setCount] = useState(<span class="num">0</span>)
<span class="ln">5</span>  <span class="kw">const</span> add = () =&gt; setCount(count + <span class="num">1</span>)
<span class="ln">6</span>  <span class="kw">return</span> (
<span class="ln">7</span>    <span class="tag">&lt;&gt;</span>
<span class="ln">8</span>      <span class="tag">&lt;h1&gt;</span>Hello, <span :class="{ selected: selecting }">{{ typed }}</span><span v-if="unsaved" class="caret" />!<span class="tag">&lt;/h1&gt;</span>
<span class="ln">9</span>      <span class="tag">&lt;button</span> <span class="attr">onClick</span>={add}<span class="tag">&gt;</span>
<span class="ln">10</span>        count is {count}
<span class="ln">11</span>      <span class="tag">&lt;/button&gt;</span>
<span class="ln">12</span>    <span class="tag">&lt;/&gt;</span>
<span class="ln">13</span>  )
<span class="ln">14</span>}</pre>
    </div>
    <div class="browser" aria-hidden="true">
      <div class="chrome"><span class="dots"><i /><i /><i /></span><span class="address">localhost:5173</span></div>
      <div class="page">
        <h3 :class="{ flash }">Hello, {{ updated ? 'VoidZero' : 'Vite' }}!</h3>
        <span class="counter" :class="{ pressed }">count is {{ count }}</span>
        <svg v-if="pointer" class="pointer at-button" viewBox="0 0 16 16"><path d="M2 1l11 7-5 1-2 5z" /></svg>
      </div>
    </div>
    <div class="strip" aria-hidden="true">
      <div><span class="purple">VITE v8.4.1</span> <span class="muted">ready in</span> 159 <span class="muted">ms</span></div>
      <div :class="{ invisible: !updated }"><span class="gray">10:42:07</span> <span class="cyan bold">[vite]</span> <span class="gray">(client)</span> <span class="green">hmr update</span> <span class="gray">/src/App.tsx</span></div>
    </div>
  </div>
</template>

<style scoped>
/* The editor gets the wider share: its longest line is 39 characters. */
.hmr {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
}
.editor,
.browser {
  container-type: inline-size;
}
/* 11.5px, or smaller when the longest line wouldn't fit: 39 characters at
   0.62em, plus the 2.2em line numbers and a little slack. */
.code {
  font-size: min(11.5px, 100cqw / 26.8);
  line-height: 1.7;
}
.ln {
  display: inline-block;
  width: 2.2em;
  color: #f4f3ec40;
}
.tag {
  color: #8c9fff;
}
.kw {
  color: #c880ff;
}
.str {
  color: #8cffb5;
}
.num {
  color: #fcd34d;
}
.attr {
  color: #56c2c9;
}
.selected {
  background: #6c3bff88;
}
.caret {
  display: inline-block;
  width: 1px;
  height: 1.1em;
  margin-bottom: -0.2em;
  background: #fff;
}
.browser {
  display: flex;
  flex-direction: column;
  border-left: 1px solid #ffffff1f;
}
.page {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1.5rem 1rem;
}
/* Smaller when "Hello, VoidZero!", about 6.9em wide, would not fit the
   browser. */
h3 {
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  font-size: min(1.35rem, (100cqw - 2.8rem) / 7.3);
  white-space: nowrap;
  font-weight: 700;
  transition: background-color 0.6s;
}
h3.flash {
  background: #fde68a;
}
.counter {
  padding: 0.4rem 0.9rem;
  border: 1px solid #d9d6df;
  border-radius: 6px;
  background: #f4f3f6;
  font-size: 0.85rem;
  transition: transform 0.1s;
}
.counter.pressed {
  transform: scale(0.94);
  background: #e7e4ec;
}
.pointer.at-button {
  top: calc(50% + 1.6rem);
  left: calc(50% + 1.5rem);
}
.strip {
  grid-column: 1 / -1;
  padding: 0.6rem 1rem;
  border-top: 1px solid #ffffff1f;
  white-space: nowrap;
}
</style>
