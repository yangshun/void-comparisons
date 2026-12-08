<script setup lang="ts">
import oxcIcon from '@assets/icons/oxc-dark.svg'
import rolldownIcon from '@assets/icons/rolldown-dark.svg'
import viteIcon from '@assets/icons/vite-dark.svg'
import viteplusIcon from '@assets/icons/viteplus-dark.svg'
import vitestIcon from '@assets/icons/vitest-dark.svg'
import voidIcon from '@assets/icons/void-dark.svg'
import NumberFlow from '@number-flow/vue'
import type { Chart } from 'chart.js'
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'

import { media } from '../media'

type Point = { x: number; y: number }

// Figures as shown on voidzero.dev on 8 December 2026. `key` is the series
// name in stats.json.
const projects = [
  { name: 'Vite', key: 'vite', icon: viteIcon, total: 4459686127, weekly: 130.8e6, stars: 84.5e3, contributors: 1402 },
  { name: 'Void', key: 'void', icon: voidIcon, total: 1134577, weekly: 463.1e3, stars: 749, contributors: 60 },
  { name: 'Vite+', key: 'viteplus', icon: viteplusIcon, total: 3651332, weekly: 515.3e3, stars: 6.8e3, contributors: 136 },
  { name: 'Vitest', key: 'vitest', icon: vitestIcon, total: 1969748943, weekly: 62.2e6, stars: 17.7e3, contributors: 849 },
  { name: 'Rolldown', key: 'rolldown', icon: rolldownIcon, total: 347570913, weekly: 31.8e6, stars: 14.2e3, contributors: 262 },
  { name: 'Oxc', key: 'oxlint', icon: oxcIcon, total: 101482434, weekly: 7e6, stars: 23.8e3, contributors: 511 },
]

const selected = ref(0)
const open = ref(false)
const visible = ref(false)
const project = computed(() => projects[selected.value])
const shown = (n: number) => (visible.value ? n : 0)
const compact = { notation: 'compact', maximumFractionDigits: 1 } as const

const root = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const dropdown = ref<HTMLElement>()
const series = shallowRef<Record<string, Point[]>>({})
const chart = shallowRef<Chart>()
let observer: IntersectionObserver | undefined

const startLabel = computed(() => {
  const points = series.value[project.value.key]
  if (!points?.length) return ''
  // The first point is the week the package was published.
  const first = new Date(points[0].x + 7 * 24 * 3600 * 1000)
  return first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
})

function choose(i: number) {
  selected.value = i
  open.value = false
}

function onDocumentClick(event: MouseEvent) {
  if (!dropdown.value?.contains(event.target as Node)) open.value = false
}

async function drawChart() {
  const points = series.value[project.value.key]
  if (!canvas.value || !points) return
  const { Chart, registerables } = await import('chart.js')
  await import('chartjs-adapter-date-fns')
  Chart.register(...registerables)

  const ctx = canvas.value.getContext('2d')!
  const fill = ctx.createLinearGradient(0, 0, 0, canvas.value.height)
  fill.addColorStop(0, 'rgba(108, 59, 255, 0.25)')
  fill.addColorStop(1, 'rgba(108, 59, 255, 0)')

  chart.value?.destroy()
  chart.value = new Chart(canvas.value, {
    type: 'line',
    data: {
      datasets: [
        {
          data: points,
          borderColor: '#6c3bff',
          borderWidth: 2,
          backgroundColor: fill,
          fill: true,
          pointRadius: 0,
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1200 },
      layout: { padding: { top: 90, bottom: 70 } },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: {
        x: { type: 'time', display: false },
        y: { display: false, beginAtZero: true },
      },
    },
  })
}

watch([selected, series], drawChart)

onMounted(async () => {
  document.addEventListener('click', onDocumentClick)
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        visible.value = true
        observer?.disconnect()
      }
    },
    { threshold: 0.3 },
  )
  if (root.value) observer.observe(root.value)

  try {
    const res = await fetch(media.stats)
    if (res.ok) series.value = await res.json()
  } catch {
    // Leave the chart empty if stats.json cannot be loaded.
  }
})

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick)
  observer?.disconnect()
  chart.value?.destroy()
})
</script>

