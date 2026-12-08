<script setup lang="ts">
// The app that `void deploy` puts online in the Void panel: one Void app with
// sign-in and four pages, each using a different part of Void's
// full-stack SDK. Once `open` turns true a scripted cursor signs in and plays
// a short scene on each tab in turn, then emits `done` so the panel can loop.
// A visitor can click a tab to play its scene; `done` then waits until they
// have been idle for a while. Until it opens, and without JavaScript, every
// page shows its final state.
// The data is made up. Sizes are in em, so it scales with the browser window.
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch, type Ref } from 'vue'
import BrowserWindow from './BrowserWindow.vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ done: [] }>()

type Tab = 'todos' | 'poll' | 'chat' | 'photos'
const tabs: Array<{ id: Tab; label: string; title: string; module: string }> = [
  { id: 'todos', label: 'Todos', title: 'Your tasks', module: 'void/db' },
  { id: 'poll', label: 'Poll', title: 'What should we build next?', module: 'void/live' },
  { id: 'chat', label: 'Chat', title: 'Assistant', module: 'void/ai' },
  { id: 'photos', label: 'Photos', title: 'Photos', module: 'void/storage' },
]

const page = ref<HTMLElement>()
const signedIn = ref(true)
const signingIn = ref(false)
const tab = ref<Tab>('photos')
const current = computed(() => tabs.find((item) => item.id === tab.value)!)
// Bumped on every navigation, to rerun the browser's loading bar.
const loads = ref(0)
const address = computed(() => `acme.orange-cloud.workers.dev/${signedIn.value ? tab.value : 'sign-in'}`)
const focus = ref<'' | 'todo' | 'chat'>('')
const cursor = reactive({ x: 0, y: 0, shown: false, down: false, duration: 0 })

// Todos: a loader reads the list from D1, and actions add and tick off tasks.
interface Todo {
  id: string
  title: string
  done: boolean
}
const todos = ref<Array<Todo>>([])
const todoDraft = ref('')
const adding = ref(false)
const saved = ref('')
const doneCount = computed(() => todos.value.filter((todo) => todo.done).length)
function startTodos() {
  todos.value = [
    { id: 'database', title: 'Set up the database', done: true },
    { id: 'sign-in', title: 'Add sign-in', done: false },
    { id: 'ship', title: 'Ship it', done: false },
  ]
  todoDraft.value = ''
  adding.value = false
  saved.value = ''
}
function endTodos() {
  startTodos()
  todos.value[1].done = true
  todos.value.push({ id: 'invite', title: 'Invite the team', done: false })
}

// Poll: votes from other visitors arrive live.
const options = [
  { id: 'dark', label: 'Dark mode' },
  { id: 'offline', label: 'Offline sync' },
  { id: 'calendar', label: 'Calendar view' },
]
const votes = reactive<Record<string, number>>({})
const myVote = ref('')
// Bumped on every vote, to pulse the live dot.
const pulse = ref(0)
const totalVotes = computed(() => options.reduce((total, option) => total + votes[option.id], 0))
const percent = (id: string) => Math.round((votes[id] / totalVotes.value) * 100)
function startPoll() {
  Object.assign(votes, { dark: 52, offline: 43, calendar: 31 })
  myVote.value = ''
}
function endPoll() {
  Object.assign(votes, { dark: 54, offline: 46, calendar: 32 })
  myVote.value = 'offline'
}
function vote(id: string) {
  votes[id]++
  pulse.value++
}

// Chat: Workers AI answers from the task list, streamed word by word.
interface Message {
  from: 'me' | 'ai'
  text: string
  typing?: boolean
}
const question = "What's left before launch?"
const answer = 'Two tasks are still open: Ship it and Invite the team. Want me to draft the invite?'
const messages = ref<Array<Message>>([])
const chatDraft = ref('')
function startChat() {
  messages.value = []
  chatDraft.value = ''
}
function endChat() {
  messages.value = [
    { from: 'me', text: question },
    { from: 'ai', text: answer },
  ]
  chatDraft.value = ''
}

