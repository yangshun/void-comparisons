<script setup lang="ts">
import ViteShowcase from './ViteShowcase.vue'
import oxcIcon from '@assets/icons/oxc-light.svg'
import rolldownIcon from '@assets/icons/rolldown-light.svg'
import viteIcon from '@assets/icons/vite-light.svg'
import viteplusIcon from '@assets/icons/viteplus-light.svg'
import vitestIcon from '@assets/icons/vitest-light.svg'
import voidIcon from '@assets/icons/void-light.svg'
import Eyebrow from '@components/shared/Eyebrow.vue'
import RiveAnimation from '@components/shared/RiveAnimation.vue'
import { Icon } from '@iconify/vue'
import { type Component, onMounted, onUnmounted, ref } from 'vue'

import oxcBg from '../assets/backgrounds/oxc.jpg'
import rolldownBg from '../assets/backgrounds/rolldown.jpg'
import viteBg from '../assets/backgrounds/vite.jpg'
import viteplusBg from '../assets/backgrounds/viteplus.jpg'
import vitestBg from '../assets/backgrounds/vitest.jpg'
import { media } from '../media'
import DeployedApp from './DeployedApp.vue'
import VitestRun from './VitestRun.vue'
import { deploy } from '../terminal/demos'
import TerminalPlayer from '../terminal/TerminalPlayer.vue'
import RolldownBuild from './RolldownBuild.vue'
import ViteplusTerminal from './ViteplusTerminal.vue'
import type { TerminalDemo } from '../terminal/timeline'

interface Project {
  name: string
  icon: string
  heading: string
  description: string
  link: string
  repo: string
  stars?: string
  contributors?: string
  background: string
  image?: string
  /** A component played in place of `image`. */
  animation?: Component
  /** Played in place of `image`. */
  terminal?: TerminalDemo
  /** A browser window with an `open` prop, opened once `terminal` finishes. */
  site?: Component
  imageClass?: string
  minHeight: string
  stageClass: string
  frameClass: string
}

const projects: Project[] = [
  {
    name: 'Void',
    icon: voidIcon,
    heading: 'Build with Vite. Deploy with Void.',
    description:
      'Void is a CLI, platform, and full-stack SDK that unifies building and deploying Vite apps on Cloudflare.',
    link: 'https://void.cloud/',
    repo: 'https://github.com/voidzero-dev/void',
    background: media.voidBackground,
    terminal: deploy,
    site: DeployedApp,
    minHeight: 'min-h-[16rem]',
    stageClass: 'justify-center',
    frameClass: 'rounded-tl rounded-bl',
  },
  {
    name: 'Vite+',
    icon: viteplusIcon,
    heading: 'The unified toolchain for the web',
    description:
      'Vite+ is the entry point to web application development that manages your runtime, package manager, and frontend toolchain.',
    link: 'https://viteplus.dev',
    repo: 'https://github.com/voidzero-dev/vite-plus',
    stars: '6.8k',
    contributors: '136',
    background: viteplusBg,
    image: media.panels.viteplus,
    minHeight: 'min-h-[16rem]',
    stageClass: 'justify-center',
    frameClass: 'rounded-tl rounded-bl',
  },
  {
    name: 'Vite',
    icon: viteIcon,
    heading: 'The build tool for the web',
    description:
      'Vite is the default choice for single-page web applications and the foundation for fullstack frameworks like TanStack Start, Nuxt, SvelteKit and more.',
    link: 'https://vite.dev',
    repo: 'https://github.com/vitejs/vite',
    stars: '84.5k',
    contributors: '1,402',
    background: viteBg,
    animation: ViteShowcase,
    minHeight: 'min-h-[16rem]',
    stageClass: 'justify-center',
    frameClass: 'rounded-tl rounded-bl',
  },
  {
    name: 'Vitest',
    icon: vitestIcon,
    heading: 'The next-generation test runner',
    description:
      'Vitest is a feature-rich test runner that understands your Vite config, is Jest-compatible, and works out-of-the-box with TypeScript & ESM.',
    link: 'https://vitest.dev',
    repo: 'https://github.com/vitest-dev/vitest',
    stars: '17.7k',
    contributors: '849',
    background: vitestBg,
    image: media.panels.vitest,
    minHeight: 'min-h-[18rem]',
    stageClass: 'justify-center',
    frameClass: 'rounded-tl rounded-bl',
  },
  {
    name: 'Rolldown',
    icon: rolldownIcon,
    heading: 'The blazing fast JavaScript bundler',
    description:
      'Rolldown is a Rust-based bundler with Rollup-compatible API, and esbuild-equivalent performance & feature set. It also powers Vite version 8 and above.',
    link: 'https://rolldown.rs',
    repo: 'https://github.com/rolldown/rolldown',
    stars: '14.2k',
    contributors: '262',
    background: rolldownBg,
    image: media.panels.rolldown,
    minHeight: 'min-h-[22rem]',
    stageClass: 'justify-center',
    frameClass: 'rounded-tl rounded-bl',
  },
  {
    name: 'Oxc',
    icon: oxcIcon,
    heading: 'The fastest JavaScript language toolchain',
    description:
      'Oxc is the foundation of our unified toolchain. It includes linter (oxlint), formatter (oxfmt), parser, resolver, transformer, and minifier, all with state-of-the-art performance.',
    link: 'https://oxc.rs',
    repo: 'https://github.com/oxc-project/oxc',
    stars: '23.8k',
    contributors: '511',
    background: oxcBg,
    minHeight: 'min-h-[22rem]',
    stageClass: 'justify-center',
    frameClass: '',
  },
]