<template>
  <section class="wrapper px-5 md:px-10 h-36 md:h-48 sm:h-80 flex flex-col justify-center gap-5">
    <h3 class="text-start max-w-lg text-balance">Trusted by millions of developers around the world</h3>
  </section>
  <div aria-live="polite" aria-atomic="true" class="sr-only">Showing {{ project.name }} statistics</div>
  <div ref="root">
    <section
      class="wrapper wrapper--ticks border-t grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-ceramic"
    >
      <div class="p-6 md:p-10 flex flex-col justify-between">
        <h6 class="flex gap-2 items-center"><span>Total downloads</span></h6>
        <h1><NumberFlow :value="shown(project.total)" /></h1>
      </div>
      <div class="relative w-full aspect-[5/3.5]">
        <div ref="dropdown" class="absolute top-4 md:top-6 left-4 md:left-6 z-10 project-dropdown">
          <button
            :aria-expanded="open"
            :aria-label="`Select project: ${project.name}`"
            aria-haspopup="listbox"
            class="button cursor-pointer"
            @click="open = !open"
          >
            <img :src="project.icon" class="size-6" :alt="project.name" />
            <span>{{ project.name }} <span class="hidden md:inline-block">Downloads</span></span>
            <svg
              class="size-3 ml-1 fill-primary transition-transform"
              :class="{ 'rotate-180': open }"
              viewBox="0 0 12 7"
              aria-hidden="true"
            >
              <path d="M1.41 0L6 4.58 10.59 0 12 1.42l-6 6-6-6z" />
            </svg>
          </button>
          <ul
            v-if="open"
            role="listbox"
            aria-label="Project selection"
            class="absolute top-full left-0 mt-1 bg-white border border-stroke rounded-lg shadow-lg overflow-hidden min-w-full select-none"
          >
            <li v-for="(p, i) in projects" :key="p.key" role="option" :aria-selected="i === selected">
              <button
                class="select-none cursor-pointer flex items-center gap-2 px-3 py-2 w-full text-left text-base hover:bg-stroke/20 focus:outline-none focus:bg-stroke/20 hover:text-primary focus:text-primary"
                :class="{ 'bg-gray-100': i === selected }"
                @click="choose(i)"
              >
                <img :src="p.icon" class="size-5" alt="" />
                <span class="font-medium">{{ p.name }}</span>
                <svg v-if="i === selected" class="size-4 ml-auto" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fill-rule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>
            </li>
          </ul>
        </div>
        <canvas ref="canvas" class="absolute inset-0 size-full" />
        <div class="flex justify-between absolute bottom-6 md:bottom-10 left-6 md:left-10 right-6 md:right-10">
          <p class="font-mono text-sm text-nickel">{{ startLabel }}</p>
          <p class="font-mono text-sm text-nickel">Today</p>
        </div>
      </div>
    </section>
    <section
      class="wrapper wrapper--ticks border-t grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-ceramic"
    >
      <div class="flex flex-col gap-2 p-6 md:p-10">
        <h2><NumberFlow :value="shown(project.weekly)" :format="compact" />+</h2>
        <p class="lead">Weekly NPM downloads</p>
      </div>
      <div class="flex flex-col gap-2 p-6 md:p-10">
        <h2><NumberFlow :value="shown(project.stars)" :format="compact" />+</h2>
        <p class="lead">GitHub Stars</p>
      </div>
      <div class="flex flex-col gap-2 p-6 md:p-10">
        <h2><NumberFlow :value="shown(project.contributors)" :format="compact" />+</h2>
        <p class="lead">Contributors</p>
      </div>
    </section>
  </div>
</template>