// Photos: uploads go to R2, then a queue job makes the thumbnail.
interface Photo {
  id: string
  hue: number
  state: 'ready' | 'uploading' | 'resizing'
  progress: number
}
const photos = ref<Array<Photo>>([])
const readyCount = computed(() => photos.value.filter((photo) => photo.state === 'ready').length)
const photo = (id: string, hue: number): Photo => ({ id, hue, state: 'ready', progress: 100 })
function startPhotos() {
  photos.value = [photo('dusk', 265), photo('bloom', 330), photo('lake', 200)]
}
function endPhotos() {
  startPhotos()
  photos.value.push(photo('sunset', 25))
}
// A sky, a sun and a hill, tinted by `hue`.
const photoImage = (hue: number) => ({
  background: [
    `radial-gradient(circle at 72% 32%, hsl(${hue + 40} 95% 88%) 0 11%, transparent 12%)`,
    `radial-gradient(ellipse 80% 55% at 25% 105%, hsl(${hue + 20} 45% 28%) 0 99%, transparent 100%)`,
    `linear-gradient(165deg, hsl(${hue} 75% 72%), hsl(${hue + 35} 70% 46%))`,
  ].join(', '),
})

function finish() {
  signedIn.value = true
  signingIn.value = false
  tab.value = 'photos'
  endTodos()
  endPoll()
  endChat()
  endPhotos()
}
function reset() {
  signedIn.value = false
  signingIn.value = false
  tab.value = 'todos'
  startTodos()
  startPoll()
  startChat()
  startPhotos()
}
finish()

// A scene is an async script that waits with `wait`. Starting another scene,
// or closing the window, clears the pending timers, so the old one stops.
type Wait = (ms: number) => Promise<void>
const timers = new Set<ReturnType<typeof setTimeout>>()
function stop() {
  timers.forEach(clearTimeout)
  timers.clear()
  cursor.shown = false
  cursor.down = false
  focus.value = ''
}
function play(scene: (wait: Wait) => Promise<void>) {
  stop()
  const wait: Wait = (ms) =>
    new Promise((resolve) => {
      const timer = setTimeout(() => {
        timers.delete(timer)
        resolve()
      }, ms)
      timers.add(timer)
    })
  scene(wait)
}

// Where `name` is, in px from the top left of the page. The window may still be
// scaled by its opening transition, so screen distances are scaled back.
function locate(name: string) {
  const root = page.value
  const element = root?.querySelector(`[data-target="${name}"]`)
  if (!root || !element) return undefined
  const box = element.getBoundingClientRect()
  const origin = root.getBoundingClientRect()
  const scale = origin.width / root.offsetWidth || 1
  return {
    x: (box.left - origin.left + box.width / 2) / scale,
    y: (box.top - origin.top + box.height / 2) / scale,
  }
}
async function moveTo(name: string, ms: number, wait: Wait) {
  await nextTick()
  const point = locate(name)
  if (point) {
    cursor.duration = ms
    Object.assign(cursor, point)
  }
  await wait(ms)
}
async function click(wait: Wait) {
  cursor.down = true
  await wait(120)
  cursor.down = false
  await wait(80)
}
async function type(into: Ref<string>, text: string, wait: Wait, delay = 45) {
  for (const character of text) {
    into.value += character
    await wait(delay)
  }
}
function navigate(to: Tab) {
  tab.value = to
  loads.value++
}
async function goTo(to: Tab, wait: Wait) {
  await moveTo(`tab-${to}`, 500, wait)
  await click(wait)
  navigate(to)
  await wait(450)
}

