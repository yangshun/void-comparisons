<script setup lang="ts">
import NewsletterForm from '@components/shared/NewsletterForm.vue'
import { Icon } from '@iconify/vue'

import voidzeroIcon from '../assets/voidzero-icon.svg'
import { media } from '../media'

const oss = [
  { text: 'Void', link: 'https://void.cloud/' },
  { text: 'Vite+', link: 'https://viteplus.dev' },
  { text: 'Vite', link: 'https://vite.dev/' },
  { text: 'Vitest', link: 'https://vitest.dev/' },
  { text: 'Rolldown', link: 'https://rolldown.rs/' },
  { text: 'Oxc', link: 'https://oxc.rs/' },
]

const company = [
  { text: 'Blog', link: 'https://voidzero.dev/blog' },
  { text: 'About', link: 'https://voidzero.dev/about' },
  { text: 'Branding', link: 'https://github.com/voidzero-dev/community-design-resources/tree/main/brand-assets' },
]

const social = [
  { icon: 'simple-icons:github', text: 'GitHub', link: 'https://github.com/voidzero-dev' },
  { icon: 'simple-icons:x', text: 'X.com', link: 'https://x.com/voidzerodev' },
  { icon: 'simple-icons:discord', text: 'Discord', link: 'https://discord.gg/cC6TEVFKSx' },
  { icon: 'simple-icons:youtube', text: 'YouTube', link: 'https://www.youtube.com/@voidzerodev' },
  { icon: 'simple-icons:bluesky', text: 'Bluesky', link: 'https://bsky.app/profile/voidzero.dev' },
]

const year = new Date().getFullYear()
</script>

<template>
  <footer class="bg-primary" data-theme="dark">
    <section class="wrapper">
      <div
        class="px-5 md:px-10 py-10 md:py-30 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center lg:items-start text-center lg:text-left"
      >
        <div class="max-w-xl mx-auto lg:mx-0">
          <h2 class="text-white text-balance text-center lg:text-left">Interested in the future of JavaScript tooling?</h2>
        </div>
        <div
          class="w-full max-w-md mx-auto lg:mx-0 lg:max-w-md lg:justify-self-end flex flex-col items-center lg:items-stretch gap-4"
        >
          <h3 class="text-xl md:text-2xl text-white font-normal text-center lg:text-left">
            Subscribe to our monthly newsletter
          </h3>
          <!-- No endpoint is configured, so the form does not submit anywhere. -->
          <NewsletterForm />
        </div>
      </div>
      <div class="w-full aspect-[4] md:aspect-[6.4] flex items-center justify-center relative">
        <img :src="media.footer" loading="lazy" alt="VoidZero" class="absolute inset-0 z-0 w-full h-full object-cover" />
        <img :src="voidzeroIcon" alt="VoidZeroLogo" class="relative size-12 md:size-20" />
      </div>
      <div
        class="px-5 md:px-24 pt-10 md:pt-16 pb-16 md:pb-40 flex flex-col md:flex-row gap-10 md:gap-0 justify-center md:justify-between items-center md:items-start text-center md:text-left"
      >
        <div class="flex flex-col md:flex-row gap-10 md:gap-20 items-center md:items-start">
          <div>
            <p class="text-grey text-xs font-mono uppercase tracking-wide mb-8">OSS</p>
            <ul class="flex flex-col gap-3">
              <li v-for="item in oss" :key="item.text">
                <a :href="item.link" target="_blank" rel="noopener noreferrer" class="text-white text-base">{{ item.text }}</a>
              </li>
            </ul>
          </div>
          <div>
            <p class="text-grey text-xs font-mono uppercase tracking-wide mb-8">Company</p>
            <ul class="flex flex-col gap-3">
              <li v-for="item in company" :key="item.text">
                <a :href="item.link" rel="noopener noreferrer" class="text-white text-base">{{ item.text }}</a>
              </li>
            </ul>
          </div>
        </div>
        <div class="flex flex-col items-center md:items-start">
          <p class="text-grey text-xs font-mono uppercase tracking-wide mb-8">Social</p>
          <ul class="flex flex-col gap-3">
            <li v-for="item in social" :key="item.text">
              <a :href="item.link" target="_blank" rel="noopener noreferrer" class="text-white text-base flex gap-3 items-center">
                <Icon :icon="item.icon" class="size-[18px]" :aria-label="item.text" />
                {{ item.text }}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
    <section
      class="wrapper wrapper--ticks border-t py-5 px-5 md:px-24 flex flex-col md:flex-row gap-3 md:gap-0 justify-between items-center text-center md:text-left"
    >
      <p class="text-sm">© {{ year }} VoidZero Inc. <span class="hidden sm:inline">All Rights Reserved.</span></p>
    </section>
  </footer>
</template>
