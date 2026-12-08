<script setup lang="ts">
import amplify from '../assets/amplify.svg'
import { media } from '../media'

const logos = [
  { src: media.backers.accel, alt: 'Accel' },
  { src: media.backers.peakxv, alt: 'Peak XV' },
  { src: media.backers.sunflower, alt: 'Sunflower' },
  { src: amplify, alt: 'Amplify' },
]

const LOGO_WIDTH = 120
const GAP = 80
</script>

<template>
  <section
    class="wrapper wrapper--ticks border-t items-center bg-[#FBFAF7] grid grid-cols-1 md:grid-cols-10"
  >
    <div class="px-5 md:px-10 py-6 md:py-0 col-span-4 border-b md:border-b-0 text-center md:text-start">
      <p class="text-primary text-balance">Backed by the very best in the dev tools space.</p>
    </div>
    <div class="col-span-6 border-l border-stroke">
      <div
        class="overflow-hidden py-6"
        :style="{ '--gap': GAP, '--logo-width': LOGO_WIDTH, '--count': logos.length }"
      >
        <div class="scroll-content" :style="{ gap: `${GAP}px`, animationDuration: `${logos.length * 3}s` }">
          <div v-for="copy in 2" :key="copy" class="flex items-center" :style="{ gap: `${GAP}px` }">
            <div
              v-for="logo in logos"
              :key="logo.alt"
              class="logo-container flex-shrink-0 relative flex items-center justify-center"
              :style="{ width: `${LOGO_WIDTH}px`, height: '25px' }"
            >
              <img loading="lazy" :src="logo.src" :alt="logo.alt" class="max-w-full max-h-full object-contain grayscale" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.scroll-content {
  display: flex;
  width: fit-content;
  animation: scroll-horizontal linear infinite;
}

.scroll-content > div {
  flex-shrink: 0;
}

.logo-container::after {
  content: '';
  position: absolute;
  top: -1.5rem;
  bottom: -1.5rem;
  right: calc(var(--gap) * -0.5px);
  width: 1px;
  background-color: var(--color-stroke);
}

@keyframes scroll-horizontal {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(calc((var(--logo-width) * 1px + var(--gap) * 1px) * var(--count) * -1));
  }
}
</style>
