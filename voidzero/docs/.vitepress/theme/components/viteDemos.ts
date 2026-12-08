// Timings and data for the Vite demos (ViteHotUpdate, ViteOnDemand, ViteCreate).
// Each demo draws itself from `time`, in seconds since it started. The /vite page
// loops each one; ViteShowcase, the homepage's Vite panel, plays them in turn.
// Code, file names, request names and timings are examples.

export type Segment = [text: string, tone?: string]
export type Line = Segment[]

// Hot update: the counter is clicked to 3, the heading is edited and saved,
// and the page updates in place with the counter still at 3.
export const HMR = { duration: 8, clicks: [0.9, 1.4, 1.9], select: 2.7, type: 3.1, save: 4.4 }

// Served on demand: the browser asks for each module as it reaches an import.
// Opening Settings requests its modules only then.
export const NET = { duration: 8, click: 4.4, scale: 6 }
export const requests = [
  { name: 'localhost', type: 'document', at: 0.3, ms: 4 },
  { name: 'client', type: 'script', at: 0.5, ms: 3 },
  { name: 'main.tsx', type: 'script', at: 0.55, ms: 5 },
  { name: 'react.js?v=8a4f1c2e', type: 'script', at: 0.85, ms: 2 },
  { name: 'react-dom_client.js?v=8a4f1c2e', type: 'script', at: 0.87, ms: 2 },
  { name: 'App.tsx', type: 'script', at: 0.9, ms: 6 },
  { name: 'index.css', type: 'script', at: 0.93, ms: 3 },
  { name: 'Home.tsx', type: 'script', at: 1.2, ms: 5 },
  { name: 'Settings.tsx', type: 'script', at: 4.6, ms: 6 },
  { name: 'Chart.tsx', type: 'script', at: 4.85, ms: 4 },
]

// Any framework: `npm create vite@latest`, picking a different framework each
// time. The prompts, options, links and hints are copied from create-vite's
// source (vitejs/vite main, packages/create-vite/src/index.ts, create-vite
// 9.4.0), drawn the way @clack/prompts draws a select.
export const frameworks: Segment[] = [
  ['Vanilla', 'yellow'],
  ['Vue', 'green'],
  ['React', 'cyan'],
  ['Preact', 'magenta'],
  ['Lit', 'red-bright'],
  ['Svelte', 'red'],
  ['Solid', 'blue'],
  ['Ember', 'red-bright'],
  ['Qwik', 'blue-bright'],
  ['Angular', 'red'],
  ['Marko', 'magenta'],
  ['Others'],
]
export interface Variant {
  label: string
  tone: string
  link?: string
  hint?: string
}
export const picks: Array<{ framework: number; choice: number; variants: Variant[] }> = [
  {
    framework: 1,
    choice: 3,
    variants: [
      { label: 'TypeScript', tone: 'blue' },
      { label: 'JavaScript', tone: 'yellow' },
      { label: 'Official Vue Starter ↗', tone: 'green', hint: 'npm create vue@latest' },
      { label: 'Nuxt ↗', tone: 'green-bright', link: 'https://nuxt.com', hint: 'npm exec nuxi init' },
      { label: 'Vike ↗', tone: 'green-bright', link: 'https://vike.dev', hint: 'npm create -- vike@latest --vue' },
    ],
  },
  {
    framework: 2,
    choice: 0,
    variants: [
      { label: 'TypeScript', tone: 'blue' },
      { label: 'TypeScript + React Compiler', tone: 'blue' },
      { label: 'JavaScript', tone: 'yellow' },
      { label: 'JavaScript + React Compiler', tone: 'yellow' },
      { label: 'RSC', tone: 'magenta' },
      { label: 'React Router v7 ↗', tone: 'cyan', link: 'https://reactrouter.com' },
      { label: 'TanStack Start ↗', tone: 'cyan', link: 'https://tanstack.com/start' },
      { label: 'TanStack Router ↗', tone: 'cyan', link: 'https://tanstack.com/router' },
      { label: 'RedwoodSDK ↗', tone: 'cyan', link: 'https://rwsdk.com' },
      { label: 'Vike ↗', tone: 'cyan', link: 'https://vike.dev' },
    ],
  },
  {
    framework: 5,
    choice: 2,
    variants: [
      { label: 'TypeScript', tone: 'blue' },
      { label: 'JavaScript', tone: 'yellow' },
      { label: 'SvelteKit ↗', tone: 'red', hint: 'npm exec sv create' },
    ],
  },
  {
    framework: 9,
    choice: 1,
    variants: [
      { label: 'Angular ↗', tone: 'red', hint: 'npm exec @angular/cli@latest new' },
      { label: 'Analog ↗', tone: 'yellow', hint: 'npm create analog@latest' },
    ],
  },
]
// Seconds: before the cursor moves, per row it moves, before Enter, per variant
// row, and holding on the chosen variant.
export const PICK = { wait: 0.6, row: 0.16, enter: 0.45, variantRow: 0.22, hold: 2.2 }
export const schedule = (() => {
  let start = 0
  return picks.map((pick) => {
    const submit = start + PICK.wait + pick.framework * PICK.row + PICK.enter
    const end = submit + PICK.wait + pick.choice * PICK.variantRow + PICK.hold
    const entry = { ...pick, start, submit, end }
    start = end
    return entry
  })
})()
export const CREATE_DURATION = schedule[schedule.length - 1].end
// Where the homepage splits the picks: Vue and React on one turn, Svelte and
// Angular on the next.
export const CREATE_SPLIT = schedule[2].start
