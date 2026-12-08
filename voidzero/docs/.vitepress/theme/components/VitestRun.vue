<script setup lang="ts">
// The Vitest panel: a live `vitest` watch run in place of voidzero.dev's
// screenshot, printed the way Vitest 5.1's default reporter prints it (BaseReporter
// and SummaryReporter in vitest/dist/chunks/cli-api.*.js):
// - The DEV banner, then each test file's line as it finishes, above a live
//   summary that lists the files still running.
// - Once all pass, the final summary and PASS, waiting for file changes.
// - Then saves take turns. Saving scopeId.spec.ts clears the screen, RERUN names
//   the file and counts its reruns, and only it reruns; a run of one file lists
//   each of its tests. Saving src/codegen.ts reruns every file.
// It starts when half of it is on screen and pauses off screen. Without
// JavaScript, and with reduced motion, it shows the finished first run.
//
// Five of the files in voidzero.dev's screenshot (Vue's compiler-core), with its
// test counts and times. Vitest runs in packages/compiler-core, so the paths
// start at __tests__/. The scopeId test names are the ones in vuejs/core.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

// One piece of a line: its text and its classes (the terminal colors below).
type Segment = [text: string, tone?: string]
type Line = Segment[]

const files = [
  { name: 'codegen', tests: 34, ms: 14 },
  { name: 'scopeId', tests: 4, ms: 10 },
  { name: 'vOnce', tests: 8, ms: 13 },
  { name: 'vBind', tests: 18, ms: 12 },
  { name: 'utils', tests: 7, ms: 9 },
]
const totalTests = files.reduce((sum, file) => sum + file.tests, 0)

const RERUN_FILE = 1
const suite = 'scopeId compiler support'
const suiteTests = [
  'should only work in module mode',
  'should wrap default slot',
  'should wrap named slots',
  'should wrap dynamic slots',
]

// Lines, as Vitest builds them.
const label = (text: string, tone: string): Segment => [` ${text} `, `label ${tone}`]
const unit = label('unit', 'on-green')
const path = (i: number) => `__tests__/${files[i].name}.spec.ts`
const plural = (n: number) => `${n} test${n > 1 ? 's' : ''}`
const formatTime = (ms: number) => (ms > 1000 ? `${(ms / 1000).toFixed(2)}s` : `${Math.round(ms)}ms`)

const banner: Line = [
  label('DEV', 'on-blue bold'),
  [' '],
  ['v5.1.0 ', 'blue'],
  ['/projects/core/packages/compiler-core', 'dim'],
]
const pass: Line = [label('PASS', 'on-green bold'), [' '], ['Waiting for file changes...', 'green']]
const hints: Line = [
  ['       press ', 'dim'],
  ['h', 'bold'],
  [' to show help, press ', 'dim'],
  ['q', 'bold'],
  [' to quit', 'dim'],
]

function fileLine(i: number, ms: number): Line {
  return [
    [' '],
    ['✓', 'green'],
    [' '],
    unit,
    [` ${path(i)} `],
    [`(${plural(files[i].tests)})`, 'dim'],
    [` ${ms}`, 'green'],
    ['ms', 'green faint'],
  ]
}

// A file in the live summary: queued, or how many of its tests have finished.
function runningLine(i: number, done: number | undefined): Line {
  return [
    [' ❯ ', 'yellow bold'],
    unit,
    [` ${path(i)}`],
    [done === undefined ? ' [queued]' : ` ${done}/${files[i].tests}`, 'dim'],
  ]
}

// The summary under a finished run puts two spaces after each title; the live
// summary during a run puts one.
function summary(
  [filesPassed, filesTotal]: number[],
  [testsPassed, testsTotal]: number[],
  start: string,
  duration: Line,
  gap: string,
): Line[] {
  const title = (text: string): Segment => [`${text.padStart(11)}${gap}`, 'dim']
  return [
    [title('Test Files'), [`${filesPassed} passed`, 'green bold'], [` (${filesTotal})`, 'dim']],
    [title('Tests'), [`${testsPassed} passed`, 'green bold'], [` (${testsTotal})`, 'dim']],
    [title('Start at'), [start]],
    [title('Duration'), ...duration],
  ]
}