async function signInScene(wait: Wait) {
  // The window takes about a second to rise and load the page.
  await wait(1100)
  const root = page.value!
  cursor.duration = 0
  Object.assign(cursor, { x: root.offsetWidth * 0.78, y: root.offsetHeight * 0.9, shown: true })
  await wait(150)
  await moveTo('sign-in', 650, wait)
  await click(wait)
  signingIn.value = true
  await wait(700)
  signingIn.value = false
  signedIn.value = true
  navigate('todos')
  await wait(600)
}
async function todosScene(wait: Wait) {
  startTodos()
  await moveTo('todo-input', 500, wait)
  await click(wait)
  focus.value = 'todo'
  await type(todoDraft, 'Invite the team', wait)
  await wait(200)
  await moveTo('todo-add', 400, wait)
  await click(wait)
  focus.value = ''
  adding.value = true
  await wait(400)
  todos.value.push({ id: 'invite', title: 'Invite the team', done: false })
  todoDraft.value = ''
  adding.value = false
  saved.value = 'invite'
  await wait(500)
  await moveTo('todo-sign-in', 450, wait)
  await click(wait)
  todos.value.find((todo) => todo.id === 'sign-in')!.done = true
  await wait(700)
}
async function pollScene(wait: Wait) {
  startPoll()
  await wait(400)
  vote('dark')
  await moveTo('poll-offline', 550, wait)
  await click(wait)
  myVote.value = 'offline'
  vote('offline')
  for (const id of ['offline', 'calendar', 'dark', 'offline']) {
    await wait(400)
    vote(id)
  }
  await wait(500)
}
async function chatScene(wait: Wait) {
  startChat()
  await moveTo('chat-input', 500, wait)
  await click(wait)
  focus.value = 'chat'
  await type(chatDraft, question, wait, 40)
  await wait(200)
  await moveTo('chat-send', 350, wait)
  await click(wait)
  focus.value = ''
  messages.value.push({ from: 'me', text: question })
  chatDraft.value = ''
  await wait(350)
  messages.value.push({ from: 'ai', text: '', typing: true })
  const reply = messages.value[messages.value.length - 1]
  await wait(650)
  reply.typing = false
  for (const [index, word] of answer.split(' ').entries()) {
    reply.text += (index ? ' ' : '') + word
    await wait(65)
  }
  await wait(700)
}
async function photosScene(wait: Wait) {
  startPhotos()
  await moveTo('photo-upload', 500, wait)
  await click(wait)
  photos.value.push({ ...photo('sunset', 25), state: 'uploading', progress: 0 })
  const upload = photos.value[photos.value.length - 1]
  while (upload.progress < 100) {
    await wait(90)
    upload.progress += 10
  }
  upload.state = 'resizing'
  await wait(800)
  upload.state = 'ready'
  await wait(600)
}
const scenes: Record<Tab, (wait: Wait) => Promise<void>> = {
  todos: todosScene,
  poll: pollScene,
  chat: chatScene,
  photos: photosScene,
}

async function tour(wait: Wait) {
  await signInScene(wait)
  await todosScene(wait)
  for (const next of ['poll', 'chat', 'photos'] as const) {
    await goTo(next, wait)
    await scenes[next](wait)
  }
  cursor.shown = false
  await wait(2500)
  emit('done')
}

// A visitor's click plays that tab's scene, starting the cursor on the tab.
// With reduced motion it shows the tab's final state instead.
function visit(to: Tab) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stop()
    navigate(to)
    ;({ todos: endTodos, poll: endPoll, chat: endChat, photos: endPhotos })[to]()
    return
  }
  const start = locate(`tab-${to}`)
  play(async (wait) => {
    navigate(to)
    if (start) {
      cursor.duration = 0
      Object.assign(cursor, start, { shown: true })
    }
    await wait(450)
    await scenes[to](wait)
    cursor.shown = false
    await wait(6000)
    emit('done')
  })
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      play(tour)
    } else {
      stop()
      reset()
    }
  },
)
onBeforeUnmount(stop)
</script>

