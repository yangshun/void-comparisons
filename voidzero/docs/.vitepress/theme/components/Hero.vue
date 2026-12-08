<script setup lang="ts">
import RiveAnimation from '@components/shared/RiveAnimation.vue'

import { media } from '../media'
</script>

<template>
  <div class="wrapper flex flex-col justify-start items-center gap-6 pt-6 md:pt-20 pb-10">
    <div class="w-full sm:w-2xl flex flex-col justify-start items-center gap-10 px-5 sm:px-0">
      <div class="flex flex-col justify-start items-center gap-4">
        <div
          inert
          class="px-3 py-1 bg-primary-white rounded shadow-[0px_2px_4px_0px_rgba(0,0,0,0.05)] outline outline-nickel/5 flex items-center gap-1.5 font-mono font-medium text-sm tracking-tighter mb-3"
        >
          <div class="p-0.5 bg-[#00B442]/10 rounded-sm inline-flex justify-start items-center gap-2">
            <div class="size-1.5 bg-[#00B442] rounded-[1.10px] animate-pulse" />
          </div>
          <span class="text-grey">prod server</span>
          <span class="text-grey">/</span>
          <span class="text-nickel">running</span>
        </div>
        <h1 class="text-center text-primary text-balance shine-text pb-1">
          <span class="inline-block">The JavaScript</span>
          <span class="inline-block">Tooling Company</span>
        </h1>
        <p class="self-stretch text-center text-balance text-nickel">
          Making JavaScript developers more productive than ever before.
        </p>
      </div>
    </div>
    <RiveAnimation
      :desktop-src="media.heroAnimation"
      :desktop-width="1280"
      :desktop-height="612"
      canvas-class="w-full pt-6 md:pt-0 max-w-[60rem] mx-auto"
    />
  </div>
</template>

<style scoped>
.shine-text {
  background-image: linear-gradient(
    110deg,
    var(--color-primary) 0%,
    var(--color-primary) 40%,
    var(--color-brand) 48%,
    var(--color-brand) 52%,
    var(--color-primary) 60%,
    var(--color-primary) 100%
  );
  background-size: 400% 100%;
  background-position: 100% 0;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: shine 5s ease-in-out forwards;
}

@keyframes shine {
  100% {
    background-position: 35% 0;
  }
}
</style>
