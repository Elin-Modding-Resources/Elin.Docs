<template>
  <button
    type="button"
    class="back-to-top"
    :class="{ 'is-visible': visible }"
    :aria-label="label"
    @click="scrollToTop"
  >
    <svg class="btt-ring" viewBox="0 0 36 36" aria-hidden="true">
      <path class="btt-track" :d="RING" />
      <path class="btt-bar" :d="RING" :stroke-dasharray="`${progress}, 100`" />
    </svg>
    <span v-if="progress < 100" class="btt-percent">{{ Math.floor(progress) }}%</span>
    <svg v-else class="btt-arrow" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.343 14.657 12 9l5.657 5.657" />
    </svg>
  </button>
</template>

<script setup lang="ts">
import { useData } from "vitepress";
import { computed, onMounted, onUnmounted, ref } from "vue";

const RING = "M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831";

const { theme } = useData();
const label = computed(() => theme.value.returnToTopLabel || "Return to top");

const progress = ref(0);
const visible = ref(false);
let ticking = false;

function update() {
  ticking = false;
  const top = window.scrollY || document.documentElement.scrollTop;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? (top / max) * 100 : 0;
  progress.value = p >= 99.5 ? 100 : Math.min(100, Math.max(0, p));
  visible.value = top > 100;
}

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(update);
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

onMounted(() => {
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", onScroll);
});
</script>

<style scoped>
.back-to-top {
  position: fixed;
  right: 2rem;
  bottom: 2rem;
  z-index: 998;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border: none;
  border-radius: 50%;
  background-color: var(--elin-paper-raised);
  color: var(--vp-c-text-2);
  box-shadow:
    0 0 0 1px var(--elin-line),
    var(--vp-shadow-2);
  cursor: pointer;
  opacity: 0;
  visibility: hidden;
  transform: scale(0.9);
  transition:
    opacity 0.3s ease,
    transform 0.3s ease,
    visibility 0.3s;
}

.back-to-top.is-visible {
  opacity: 1;
  visibility: visible;
  transform: scale(1);
}

.btt-ring {
  position: absolute;
  width: 60px;
  height: 60px;
  transform: rotate(-90deg);
}

.btt-track,
.btt-bar {
  fill: none;
  stroke-width: 4;
}

.btt-track {
  stroke: var(--elin-line-soft);
}

.btt-bar {
  stroke: var(--elin-gold);
  stroke-linecap: round;
}

.btt-percent {
  position: relative;
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
}

.btt-arrow {
  position: relative;
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>

<style>
:root[data-skin="classic"] .back-to-top {
  background-color: #fff;
  color: #000;
  box-shadow: 0 6px 10px #0003;
}

:root[data-skin="classic"].dark .back-to-top {
  background-color: #1e1e1e;
  color: #fff;
}

:root[data-skin="classic"] .back-to-top .btt-track {
  stroke: #e6e6e6;
}
</style>
