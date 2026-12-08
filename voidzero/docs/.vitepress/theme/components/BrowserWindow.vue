<script setup lang="ts">
// A browser window mockup. When `open` turns true it rises into view, a
// progress bar runs across the top of the page and the page fades in. The bar
// runs again whenever `loads` changes, for a navigation inside the page. It is
// decorative, so it is hidden from assistive technology.
withDefaults(defineProps<{ address: string; open: boolean; loads?: number }>(), { loads: 0 })
</script>

<template>
  <div class="browser" :class="{ 'is-open': open }" aria-hidden="true">
    <!-- Sizes inside are in em of a 10px font at 360px wide, so the window
         scales with its width. -->
    <div class="browser-inner">
      <div class="browser-bar">
        <span class="browser-dots"><i /><i /><i /></span>
        <span class="browser-address">
          <svg viewBox="0 0 24 24">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          {{ address }}
        </span>
      </div>
      <div class="browser-page">
        <div :key="loads" class="browser-progress" />
        <div class="browser-content"><slot /></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.browser {
  display: flex;
  flex-direction: column;
  container-type: inline-size;
  overflow: hidden;
  border-radius: 8px;
  background: #1c1b22;
  box-shadow:
    0 0 0 1px #ffffff26,
    0 30px 60px -20px #000000b3;
  opacity: 0;
  pointer-events: none;
  transform: translateY(16px) scale(0.98);
  transition:
    opacity 0.2s ease-out,
    transform 0.2s ease-out;
}
.browser.is-open {
  opacity: 1;
  pointer-events: auto;
  transform: none;
  transition-duration: 0.5s;
}
/* The page fills whatever height the window is given. */
.browser-inner {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  font-size: calc(100cqw / 36);
}
.browser-bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 1.2em;
  height: 2.8em;
  padding: 0 1em;
}
.browser-dots {
  display: flex;
  gap: 0.5em;
}
.browser-dots i {
  width: 0.7em;
  height: 0.7em;
  border-radius: 50%;
  background: #ffffff33;
}
.browser-address {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 0.4em;
  height: 1.8em;
  /* Balances the dots, so the address is centred in the window. */
  margin-right: 4.3em;
  border-radius: 0.5em;
  background: #ffffff12;
  color: #ffffffb3;
  font-size: 0.95em;
  white-space: nowrap;
}
.browser-address svg {
  width: 1em;
  height: 1em;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}
.browser-page {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: #fbfaf7;
}
.browser-progress {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  width: 100%;
  height: 2px;
  background: #6c3bff;
  opacity: 0;
}
.is-open .browser-progress {
  animation: browser-load 0.85s ease-out 0.1s both;
}
@keyframes browser-load {
  0% {
    width: 0;
    opacity: 1;
  }
  75% {
    width: 100%;
    opacity: 1;
  }
  100% {
    width: 100%;
    opacity: 0;
  }
}
.browser-content {
  height: 100%;
  opacity: 0;
  transition: opacity 0.2s;
}
.is-open .browser-content {
  opacity: 1;
  transition: opacity 0.4s ease-out 0.5s;
}
@media (prefers-reduced-motion: reduce) {
  .browser,
  .browser * {
    transition: none !important;
    animation: none !important;
  }
}
</style>