// Each run's start time, counted from the screenshot's.
const START = 16 * 3600 + 28 * 60 + 6
const clock = (s: number) =>
  [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':')

// What started the run on screen: Vitest starting, a saved source file (every
// test file reruns), or the saved scopeId.spec.ts (it alone reruns).
type Trigger = 'start' | 'source' | 'test'
const SOURCE = 'src/codegen.ts'

// State. It starts as the finished first run, in the order of `files`.
const trigger = ref<Trigger>('start')
const running = ref(false)
const order = ref(files.map((_, i) => i))
const progress = ref<(number | undefined)[]>(files.map((file) => file.tests))
const times = ref(files.map((file) => file.ms))
const elapsed = ref(842)
const startAt = ref(clock(START))
// How many times scopeId.spec.ts has rerun, by either kind of save. Vitest
// shows it as `x3` when that file alone reruns.
const reruns = ref(0)
const rerunDone = ref(0)
const rerunMs = ref(0)
const root = ref<HTMLElement>()

const rerunLabel = label('RERUN', 'on-blue bold')

const lines = computed<Line[]>(() => {
  const now = startAt.value
  const time: Line = [[formatTime(elapsed.value)]]
  const done = [[], pass, hints]

  if (trigger.value !== 'test') {
    const out: Line[] = [
      trigger.value === 'start' ? banner : [rerunLabel, [' '], [`${SOURCE} `, 'blue faint']],
      [],
      ...order.value.map((i) => fileLine(i, times.value[i])),
    ]
    if (!running.value) {
      // A rerun's summary has no breakdown of the duration.
      const duration: Line =
        trigger.value === 'start' ? [...time, [' (import 68%, transform 19%, tests 13%)', 'dim']] : time
      const all = [files.length, files.length]
      return [...out, [], ...summary(all, [totalTests, totalTests], now, duration, '  '), ...done]
    }
    const waiting = files.map((_, i) => i).filter((i) => !order.value.includes(i))
    const finished = progress.value.reduce<number>((sum, n) => sum + (n ?? 0), 0)
    const collected = files.reduce((sum, file, i) => sum + (progress.value[i] === undefined ? 0 : file.tests), 0)
    return [
      ...out,
      [],
      ...waiting.map((i) => runningLine(i, progress.value[i])),
      [],
      ...summary([order.value.length, files.length], [finished, collected], now, time, ' '),
    ]
  }

  const count = suiteTests.length
  const out: Line[] = [[rerunLabel, [' '], [`${path(RERUN_FILE)} `, 'blue faint'], [`x${reruns.value} `, 'blue']], []]
  if (running.value) {
    return [...out, [], runningLine(RERUN_FILE, rerunDone.value), [], ...summary([0, 1], [rerunDone.value, count], now, time, ' ')]
  }
  return [
    ...out,
    fileLine(RERUN_FILE, rerunMs.value),
    [['   ✓', 'green'], [` ${suite} `], [`(${count})`, 'dim']],
    ...suiteTests.map((test): Line => [['     ✓', 'green'], [` ${test}`]]),
    [],
    ...summary([1, 1], [count, count], now, time, '  '),
    ...done,
  ]
})

// The widest line sets the font size, so no line is cut off.
const text = (line: Line) => line.map(([t]) => t).join('')
const columns = Math.max(
  ...[
    banner,
    hints,
    ...summary([0, 0], [0, 0], '00:00:00', [['10.00s'], [' (import 68%, transform 19%, tests 13%)']], '  '),
    ...files.map((_, i) => fileLine(i, 99)),
    ...files.map((_, i) => runningLine(i, undefined)),
  ].map((line) => text(line).length),
)
// The tallest screen, a finished rerun, sets the height, so the panel never jumps.
const rows = 12 + suiteTests.length

let timers: ReturnType<typeof setTimeout>[] = []
let visible = false
let started = false
let pending: (() => void) | undefined
let observer: IntersectionObserver | undefined
let firstStartedAt = 0

// How long each finished screen stays before the next save.
const HOLD = 2800

// Steps wait while the panel is off screen, so nothing is missed.
function later(ms: number, step: () => void) {
  timers.push(
    setTimeout(() => {
      if (visible) step()
      else pending = step
    }, ms),
  )
}

