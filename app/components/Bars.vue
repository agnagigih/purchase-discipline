<script setup lang="ts">
// Tiny SVG bar chart. items: [{ label, value, limit? }]  (bar turns red when value > limit)
const props = defineProps<{ items: { label: string; value: number; limit?: number }[]; fmt?: (n: number) => string }>()
const W = 600, H = 180, P = 22
const max = computed(() => Math.max(1, ...props.items.flatMap(i => [i.value, i.limit ?? 0]).filter(Number.isFinite)))
const bw = computed(() => (W - P) / Math.max(1, props.items.length))
const y = (v: number) => H - P - (Math.min(v, max.value) / max.value) * (H - P - 8)
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${H}`" class="bars" role="img">
    <g v-for="(it, i) in items" :key="i">
      <rect :x="P + i * bw + 3" :y="y(it.value)" :width="Math.max(2, bw - 8)" :height="H - P - y(it.value)"
        :class="it.limit !== undefined && it.value > it.limit ? 'over' : 'ok'">
        <title>{{ it.label }}: {{ (fmt || String)(it.value) }}</title>
      </rect>
      <line v-if="it.limit !== undefined && Number.isFinite(it.limit)" :x1="P + i * bw + 1" :x2="P + (i + 1) * bw - 3" :y1="y(it.limit)" :y2="y(it.limit)" class="lim" />
      <text :x="P + i * bw + bw / 2" :y="H - 6" text-anchor="middle" class="lbl">{{ it.label.slice(0, 3) }}</text>
    </g>
  </svg>
</template>

<style scoped>
.bars { width: 100%; height: auto }
.ok { fill: #2563eb } .over { fill: #d64545 }
.lim { stroke: #0a0a08; stroke-width: 1; stroke-dasharray: 3 2 }
.lbl { font-size: 10px; fill: #6b6b68 }
</style>
