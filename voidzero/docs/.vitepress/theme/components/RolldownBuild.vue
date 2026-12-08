<script setup lang="ts">
// The Rolldown panel: the config from voidzero.dev's screenshot (src/main.js →
// ESM, src/worker.js → IIFE in dist/worker), then `rolldown -c` building it.
// Played by the same terminal player as the Void panel, so it matches in size
// and behaviour. Output sizes and the build time are sample values. It loops:
// 3s after the build finishes it plays again, once it is back on screen. With
// reduced motion it stays on the finished output.
import { onBeforeUnmount, ref } from 'vue'
import TerminalPlayer from '../terminal/TerminalPlayer.vue'
import type { TerminalDemo, TerminalEvent, TerminalSegment, TerminalTone } from '../terminal/timeline'

const s = (text: string, tone: TerminalTone = 'base'): TerminalSegment => ({ text, tone })
const write = (at: number, id: string, ...segments: TerminalSegment[]): TerminalEvent => ({
  at,
  type: 'write',
  line: { id, segments },
})
const command = (at: number, id: string, text: string): TerminalEvent => ({
  at,
  type: 'type',
  id,
  text,
  duration: Math.min(650, text.length * 30),
  prefix: [s('$ ', 'muted')],
})

// The config, printed by `cat` one line at a time.
const config: TerminalSegment[][] = [
  [s('export default ', 'yellow'), s('defineConfig([')],
  [s('  {')],
  [s('    input: '), s("'src/main.js'", 'blue'), s(',')],
  [s('    output: { format: '), s("'esm'", 'blue'), s(' },')],
  [s('  },')],
  [s('  {')],
  [s('    input: '), s("'src/worker.js'", 'blue'), s(',')],
  [s('    output: { format: '), s("'iife'", 'blue'), s(', dir: '), s("'dist/worker'", 'blue'), s(' },')],
  [s('  },')],
  [s(']);')],
]

const demo: TerminalDemo = {
  id: 'rolldown',
  label:
    'Terminal: a rolldown.config.js with two inputs, src/main.js as ESM and src/worker.js as an IIFE. rolldown -c builds dist/main.js and dist/worker/worker.js in 112ms.',
  duration: 4300,
  events: [
    command(0, 'cat', 'cat rolldown.config.js'),
    ...config.map((segments, i) => write(800 + i * 45, `config-${i}`, ...segments)),
    write(1300, 'gap', s(' ')),
    command(1700, 'build', 'rolldown -c'),
    write(2400, 'gap2', s(' ')),
    write(2650, 'main', s('dist/main.js', 'blue'), s('           chunk │ size: 42.10 kB', 'muted')),
    write(2900, 'worker', s('dist/worker/worker.js', 'blue'), s('  chunk │ size: 9.80 kB', 'muted')),
    write(3150, 'gap3', s(' ')),
    write(3350, 'done', s('✔ ', 'green'), s('Finished in '), s('112 ms', 'green')),
  ],
}
const player = ref<InstanceType<typeof TerminalPlayer>>()
let timer: ReturnType<typeof setTimeout> | undefined

function onScreen() {
  const box = player.value?.$el?.getBoundingClientRect()
  return !!box && box.bottom > 0 && box.top < window.innerHeight && !document.hidden
}

function loop(done: boolean) {
  clearTimeout(timer)
  if (!done || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const again = () => (onScreen() ? player.value?.replay() : (timer = setTimeout(again, 500)))
  timer = setTimeout(again, 3000)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <TerminalPlayer ref="player" :demo="demo" @finished="loop" />
</template>