// `active` is the panel highlighted in the sidebar. `revealed` records which
// panels have reached the middle of the viewport: as on voidzero.dev, their
// background and screenshot stay shown after that, so by the end of the
// section every panel shows its background.
const active = ref(0)
const revealed = ref(projects.map((_, i) => i === 0))
const panels = ref<HTMLElement[]>([])
const list = ref<HTMLElement>()
let observers: IntersectionObserver[] = []

// Terminal players by panel index. A panel loops by replaying its terminal
// once its site is done.
const players = ref<Array<InstanceType<typeof TerminalPlayer> | null>>([])
// Whether each panel's terminal is on its final frame, which opens its site.
// Terminals start there, so the server HTML shows the finished scene.
const finished = ref(projects.map(() => true))

// PREVIEW ONLY. DO NOT SHIP. While the animations are being reviewed, each
// panel's "Explore" button is replaced by an "Explore more animations"
// button that opens that project's example page in this clone. Panels without
// an example page have no button. Before shipping, delete this map and restore
// the button on every panel: no v-if, the href `project.link` and the label
// "Explore {{ project.name }}".
const examplePages: Partial<Record<string, string>> = {
  'Vite+': '/viteplus',
  Vite: '/vite',
  Vitest: '/vitest',
  Rolldown: '/rolldown',
}

