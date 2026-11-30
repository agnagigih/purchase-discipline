<script setup lang="ts">
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'

use([CanvasRenderer, BarChart, LineChart, GridComponent, TooltipComponent, LegendComponent])

defineProps<{
  option: any
  style?: Record<string, any>
}>()

const chartRef = ref()
const chart = ref()

onMounted(() => {
  if (chartRef.value) {
    const { echarts } = window as any
    chart.value = echarts.init(chartRef.value)
    chart.value.setOption(props.option)
    window.addEventListener('resize', () => chart.value?.resize())
  }
})

watch(
  () => props.option,
  (newOption) => {
    chart.value?.setOption(newOption)
  },
  { deep: true }
)

onUnmounted(() => {
  chart.value?.dispose()
})
</script>

<template>
  <div ref="chartRef" :style="{ width: '100%', height: '400px', ...style }" />
</template>
