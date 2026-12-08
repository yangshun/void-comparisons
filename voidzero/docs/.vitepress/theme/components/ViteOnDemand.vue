<script setup lang="ts">
// Served on demand: a browser with its network panel. Requests appear as the
// page reaches each import; opening Settings requests its modules only then.
// Drawn from `time`, in seconds.
import { computed } from 'vue'
import { NET, requests } from './viteDemos'
import './viteDemos.css'

const props = defineProps<{ time: number }>()
const t = computed(() => props.time)

const loaded = computed(() => requests.filter((request) => t.value >= request.at))
const onSettings = computed(() => t.value >= requests[requests.length - 1].at + 0.05)
const homeShown = computed(() => t.value >= requests[7].at + 0.05)
const pointer = computed(() => (t.value < 3.2 ? '' : t.value < 3.4 ? 'start' : t.value < 5.2 ? 'link' : ''))
const clicking = computed(() => t.value >= NET.click - 0.12 && t.value < NET.click + 0.05)
</script>

<template>
  <div
    class="vite-demo net"
    role="img"
    aria-label="A browser and its network panel. As the page loads, the browser requests main.tsx, React and each component one at a time. Opening Settings requests Settings.tsx and Chart.tsx only then."
  >
    <div class="chrome" aria-hidden="true">
      <span class="dots"><i /><i /><i /></span><span class="address">localhost:5173/{{ onSettings ? 'settings' : '' }}</span>
    </div>
    <div class="page site" aria-hidden="true">
      <nav><span :class="{ current: !onSettings }">Home</span><span :class="{ current: onSettings }">Settings</span></nav>
      <div v-if="onSettings" class="content">
        <b>Settings</b>
        <div class="chart"><i style="height: 40%" /><i style="height: 75%" /><i style="height: 55%" /><i style="height: 90%" /><i style="height: 65%" /></div>
      </div>
      <div v-else-if="homeShown" class="content">
        <b>Home</b>
        <div class="lines"><i style="width: 80%" /><i style="width: 65%" /><i style="width: 72%" /></div>
      </div>
      <svg v-if="pointer" class="pointer" :class="[pointer, { clicking }]" viewBox="0 0 16 16"><path d="M2 1l11 7-5 1-2 5z" /></svg>
    </div>
    <div class="devtools" aria-hidden="true">
      <div class="row head"><span>Name</span><span>Type</span><span>Time</span><span>Waterfall</span></div>
      <div
        v-for="request in requests"
        :key="request.name"
        class="row"
        :class="{ invisible: !loaded.includes(request), fresh: loaded.includes(request) && t - request.at < 0.4 }"
      >
        <span class="name">{{ request.name }}</span>
        <span class="muted">{{ request.type }}</span>
        <span class="muted">{{ request.ms }} ms</span>
        <span class="lane"><i :style="{ left: `${(request.at / NET.scale) * 100}%` }" /></span>
      </div>
      <div class="row foot muted">{{ loaded.length }} requests</div>
    </div>
  </div>
</template>

<style scoped>
.site {
  height: 7.5rem;
  padding: 0.75rem 1rem;
  font-size: 0.8rem;
}
nav {
  display: flex;
  gap: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #ece9f0;
  color: #867e8e;
}
nav .current {
  color: #18161d;
  font-weight: 600;
}
.content {
  padding-top: 0.6rem;
  animation: appear 0.3s ease-out;
}
.lines i {
  display: block;
  height: 7px;
  margin-top: 8px;
  border-radius: 4px;
  background: #ece9f0;
}
.chart {
  display: flex;
  align-items: end;
  gap: 6px;
  height: 2.6rem;
  margin-top: 0.4rem;
}
.chart i {
  width: 18px;
  border-radius: 3px 3px 0 0;
  background: #a78bfa;
}
.pointer.start {
  top: 90%;
  left: 60%;
}
.pointer.link {
  top: 0.9rem;
  left: 5.6rem;
}
.devtools {
  padding: 0.3rem 0;
  font-size: 11px;
  line-height: 1.5;
}
.row {
  display: grid;
  grid-template-columns: 11.5rem 4.5rem 3.5rem 1fr;
  align-items: center;
  padding: 0.1rem 1rem;
}
.row.head {
  border-bottom: 1px solid #ffffff1f;
  color: #f4f3ec80;
}
.row.fresh {
  background: #c880ff33;
}
.row.foot {
  border-top: 1px solid #ffffff1f;
}
.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.lane {
  position: relative;
  height: 6px;
}
.lane i {
  position: absolute;
  top: 0;
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: #56c2c9;
}
@keyframes appear {
  from {
    opacity: 0;
  }
}
</style>
