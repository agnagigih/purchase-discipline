<script setup lang="ts">
const props = defineProps<{ text: string }>()
const show = ref(false)

const toggleTooltip = () => {
  show.value = !show.value
}
</script>

<template>
  <span class="tooltip-wrapper" @mouseenter="show = true" @mouseleave="show = false">
    <slot />
    <div v-if="show && text" class="tooltip-content">{{ text }}</div>
  </span>
</template>

<style scoped>
.tooltip-wrapper {
  position: relative;
  cursor: help;
  border-bottom: 0.5px dotted currentColor;
}

.tooltip-content {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  background: #0a0a08;
  color: #ffffff;
  padding: 8px 12px;
  border-radius: 2px;
  font-size: 12px;
  white-space: nowrap;
  z-index: 999;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  pointer-events: none;
  animation: fadeIn 0.2s ease-out;
}

.tooltip-content::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 4px solid #0a0a08;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}
</style>