// Starts a run's clock: `Start at` is the screenshot's time plus the seconds
// since the first run, and `Duration` counts up from zero.
function begin(next: Trigger) {
  const now = performance.now()
  if (next === 'start') firstStartedAt = now
  trigger.value = next
  running.value = true
  elapsed.value = 0
  startAt.value = clock(START + Math.round((now - firstStartedAt) / 1000))
  return now
}

// Every file runs: three workers take the files in turn, and each file's tests
// finish one to a few at a time. Then the test file is saved.
function runAll(next: Trigger) {
  const begun = begin(next)
  order.value = []
  progress.value = files.map(() => undefined)
  if (next === 'source') reruns.value++
  let queued = 0
  const take = () => {
    if (queued < files.length) progress.value[queued++] = 0
  }
  for (let worker = 0; worker < 3; worker++) take()
  const tick = () => {
    elapsed.value = performance.now() - begun
    files.forEach((file, i) => {
      const done = progress.value[i]
      if (done === undefined || order.value.includes(i)) return
      progress.value[i] = Math.min(file.tests, done + 1 + Math.floor((Math.random() * file.tests) / 6))
      if (progress.value[i] === file.tests) {
        times.value[i] = file.ms + Math.floor(Math.random() * 4)
        order.value.push(i)
        take()
      }
    })
    if (order.value.length < files.length) return later(170, tick)
    running.value = false
    later(HOLD, rerunTest)
  }
  later(170, tick)
}

// Only scopeId.spec.ts reruns, a test at a time. Then a source file is saved.
function rerunTest() {
  const begun = begin('test')
  reruns.value++
  rerunDone.value = 0
  const tick = () => {
    elapsed.value = performance.now() - begun
    rerunDone.value++
    if (rerunDone.value < suiteTests.length) return later(240, tick)
    rerunMs.value = 4 + Math.floor(Math.random() * 4)
    running.value = false
    later(HOLD, () => runAll('source'))
  }
  later(240, tick)
}

onMounted(() => {
  if (!root.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  running.value = true
  order.value = []
  progress.value = files.map(() => undefined)
  elapsed.value = 0
  observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      if (!visible) return
      if (!started && entry.intersectionRatio >= 0.5) {
        started = true
        runAll('start')
      } else if (pending) {
        const step = pending
        pending = undefined
        step()
      }
    },
    { threshold: [0, 0.5] },
  )
  observer.observe(root.value)
})

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  observer?.disconnect()
})
</script>

<template>
  <div
    ref="root"
    class="vitest"
    role="img"
    aria-label="Terminal: Vitest runs 5 test files and all 71 tests pass. It then waits for file changes, and when a test file is saved it reruns only that file."
  >
    <div class="screen" aria-hidden="true" :style="{ '--columns': columns, '--rows': rows }">
      <div v-for="(line, i) in lines" :key="i" class="line"><span v-for="([part, tone], j) in line" :key="j" :class="tone">{{ part }}</span></div>
    </div>
  </div>
</template>

<style scoped>
.vitest {
  container-type: inline-size;
  overflow: hidden;
  border-radius: 4px 0 0 4px;
  background: #14131b;
  color: #fff;
  font-family: var(--font-mono);
}
/* KH Teka Mono is 0.62em per column; the padding is 1.5em a side, plus a
   little slack for the ✓ and ❯ glyphs. */
.screen {
  --line: 1.75em;
  box-sizing: border-box;
  min-height: calc(var(--rows) * var(--line) + 2.6em);
  padding: 1.3em 1.5em;
  font-size: min(14px, 100cqw / (var(--columns) * 0.62 + 3.5));
}
.line {
  height: var(--line);
  line-height: var(--line);
  white-space: pre;
}
/* Terminal labels: dark text on a colored background. */
.label {
  padding: 0.15em 0;
  border-radius: 0.2em;
  color: #0b0b0f;
}
.on-green {
  background: #2fd06b;
}
.on-blue {
  background: #8c9fff;
}
.green {
  color: #2fd06b;
}
.blue {
  color: #8c9fff;
}
.yellow {
  color: #fcd34d;
}
.dim {
  color: #8a8794;
}
.faint {
  opacity: 0.6;
}
.bold {
  font-weight: 700;
}
</style>