<template>
  <BrowserWindow :address="address" :open="open" :loads="loads">
    <div ref="page" class="app">
      <div v-if="!signedIn" class="app-sign-in">
        <span class="app-mark app-mark--large" />
        <span class="app-heading">Welcome to Acme</span>
        <span class="app-muted">Sign in to open your workspace.</span>
        <button type="button" tabindex="-1" class="app-sign-in-button" data-target="sign-in">
          <span v-if="signingIn" class="app-spinner" />
          {{ signingIn ? 'Signing in…' : 'Sign in' }}
        </button>
        <span class="app-module">void/auth</span>
      </div>

      <template v-else>
        <div class="app-header">
          <span class="app-logo"><span class="app-mark" />Acme</span>
          <span class="app-tabs">
            <button
              v-for="item in tabs"
              :key="item.id"
              type="button"
              tabindex="-1"
              class="app-tab"
              :class="{ 'is-active': tab === item.id }"
              :data-target="`tab-${item.id}`"
              @click="visit(item.id)"
            >
              {{ item.label }}
            </button>
          </span>
          <span class="app-avatar">A</span>
        </div>

        <div :key="tab" class="app-body">
          <div class="app-title">
            <span class="app-heading">{{ current.title }}</span>
            <span class="app-module">{{ current.module }}</span>
          </div>

          <template v-if="tab === 'todos'">
            <span class="app-muted">{{ doneCount }} of {{ todos.length }} done</span>
            <div class="app-form">
              <span class="app-input" :class="{ 'is-focused': focus === 'todo' }" data-target="todo-input">
                {{ todoDraft }}<span v-if="focus === 'todo'" class="app-caret" /><span
                  v-if="!todoDraft"
                  class="app-placeholder"
                  >Add a task…</span
                >
              </span>
              <span class="app-button" :class="{ 'is-pending': adding }" data-target="todo-add">Add</span>
            </div>
            <div class="app-list">
              <div v-for="todo in todos" :key="todo.id" class="app-todo" :class="{ 'is-done': todo.done }">
                <span class="app-check" :data-target="`todo-${todo.id}`">
                  <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </span>
                <span class="app-todo-title">{{ todo.title }}</span>
                <span v-if="saved === todo.id" class="app-saved">✓ Saved</span>
              </div>
            </div>
          </template>

          <template v-else-if="tab === 'poll'">
            <span class="app-muted"><i :key="pulse" class="app-live" />Live · {{ totalVotes }} votes</span>
            <div class="app-poll">
              <div
                v-for="option in options"
                :key="option.id"
                class="app-option"
                :class="{ 'is-mine': myVote === option.id }"
                :data-target="`poll-${option.id}`"
              >
                <span class="app-option-label">
                  <span>
                    {{ option.label }}<span v-if="myVote === option.id" class="app-tag">Your vote</span>
                  </span>
                  <span class="app-number">{{ percent(option.id) }}%</span>
                </span>
                <span class="app-bar"><i :style="{ width: `${percent(option.id)}%` }" /></span>
              </div>
            </div>
          </template>

          <div v-else-if="tab === 'chat'" class="app-chat">
            <div class="app-messages">
              <span v-if="!messages.length" class="app-muted app-empty">Ask anything about your workspace.</span>
              <div
                v-for="(message, index) in messages"
                :key="index"
                class="app-message"
                :class="message.from === 'me' ? 'is-me' : 'is-ai'"
              >
                <span v-if="message.typing" class="app-typing"><i /><i /><i /></span>
                <template v-else>{{ message.text }}</template>
              </div>
            </div>
            <div class="app-form">
              <span class="app-input" :class="{ 'is-focused': focus === 'chat' }" data-target="chat-input">
                {{ chatDraft }}<span v-if="focus === 'chat'" class="app-caret" /><span
                  v-if="!chatDraft"
                  class="app-placeholder"
                  >Message…</span
                >
              </span>
              <span class="app-button" data-target="chat-send">Send</span>
            </div>
          </div>

          <template v-else>
            <span class="app-muted">{{ readyCount }} photos</span>
            <div class="app-photos">
              <div
                v-for="item in photos"
                :key="item.id"
                class="app-photo"
                :class="{ 'is-ready': item.state === 'ready' }"
              >
                <i class="app-photo-image" :style="photoImage(item.hue)" />
                <span v-if="item.state === 'uploading'" class="app-photo-status">
                  Uploading {{ item.progress }}%
                  <span class="app-bar"><i :style="{ width: `${item.progress}%` }" /></span>
                </span>
                <span v-else-if="item.state === 'resizing'" class="app-photo-status">
                  <span class="app-spinner" />
                  Resizing…
                </span>
              </div>
              <span class="app-upload" data-target="photo-upload">+ Upload</span>
            </div>
          </template>
        </div>
      </template>

      <span
        class="app-cursor"
        :class="{ 'is-shown': cursor.shown, 'is-down': cursor.down }"
        :style="{ transform: `translate(${cursor.x}px, ${cursor.y}px)`, '--move': `${cursor.duration}ms` }"
      >
        <svg viewBox="0 0 24 24"><path d="M4 2v17l4.5-4.5 3 6.5 2.5-1-3-6.5H17z" /></svg>
      </span>
    </div>
  </BrowserWindow>
</template>

