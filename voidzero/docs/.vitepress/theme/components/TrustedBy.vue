<script setup lang="ts">
import cloudflare from '@assets/clients/cloudflare.svg'
import framer from '@assets/clients/framer.svg'
import huggingFace from '@assets/clients/hugging-face.svg'
import linear from '@assets/clients/linear.svg'
import mercedes from '@assets/clients/mercedes.svg'
import openai from '@assets/clients/openai.svg'
import shopify from '@assets/clients/shopify.svg'
import { computed, onMounted, onUnmounted, ref } from 'vue'

const logos = [
  { src: shopify, alt: 'Shopify' },
  { src: openai, alt: 'OpenAI' },
  { src: framer, alt: 'Framer' },
  { src: linear, alt: 'Linear' },
  { src: huggingFace, alt: 'Hugging Face' },
  { src: cloudflare, alt: 'Cloudflare' },
  { src: mercedes, alt: 'Mercedes' },
]

// Three copies so the centred logo always has neighbours on both sides.
const track = [...logos, ...logos, ...logos]
const index = ref(logos.length)
const animate = ref(true)
let timer: ReturnType<typeof setInterval> | undefined

const opacity = (i: number) => {
  const distance = Math.abs(i - index.value)
  return distance === 0 ? 1 : distance === 1 ? 0.5 : 0.2
}

const trackStyle = computed(() => ({
  transform: `translateX(calc(-${index.value} * (var(--logo-width) + var(--logo-gap))))`,
  transition: animate.value ? 'transform 0.6s ease-in-out' : 'none',
}))

function next() {
  animate.value = true
  index.value++
  if (index.value >= logos.length * 2) {
    // Jump back one set without animating once the slide has finished.
    setTimeout(() => {
      animate.value = false
      index.value -= logos.length
    }, 650)
  }
}

onMounted(() => {
  timer = setInterval(next, 2000)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <section
    class="wrapper wrapper--ticks border-t pt-10 md:pt-14 md:pb-5 flex flex-col items-center justify-center md:gap-2"
  >
    <p class="self-stretch text-center text-balance text-nickel max-w-[75vw] mx-auto md:max-w-full">
      Trusted by the world's best software teams
    </p>
    <div class="carousel-container">
      <div class="bracket bracket-left">
        <svg width="8" height="30" viewBox="0 0 8 30" fill="none" class="bracket-svg">
          <path
            d="M4.65198 30C1.48018 25.4273 0 20.4388 0 15.0346C0 9.59584 1.48018 4.53811 4.65198 0H8C5.42731 4.98845 4.29956 10.0462 4.29956 15.0346C4.29956 20.0231 5.39207 25.0462 8 30H4.65198Z"
            fill="currentColor"
          />
        </svg>
      </div>
      <div class="carousel-viewport">
        <div class="carousel-track" :style="trackStyle">
          <div
            v-for="(logo, i) in track"
            :key="i"
            class="logo-item"
            :style="{ '--logo-opacity': opacity(i) }"
          >
            <img :src="logo.src" :alt="logo.alt" class="logo-image" />
          </div>
        </div>
      </div>
      <div class="bracket bracket-right">
        <svg width="8" height="30" viewBox="0 0 8 30" fill="none" class="bracket-svg rotate-180">
          <path
            d="M4.65198 30C1.48018 25.4273 0 20.4388 0 15.0346C0 9.59584 1.48018 4.53811 4.65198 0H8C5.42731 4.98845 4.29956 10.0462 4.29956 15.0346C4.29956 20.0231 5.39207 25.0462 8 30H4.65198Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </div>
  </section>
</template>

<style scoped>
.carousel-container {
  --logo-width: 120px;
  --logo-height: 120px;
  --logo-gap: 30px;
  --bracket-offset: 8px;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 100%;
}

.bracket {
  position: absolute;
  top: 50%;
  z-index: 10;
  display: flex;
  justify-content: center;
  align-items: center;
  color: var(--color-nickel);
  pointer-events: none;
  transform: translateY(-50%);
}

.bracket-left {
  left: calc(50% - var(--logo-width) / 2 - var(--bracket-offset) - 8px);
}

.bracket-right {
  right: calc(50% - var(--logo-width) / 2 - var(--bracket-offset) - 8px);
}

.bracket-svg {
  width: 7.2px;
  height: 27px;
}

.carousel-viewport {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  max-width: calc(3 * (var(--logo-width) + var(--logo-gap)));
  overflow: hidden;
}

.carousel-track {
  display: flex;
  gap: var(--logo-gap);
  padding-left: calc(50% - var(--logo-width) / 2);
  will-change: transform;
}

.logo-item {
  display: flex;
  flex-shrink: 0;
  justify-content: center;
  align-items: center;
  width: var(--logo-width);
  height: var(--logo-height);
  padding: 1rem;
}

.logo-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: grayscale(1);
  opacity: var(--logo-opacity, 1);
  transition: opacity 0.6s ease-in-out;
  user-select: none;
  pointer-events: none;
}

@media (min-width: 768px) {
  .carousel-container {
    --logo-width: 126px;
    --logo-height: 126px;
    --logo-gap: 48px;
    --bracket-offset: 12px;
  }

  .bracket-svg {
    width: 10.8px;
    height: 40.5px;
  }

  .carousel-viewport {
    max-width: calc(5 * (var(--logo-width) + var(--logo-gap)));
  }
}
</style>
