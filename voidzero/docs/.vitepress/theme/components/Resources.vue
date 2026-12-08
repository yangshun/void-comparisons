<script setup lang="ts">
import { Carousel, Pagination, Slide } from 'vue3-carousel'
import 'vue3-carousel/carousel.css'

import { media } from '../media'

const posts = [
  { slug: 'whats-new-nov-2026', cover: 'update-2026-nov', tag: 'updates', title: 'Tales from the Void: November 2026 Recap' },
  { slug: 'whats-new-oct-2026', cover: 'update-2026-oct', tag: 'updates', title: 'Tales from the Void: October 2026 Recap' },
  { slug: 'whats-new-sep-2026', cover: 'update-2026-sep', tag: 'updates', title: 'Tales from the Void: September 2026 Recap' },
  { slug: 'announcing-vite-plus-1-0', cover: 'announcing-vite-plus-1-0', tag: 'announcements', title: 'Announcing Vite+ 1.0' },
  { slug: 'whats-new-aug-2026', cover: 'update-2026-aug', tag: 'updates', title: 'Tales from the Void: August 2026 Recap' },
  { slug: 'whats-new-jul-2026', cover: 'update-2026-jul', tag: 'updates', title: 'Tales from the Void: July 2026 Recap' },
  { slug: 'whats-new-jun-2026', cover: 'update-2026-jun', tag: 'updates', title: 'Tales from the Void: June 2026 Recap' },
  { slug: 'announcing-vite-plus-beta', cover: 'announcing-vite-plus-beta', tag: 'announcements', title: 'Announcing Vite+ Beta' },
]
</script>

<template>
  <section
    class="wrapper border-t wrapper--ticks grid grid-cols-1 md:grid-cols-10 divide-x-0 md:divide-x divide-stroke h-auto md:h-[32.5rem]"
  >
    <div class="flex flex-col divide-y divide-stroke md:col-span-4">
      <div class="p-5 md:p-10 grow-0 md:grow flex flex-col gap-6 md:gap-10 md:h-72 justify-center md:justify-start">
        <h3 class="text-pretty">Featured resources &amp; updates</h3>
        <a href="https://voidzero.dev/blog" class="button w-fit">All Resources</a>
      </div>
      <div class="px-6 py-6 md:px-10 pt-16 md:pb-8 flex flex-col gap-4 relative">
        <span class="bg-[#F4F3EC]/40 text-primary text-xs absolute top-3 left-3 p-2 rounded font-mono">js</span>
        <div class="flex flex-col gap-0">
          <div class="text-grey text-xs font-mono">resources</div>
          <div class="text-primary text-xs font-mono">
            .filter<span class="text-grey">(i =&gt; i.collection ===</span> "featured"<span class="text-grey">)</span>
          </div>
          <div class="text-primary text-xs font-mono">
            .filter<span class="text-grey">(i =&gt; i.postedBy ===</span> "VoidZero"<span class="text-grey">)</span>
          </div>
          <div class="text-primary text-xs font-mono">
            .filter<span class="text-grey">(i =&gt; i.articles.length ===</span> {{ posts.length
            }}<span class="text-grey">)</span>
          </div>
        </div>
      </div>
    </div>
    <div class="col-span-1 md:col-span-6 border-t border-stroke md:border-t-0">
      <Carousel
        class="resources-carousel py-10 pb-30 md:pb-10"
        items-to-show="auto"
        snap-align="start"
        :wrap-around="true"
        :gap="0"
        :transition="500"
      >
        <Slide v-for="post in posts" :key="post.slug">
          <a
            :href="`https://voidzero.dev/posts/${post.slug}`"
            class="bg-white outline-1 outline-stroke my-1 ml-5 md:ml-4 rounded w-[80vw] md:w-[25rem] lg:w-[21rem] aspect-square translate-x-[-1px] flex flex-col overflow-hidden hover:outline-2 transition-all"
          >
            <div class="w-full aspect-[2/1] overflow-hidden">
              <img loading="lazy" :src="media.cover(post.cover)" :alt="post.title" class="w-full h-full object-cover" />
            </div>
            <div class="p-5 flex flex-col gap-4 text-left">
              <span class="text-xs text-grey font-mono uppercase tracking-widest">// {{ post.tag }}</span>
              <h4 class="text-xl text-primary font-sans text-pretty font-normal">{{ post.title }}</h4>
            </div>
          </a>
        </Slide>
        <template #addons>
          <Pagination />
        </template>
      </Carousel>
    </div>
  </section>
</template>

<style>
.resources-carousel .carousel__slide:first-child {
  padding-left: 1.25rem;
}

.resources-carousel .carousel__slide:last-child {
  padding-right: 1.25rem;
}

.resources-carousel .carousel__pagination {
  position: absolute;
  bottom: -2.5rem;
  left: 1.25rem;
  gap: 0.5rem;
  margin: 0;
  transform: none;
}

.resources-carousel .carousel__pagination-button {
  width: 0.5rem;
  height: 0.5rem;
  padding: 0;
  border-radius: 50%;
  background-color: var(--color-stroke);
  transition: background-color 0.2s;
}

.resources-carousel .carousel__pagination-button::after {
  display: none;
}

.resources-carousel .carousel__pagination-button--active {
  background-color: var(--color-primary);
}

@media (min-width: 768px) {
  .resources-carousel .carousel__pagination {
    left: 2rem;
  }
}
</style>