<style scoped>
.app {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  color: #16171d;
  line-height: 1.35;
  user-select: none;
}
.app button {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.app-heading {
  font-size: 1.35em;
  font-weight: 500;
  letter-spacing: -0.01em;
}
.app-muted {
  color: #867e8e;
}
.app-module {
  padding: 0.15em 0.5em;
  border-radius: 0.3em;
  background: #6c3bff14;
  color: #6c3bff;
  font-family: var(--font-mono);
  font-size: 0.8em;
  white-space: nowrap;
}
.app-mark {
  width: 1.1em;
  height: 1.1em;
  border-radius: 0.3em;
  background: linear-gradient(135deg, #a58bff, #6c3bff);
}
.app-mark--large {
  width: 2.6em;
  height: 2.6em;
  margin-bottom: 0.4em;
  border-radius: 0.7em;
}

/* Sign-in */
.app-sign-in {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  text-align: center;
  animation: app-in 0.3s both;
}
.app-sign-in .app-heading {
  font-size: 1.6em;
}
.app .app-sign-in-button {
  display: inline-flex;
  align-items: center;
  gap: 0.55em;
  height: 2.7em;
  margin: 0.7em 0 0.4em;
  padding: 0 1.3em;
  border-radius: 0.5em;
  background: #16171d;
  color: #fff;
  font-weight: 500;
}

/* Header and tabs */
.app-header {
  display: flex;
  flex: none;
  align-items: center;
  gap: 1em;
  height: 3.2em;
  padding: 0 1.4em;
  border-bottom: 1px solid #e7e4ec;
}
.app-logo {
  display: flex;
  align-items: center;
  gap: 0.45em;
  font-weight: 600;
}
.app-tabs {
  display: flex;
  flex: 1;
  justify-content: center;
  gap: 0.2em;
}
.app .app-tab {
  padding: 0.35em 0.75em;
  border-radius: 0.4em;
  color: #867e8e;
  transition: color 0.2s;
}
.app .app-tab:hover {
  color: #16171d;
}
.app .app-tab.is-active {
  background: #16171d0d;
  color: #16171d;
  font-weight: 500;
}
.app-avatar {
  display: grid;
  place-items: center;
  width: 1.9em;
  height: 1.9em;
  border-radius: 50%;
  background: linear-gradient(135deg, #ffb35c, #ff5ca8);
  color: #fff;
  font-size: 0.85em;
  font-weight: 600;
}
.app-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.8em;
  min-height: 0;
  padding: 1.2em 1.6em;
  animation: app-in 0.25s both;
}
.app-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1em;
}

/* Forms */
.app-form {
  display: flex;
  flex: none;
  gap: 0.6em;
}
.app-input {
  display: flex;
  flex: 1;
  align-items: center;
  height: 2.4em;
  padding: 0 0.8em;
  overflow: hidden;
  border: 1px solid #dcd8e3;
  border-radius: 0.5em;
  background: #fff;
  white-space: pre;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}
.app-input.is-focused {
  border-color: #6c3bff;
  box-shadow: 0 0 0 3px #6c3bff26;
}
.app-caret {
  width: 1px;
  height: 1.15em;
  margin: 0 1px;
  background: #16171d;
  animation: app-blink 1s steps(1) infinite;
}
.app-placeholder {
  color: #a9a3b1;
}
.app-button {
  display: inline-flex;
  align-items: center;
  height: 2.4em;
  padding: 0 1.1em;
  border-radius: 0.5em;
  background: #6c3bff;
  color: #fff;
  font-weight: 500;
  transition: opacity 0.15s;
}
.app-button.is-pending {
  opacity: 0.55;
}

/* Todos */
.app-list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid #e7e4ec;
}
.app-todo {
  display: flex;
  align-items: center;
  gap: 0.7em;
  padding: 0.55em 0.1em;
  border-bottom: 1px solid #e7e4ec;
  animation: app-in 0.3s both;
}
.app-check {
  display: grid;
  flex: none;
  place-items: center;
  width: 1.15em;
  height: 1.15em;
  border: 1.5px solid #c9c3d1;
  border-radius: 0.3em;
  transition:
    background-color 0.2s,
    border-color 0.2s;
}
.app-check svg {
  width: 0.85em;
  height: 0.85em;
  fill: none;
  stroke: #fff;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0;
}
.is-done .app-check {
  border-color: #6c3bff;
  background: #6c3bff;
}
.is-done .app-check svg {
  opacity: 1;
}
.app-todo-title {
  transition: color 0.2s;
}
.is-done .app-todo-title {
  color: #a9a3b1;
  text-decoration: line-through;
}
.app-saved {
  margin-left: auto;
  color: #16a34a;
  font-size: 0.85em;
  animation: app-saved 2.6s both;
}

