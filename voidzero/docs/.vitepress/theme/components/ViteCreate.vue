<script setup lang="ts">
// Any framework: `npm create vite@latest`, picking a different framework each
// time (see `picks` in viteDemos.ts). Drawn from `time`, in seconds.
import { computed } from 'vue'
import { type Line, type Segment, PICK, frameworks, picks, schedule } from './viteDemos'
import './viteDemos.css'

const props = defineProps<{ time: number }>()

const cursorAt = (t: number, from: number, step: number, target: number) =>
  Math.max(0, Math.min(target, Math.floor((t - from - PICK.wait) / step) + 1))
const bar = (tone: string): Segment => ['│', tone]

const lines = computed<Line[]>(() => {
  const t = props.time
  const pick = [...schedule].reverse().find((entry) => t >= entry.start) ?? schedule[0]
  const out: Line[] = [
    [['$ ', 'muted'], ['npm create vite@latest']],
    [bar('gray')],
    [['◇', 'green'], ['  Project name:']],
    [bar('gray'), ['  vite-project', 'dim']],
    [bar('gray')],
  ]
  if (t < pick.submit) {
    const cursor = cursorAt(t, pick.start, PICK.row, pick.framework)
    out.push([['◆', 'cyan'], ['  Select a framework:']])
    frameworks.forEach(([name, tone], i) => {
      out.push(
        i === cursor
          ? [bar('cyan'), ['  '], ['●', 'green'], [' '], [name, tone]]
          : [bar('cyan'), ['  '], ['○', 'dim'], [' '], [name, `${tone ?? ''} dim`]],
      )
    })
    out.push([['└', 'cyan']])
    return out
  }
  const [name, tone] = frameworks[pick.framework]
  out.push([['◇', 'green'], ['  Select a framework:']], [bar('gray'), ['  '], [name, `${tone} dim`]], [bar('gray')])
  out.push([['◆', 'cyan'], ['  Select a variant:']])
  const cursor = cursorAt(t, pick.submit, PICK.variantRow, pick.choice)
  pick.variants.forEach((variant, i) => {
    const active = i === cursor
    const label: Line = [[variant.label, active ? variant.tone : `${variant.tone} dim`]]
    if (variant.link) label.push([' '], [variant.link, active ? 'link' : 'link dim'])
    const hint: Line = active && variant.hint ? [[` (${variant.hint})`, 'dim']] : []
    out.push([bar('cyan'), ['  '], active ? ['●', 'green'] : ['○', 'dim'], [' '], ...label, ...hint])
  })
  out.push([['└', 'cyan']])
  return out
})
// The terminal is always the height of its longest screen: the framework list,
// or React's ten variants.
const rows = Math.max(5 + frameworks.length + 2, 8 + Math.max(...picks.map((pick) => pick.variants.length)) + 2)
</script>

<template>
  <div
    class="vite-demo create"
    role="img"
    aria-label="Terminal: npm create vite@latest. Each time, a different framework is picked: Vue then Nuxt, React then TypeScript, Svelte then SvelteKit, Angular then Analog."
    :style="{ '--rows': rows }"
  >
    <div v-for="(line, i) in lines" :key="i" class="line" aria-hidden="true"><span v-for="([part, tone], j) in line" :key="j" :class="tone">{{ part }}</span></div>
  </div>
</template>

<style scoped>
.create {
  --line: 1.4em;
  min-height: calc(var(--rows) * var(--line) + 2rem);
  padding: 1rem 1.25rem;
  font-size: 12.5px;
}
.line {
  height: var(--line);
  line-height: var(--line);
  white-space: pre;
}
</style>
