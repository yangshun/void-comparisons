<script setup lang="ts">
// The homepage's Rolldown panel, with a slot for the animation.
import rolldownBg from '../assets/backgrounds/rolldown.jpg'
import ProjectPanel from './ProjectPanel.vue'
</script>

<template>
  <ProjectPanel
    name="Rolldown"
    heading="The blazing fast JavaScript bundler"
    description="Rolldown is a Rust-based bundler with Rollup-compatible API, and esbuild-equivalent performance & feature set. It also powers Vite version 8 and above."
    link="https://rolldown.rs"
    repo="https://github.com/rolldown/rolldown"
    stars="14.2k"
    contributors="262"
    :background="rolldownBg"
  >
    <slot />
  </ProjectPanel>
</template>