function select(i: number) {
  panels.value[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

// Called whenever a panel crosses the middle of the viewport or the section
// enters or leaves it. Reading positions, not just the observer entries, keeps
// the result right after a jump that skips several panels.
function update() {
  const line = window.innerHeight / 2
  const bounds = list.value?.getBoundingClientRect()
  const onScreen = bounds && bounds.bottom > 0 && bounds.top < window.innerHeight
  let current = 0
  panels.value.forEach((panel, i) => {
    if (panel.getBoundingClientRect().top <= line) {
      current = i
      revealed.value[i] = true
    }
  })
  // The sidebar goes back to the first project once the section is off screen.
  active.value = onScreen ? current : 0
}

onMounted(() => {
  const middle = new IntersectionObserver(update, { rootMargin: '-50% 0px -50% 0px' })
  panels.value.forEach((panel) => middle.observe(panel))
  const section = new IntersectionObserver(update)
  if (list.value) section.observe(list.value)
  observers = [middle, section]
})
onUnmounted(() => observers.forEach((o) => o.disconnect()))
</script>

<template>
  <section data-theme="dark" class="bg-primary">
    <Eyebrow title="OSS" :ticks="false" />
    <section class="wrapper wrapper--ticks border-t px-10 h-48 sm:h-90 flex flex-col justify-center gap-5">
      <h2 class="text-start text-white">Open Source</h2>
      <p class="max-w-md text-balance text-white/70">
        We are the creators, maintainers, and contributors of some of the most critical infrastructure
        projects in the JavaScript ecosystem.
      </p>
    </section>
    <section class="wrapper wrapper--ticks border-t flex">
      <div class="w-72 p-10 sticky top-0 self-start hidden md:flex flex-col">
        <ul class="flex flex-col gap-4">
          <li
            v-for="(project, i) in projects"
            :key="project.name"
            class="transition-all duration-500 ease-out"
            :class="{ 'opacity-40 grayscale': i !== active }"
          >
            <button
              type="button"
              class="flex gap-4 text-base cursor-pointer bg-transparent border-none p-0"
              @click="select(i)"
            >
              <img :src="project.icon" :alt="project.name" class="size-6" />
              {{ project.name }}
            </button>
          </li>
        </ul>
      </div>
      <div ref="list" class="w-full md:border-l border-nickel">
        <div
          v-for="(project, i) in projects"
          :key="project.name"
          ref="panels"
          class="grid lg:grid-cols-2 w-full"
          :class="{ 'border-t border-nickel': i > 0 }"
          :data-project="i"
        >
          <div class="flex flex-col p-10 justify-between gap-10 lg:gap-20">
            <div class="flex flex-col gap-5 max-w-[20rem]">
              <span class="text-grey text-xs font-mono uppercase tracking-wide">{{ project.name }}</span>
              <h4 class="text-white text-pretty">{{ project.heading }}</h4>
              <p class="text-white/70 text-base max-w-[25rem] text-pretty">{{ project.description }}</p>
              <!-- PREVIEW ONLY, DO NOT SHIP: the v-if, the href and the label.
                   The shipped button shows on every panel, with the href
                   `project.link` and the label "Explore {{ project.name }}".
                   See `examplePages`. -->
              <a
                v-if="examplePages[project.name]"
                :href="examplePages[project.name]"
                target="_blank"
                rel="noopener noreferrer"
                class="button button--sm inline-block w-fit mt-5"
              >
                Explore more animations
              </a>
            </div>
            <div class="flex gap-4 divide-nickel items-center bg-slate px-3 py-1 w-fit rounded-sm">
              <a :href="project.repo" target="_blank" rel="noopener noreferrer">
                <Icon icon="simple-icons:github" aria-label="GitHub" class="size-5 text-white" />
              </a>
              <template v-if="project.stars">
                <div class="flex gap-1 items-baseline">
                  <span class="text-white font-medium tracking-tight">{{ project.stars }}</span>
                  <span class="text-grey text-base tracking-tight">stars</span>
                </div>
                <div class="flex gap-1 items-baseline">
                  <span class="text-white font-medium tracking-tight">{{ project.contributors }}</span>
                  <span class="text-grey text-base tracking-tight">contributors</span>
                </div>
              </template>
              <div v-else class="flex gap-1 items-baseline">
                <span class="text-[#CB00E8] text-base tracking-tight">new</span>
              </div>
            </div>
          </div>
          <div class="flex flex-col sm:min-h-[30rem]" :class="project.minHeight">
            <div class="relative pl-10 h-full flex flex-col overflow-clip" :class="project.stageClass">
              <div
                class="absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-out"
                :class="revealed[i] ? 'opacity-100' : 'opacity-0'"
                :style="{ backgroundImage: `url(${project.background})` }"
              />
              <!-- At least 75% of the panel's height, with at least the 40px
                   left gap above and below. The terminal stretches to fill. -->
              <div
                v-if="project.image || project.terminal || project.animation"
                class="grid grid-cols-1 my-10 min-h-[min(75%,100%_-_5rem)] p-2 relative bg-slate outline-1 outline-offset-[2px] outline-white/20 transition-transform duration-700 ease-out z-10"
                :class="[project.frameClass, revealed[i] ? 'translate-x-0' : 'translate-x-10']"
              >
                <TerminalPlayer
                  v-if="project.terminal"
                  :ref="(player) => (players[i] = player as InstanceType<typeof TerminalPlayer> | null)"
                  :demo="project.terminal"
                  :class="project.imageClass"
                  @finished="(done) => (finished[i] = done)"
                />
                <ViteplusTerminal v-else-if="project.name === 'Vite+'" />
                <component :is="project.animation" v-else-if="project.animation" />
                <VitestRun v-else-if="project.name === 'Vitest'" />
                <RolldownBuild v-else-if="project.name === 'Rolldown'" class="w-full" />
                <img v-else loading="lazy" :src="project.image" alt="terminal" :class="project.imageClass" />
                <!-- Over the terminal, 24px in from each of its edges. -->
                <component
                  :is="project.site"
                  v-if="project.site"
                  :open="finished[i]"
                  class="absolute inset-8"
                  @done="players[i]?.replay()"
                />
              </div>
              <div
                v-else
                class="relative transition-transform duration-700 ease-out z-10"
                :class="revealed[i] ? 'translate-x-0' : 'translate-x-10'"
              >
                <RiveAnimation :desktop-src="media.oxcAnimation" :desktop-width="480" :desktop-height="480" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </section>
</template>
