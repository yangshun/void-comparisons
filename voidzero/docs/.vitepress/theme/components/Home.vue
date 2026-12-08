<script setup lang="ts">
import Spacer from '@components/shared/Spacer.vue'

import Backers from './Backers.vue'
import Hero from './Hero.vue'
import HomeFooter from './HomeFooter.vue'
import OpenSource from './OpenSource.vue'
import Resources from './Resources.vue'
import Stats from './Stats.vue'
import TrustedBy from './TrustedBy.vue'
</script>

<template>
  <Hero />
  <TrustedBy />
  <OpenSource />
  <Stats />
  <section
    class="wrapper wrapper--ticks border-t px-5 md:px-10 py-10 md:py-40 flex flex-col items-center gap-10 bg-[#FBFAF7]"
  >
    <h3 class="max-w-[45rem] text-center text-balance mx-auto">
      Our mission is to make the next generation of JavaScript developers more productive than ever before.
    </h3>
    <div class="flex flex-row gap-6 items-baseline">
      <a href="https://voidzero.dev/about" class="button">Learn more</a>
    </div>
  </section>
  <Backers />
  <Spacer />
  <Resources />
  <Spacer />
  <HomeFooter />
</template>