/* Poll */
.app-live {
  display: inline-block;
  width: 0.55em;
  height: 0.55em;
  margin-right: 0.4em;
  border-radius: 50%;
  background: #16a34a;
  animation: app-ping 0.7s ease-out;
}
.app-poll {
  display: flex;
  flex-direction: column;
  gap: 0.6em;
}
.app-option {
  padding: 0.6em 0.8em;
  border: 1px solid #e7e4ec;
  border-radius: 0.6em;
  background: #fff;
  transition: border-color 0.2s;
}
.app-option.is-mine {
  border-color: #6c3bff;
}
.app-option-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.45em;
}
.app-tag {
  margin-left: 0.6em;
  color: #6c3bff;
  font-size: 0.8em;
}
.app-number {
  color: #867e8e;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}
.app-bar {
  display: block;
  height: 0.45em;
  overflow: hidden;
  border-radius: 1em;
  background: #efedf3;
}
.app-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #c9bdff;
  transition: width 0.4s ease-out;
}
.is-mine .app-bar i,
.app-photo-status .app-bar i {
  background: #6c3bff;
}

/* Chat */
.app-chat {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.8em;
  min-height: 0;
}
.app-messages {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  gap: 0.5em;
  min-height: 0;
  overflow: hidden;
}
.app-empty {
  margin: auto;
}
.app-message {
  max-width: 80%;
  padding: 0.55em 0.85em;
  border-radius: 0.8em;
  animation: app-in 0.25s both;
}
.app-message.is-me {
  align-self: flex-end;
  border-bottom-right-radius: 0.25em;
  background: #6c3bff;
  color: #fff;
}
.app-message.is-ai {
  align-self: flex-start;
  border-bottom-left-radius: 0.25em;
  background: #efedf3;
}
.app-typing {
  display: inline-flex;
  gap: 0.25em;
  padding: 0.3em 0;
}
.app-typing i {
  width: 0.4em;
  height: 0.4em;
  border-radius: 50%;
  background: #a9a3b1;
  animation: app-dot 1s infinite;
}
.app-typing i:nth-child(2) {
  animation-delay: 0.15s;
}
.app-typing i:nth-child(3) {
  animation-delay: 0.3s;
}

/* Photos */
.app-photos {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.6em;
}
.app-photo {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 0.5em;
  background: #efedf3;
  animation: app-in 0.3s both;
}
.app-photo-image {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.4s;
}
.is-ready .app-photo-image {
  opacity: 1;
}
.app-photo-status {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.4em;
  color: #867e8e;
  font-size: 0.8em;
}
.app-photo-status .app-bar {
  width: 70%;
}
.app-upload {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4 / 3;
  border: 1.5px dashed #c9c3d1;
  border-radius: 0.5em;
  color: #867e8e;
}
.app-spinner {
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: app-spin 0.7s linear infinite;
}

/* The scripted cursor. Its tip is at (x, y). */
.app-cursor {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 5;
  margin: -0.13em 0 0 -0.27em;
  opacity: 0;
  pointer-events: none;
  transition:
    transform var(--move) cubic-bezier(0.45, 0, 0.2, 1),
    opacity 0.2s;
}
.app-cursor.is-shown {
  opacity: 1;
}
.app-cursor svg {
  display: block;
  width: 1.6em;
  height: 1.6em;
  fill: #16171d;
  stroke: #fff;
  stroke-width: 1.5;
  stroke-linejoin: round;
  filter: drop-shadow(0 1px 1.5px #0006);
  transform-origin: 17% 8%;
  transition: transform 0.1s;
}
.app-cursor.is-down svg {
  transform: scale(0.85);
}

@keyframes app-in {
  from {
    opacity: 0;
    transform: translateY(0.3em);
  }
}
@keyframes app-blink {
  50% {
    opacity: 0;
  }
}
@keyframes app-saved {
  0% {
    opacity: 0;
  }
  10%,
  75% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@keyframes app-ping {
  from {
    box-shadow: 0 0 0 0 #16a34a99;
  }
  to {
    box-shadow: 0 0 0 0.5em #16a34a00;
  }
}
@keyframes app-dot {
  0%,
  60%,
  100% {
    opacity: 0.35;
  }
  30% {
    opacity: 1;
  }
}
@keyframes app-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .app,
  .app * {
    transition: none !important;
    animation: none !important;
  }
}
</style>
