<script setup lang="ts">
// A copy of one homepage OSS panel (OpenSource.vue), with a slot where its animation goes.
// Used by the /rolldown, /viteplus and /vitest exploration pages.
import { Icon } from '@iconify/vue'

defineProps<{
  name: string
  heading: string
  description: string
  link: string
  repo: string
  stars: string
  contributors: string
  background: string
}>()
</script>

<template>
  <section data-theme="dark" class="bg-primary">
    <div class="grid lg:grid-cols-2 w-full">
      <div class="flex flex-col p-10 justify-between gap-10 lg:gap-20">
        <div class="flex flex-col gap-5 max-w-[20rem]">
          <span class="text-grey text-xs font-mono uppercase tracking-wide">{{ name }}</span>
          <h4 class="text-white text-pretty">{{ heading }}</h4>
          <p class="text-white/70 text-base max-w-[25rem] text-pretty">{{ description }}</p>
          <a :href="link" target="_blank" rel="noopener noreferrer" class="button button--sm inline-block w-fit mt-5">
            Explore {{ name }}
          </a>
        </div>
        <div class="flex gap-4 divide-nickel items-center bg-slate px-3 py-1 w-fit rounded-sm">
          <a :href="repo" target="_blank" rel="noopener noreferrer">
            <Icon icon="simple-icons:github" aria-label="GitHub" class="size-5 text-white" />
          </a>
          <div class="flex gap-1 items-baseline">
            <span class="text-white font-medium tracking-tight">{{ stars }}</span>
            <span class="text-grey text-base tracking-tight">stars</span>
          </div>
          <div class="flex gap-1 items-baseline">
            <span class="text-white font-medium tracking-tight">{{ contributors }}</span>
            <span class="text-grey text-base tracking-tight">contributors</span>
          </div>
        </div>
      </div>
      <div class="flex flex-col sm:min-h-[30rem] min-h-[18rem]">
        <div class="relative pl-10 h-full flex flex-col overflow-clip justify-center py-10">
          <div class="absolute inset-0 bg-cover bg-center" :style="{ backgroundImage: `url(${background})` }" />
          <div class="block p-2 relative bg-slate outline-1 outline-offset-[2px] outline-white/20 z-10 rounded-tl rounded-bl">
            <slot />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
