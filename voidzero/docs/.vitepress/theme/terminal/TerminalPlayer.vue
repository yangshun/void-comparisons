<script setup lang="ts">
// A slimmed-down copy of the Void docs' TerminalPlayer (appearance="home"). It
// plays its demo once, starting when most of it is on screen, and pauses while
// it is off screen or the tab is hidden. Without JavaScript, and with reduced
// motion, it shows the final frame. `replay()` plays it again from the start,
// as soon as it is on screen.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { terminalFrame, type TerminalDemo, type TerminalLine } from './timeline'

const props = defineProps<{ demo: TerminalDemo }>()
// `finished` fires whenever the terminal reaches or leaves its final frame. It
// starts on the final frame, so it first fires (false) when playback is set up.
const emit = defineEmits<{ finished: [done: boolean] }>()

const root = ref<HTMLElement>()
const elapsed = ref(props.demo.duration)
watch(
  () => elapsed.value >= props.demo.duration,
  (done) => emit('finished', done),
)

// Box edges are drawn with CSS borders across the full line height, because the
// font's box-drawing glyphs leave gaps at this line spacing.
function decorate(lines: Array<TerminalLine>) {
  return lines.map((line) => {
    const text = line.segments.map((segment) => segment.text).join('')
    const box = text.startsWith('╭') ? 'top' : text.startsWith('│') ? 'row' : text.startsWith('╰') ? 'bottom' : undefined
    return {
      ...line,
      box,
      columns: Array.from(text).length,
      segments: box ? line.segments.slice(1, -1) : line.segments,
    }
  })
}
// The final frame is laid out invisibly under the live one, so the terminal is
// its finished size from the start and nothing below it moves.
const poster = computed(() => decorate(terminalFrame(props.demo, props.demo.duration)))
const lines = computed(() => decorate(terminalFrame(props.demo, elapsed.value)))
// The widest line the demo ever shows, in characters. The text shrinks only
// when the terminal is too narrow for it, so no line wraps.
const columns = computed(() =>
  Math.max(
    ...props.demo.events.map((event) => {
      if (event.type === 'remove') return 0
      const segments = event.type === 'write' ? event.line.segments : [...(event.prefix ?? []), { text: event.text }]
      const spinner = event.type === 'write' && event.line.spinner ? 2 : 0
      return spinner + segments.reduce((total, segment) => total + Array.from(segment.text).length, 0)
    }),
  ),
)
const spinnerFrames = ['◒', '◐', '◓', '◑']
const spinnerFrame = computed(() => spinnerFrames[Math.floor(elapsed.value / 80) % 4])

let played = 0
let startedAt = 0
let running = false
let visible = false
let frame = 0
let observer: IntersectionObserver | undefined

function position(now: number) {
  return Math.max(0, Math.min(props.demo.duration, running ? played + now - startedAt : played))
}

function tick(now: number) {
  elapsed.value = position(now)
  if (elapsed.value < props.demo.duration) {
    frame = requestAnimationFrame(tick)
  } else {
    played = props.demo.duration
    running = false
  }
}

function sync() {
  const now = performance.now()
  const play = visible && !document.hidden && elapsed.value < props.demo.duration
  if (play && !running) {
    startedAt = now
    running = true
    frame = requestAnimationFrame(tick)
  } else if (!play && running) {
    played = position(now)
    running = false
    cancelAnimationFrame(frame)
  }
}

function replay() {
  cancelAnimationFrame(frame)
  running = false
  played = 0
  elapsed.value = 0
  sync()
}

onMounted(() => {
  if (!root.value) {
    return
  }
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elapsed.value = 0
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      // Start once 40% is showing, and pause only when all of it has gone.
      if (entry.intersectionRatio >= 0.4) {
        visible = true
      } else if (!entry.isIntersecting) {
        visible = false
      }
      sync()
    },
    { threshold: [0, 0.4] },
  )
  observer.observe(root.value)
  document.addEventListener('visibilitychange', sync)
})

defineExpose({ replay })

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  document.removeEventListener('visibilitychange', sync)
})
</script>

<template>
  <div ref="root" class="terminal">
    <div class="terminal-screen" role="img" :aria-label="demo.label" :style="{ '--columns': columns }">
      <div
        v-for="(rows, layer) in [poster, lines]"
        :key="layer"
        class="terminal-output"
        :class="{ 'terminal-poster': layer === 0 }"
      >
        <div
          v-for="line in rows"
          :key="line.id"
          class="terminal-line"
          :class="line.box && ['terminal-box-line', 'terminal-box-' + line.box]"
          :style="line.box ? { '--box-columns': line.columns } : undefined"
        >
          <span v-if="line.spinner" class="tone-blue">{{ spinnerFrame + ' ' }}</span
          ><span class="terminal-content"
            ><span
              v-for="(segment, index) in line.segments"
              :key="index"
              :class="['tone-' + (segment.tone || 'base'), { 'font-bold': segment.bold }]"
              >{{ segment.text }}</span
            ></span
          ><span v-if="line.caret" class="terminal-caret" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Text is 14px, as on the Void docs, unless the terminal is too narrow for its
   widest line. Then it scales down with the width: a KH Teka Mono character is
   0.62em wide, and the side padding adds 3em. Other sizes are in em to match. */
/* The screen fills the terminal when a panel makes it taller than its text. */
.terminal {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
}
.terminal-screen {
  flex: 1;
}
.terminal-screen {
  --terminal-base: #ffffff;
  --terminal-muted: #aaa6b2;
  --terminal-blue: #8c9fff;
  --terminal-green: #22ff73;
  --terminal-bg: #111111;
  display: grid;
  overflow: hidden;
  border-radius: 0.6em;
  background: var(--terminal-bg);
  color: var(--terminal-base);
  text-align: left;
  font-family: var(--font-mono);
  font-size: min(14px, 100cqw / (var(--columns) * 0.62 + 3));
  font-variant-ligatures: none;
  -webkit-font-smoothing: antialiased;
}
.terminal-output {
  grid-area: 1 / 1;
  padding: 1.25em 1.5em;
}
.terminal-poster {
  visibility: hidden;
}
.terminal-line {
  min-height: 1.5714em;
  line-height: 1.5714em;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.terminal-box-line {
  position: relative;
  width: calc(var(--box-columns) * 1ch);
  white-space: pre;
}
.terminal-box-line::before {
  content: '';
  position: absolute;
  inset: 0 0.5ch;
  border-left: 1px solid var(--terminal-muted);
  border-right: 1px solid var(--terminal-muted);
}
.terminal-box-top::before {
  top: 50%;
  border-top: 1px solid var(--terminal-muted);
  border-radius: 0.3em 0.3em 0 0;
}
.terminal-box-bottom::before {
  bottom: 50%;
  border-bottom: 1px solid var(--terminal-muted);
  border-radius: 0 0 0.3em 0.3em;
}
.terminal-box-line .terminal-content {
  position: relative;
  margin-left: 3ch;
}
.terminal-box-top .terminal-content {
  margin-left: 2.5ch;
  padding: 0 0.5ch;
  background: var(--terminal-bg);
}
.terminal-caret {
  display: inline-block;
  width: 0.5714em;
  height: 1.0714em;
  vertical-align: -0.2143em;
  background: #cbd2ff;
}
.tone-base {
  color: var(--terminal-base);
}
.tone-muted {
  color: var(--terminal-muted);
}
.tone-blue {
  color: var(--terminal-blue);
}
.tone-green {
  color: var(--terminal-green);
}
</style>
