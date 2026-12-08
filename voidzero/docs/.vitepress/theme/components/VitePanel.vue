<script setup lang="ts">
// A copy of the homepage's Vite panel (OpenSource.vue), with a slot where the animation goes.
import { Icon } from '@iconify/vue'
import viteBg from '../assets/backgrounds/vite.jpg'
</script>

<template>
  <section data-theme="dark" class="bg-primary">
    <div class="grid lg:grid-cols-2 w-full">
      <div class="flex flex-col p-10 justify-between gap-10 lg:gap-20">
        <div class="flex flex-col gap-5 max-w-[20rem]">
          <span class="text-grey text-xs font-mono uppercase tracking-wide">Vite</span>
          <h4 class="text-white text-pretty">The build tool for the web</h4>
          <p class="text-white/70 text-base max-w-[25rem] text-pretty">
            Vite is the default choice for single-page web applications and the foundation for fullstack frameworks like
            TanStack Start, Nuxt, SvelteKit and more.
          </p>
          <a href="https://vite.dev" target="_blank" rel="noopener noreferrer" class="button button--sm inline-block w-fit mt-5">
            Explore Vite
          </a>
        </div>
        <div class="flex gap-4 divide-nickel items-center bg-slate px-3 py-1 w-fit rounded-sm">
          <a href="https://github.com/vitejs/vite" target="_blank" rel="noopener noreferrer">
            <Icon icon="simple-icons:github" aria-label="GitHub" class="size-5 text-white" />
          </a>
          <div class="flex gap-1 items-baseline">
            <span class="text-white font-medium tracking-tight">84.5k</span>
            <span class="text-grey text-base tracking-tight">stars</span>
          </div>
          <div class="flex gap-1 items-baseline">
            <span class="text-white font-medium tracking-tight">1,402</span>
            <span class="text-grey text-base tracking-tight">contributors</span>
          </div>
        </div>
      </div>
      <div class="flex flex-col sm:min-h-[30rem] min-h-[16rem]">
        <div class="relative pl-10 h-full flex flex-col overflow-clip justify-center py-10">
          <div class="absolute inset-0 bg-cover bg-center" :style="{ backgroundImage: `url(${viteBg})` }" />
          <div class="block p-2 relative bg-slate outline-1 outline-offset-[2px] outline-white/20 z-10 rounded-tl rounded-bl">
            <slot />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
