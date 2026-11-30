<script setup lang="ts">
const props = defineProps<{ isLoading: boolean; message?: string }>()
const isVisible = ref(false)
const minLoadingTime = ref(0)

watch(
  () => props.isLoading,
  (newVal) => {
    if (newVal) {
      // Show loading screen
      isVisible.value = true
      minLoadingTime.value = Date.now()
    } else {
      // Hide after minimum time
      const elapsed = Date.now() - minLoadingTime.value
      const remaining = Math.max(0, 500 - elapsed) // Minimum 500ms display time
      setTimeout(() => {
        isVisible.value = false
      }, remaining)
    }
  }
)

onBeforeUnmount(() => {
  isVisible.value = false
})
</script>

<template>
  <Transition name="fade">
    <div v-if="isVisible" class="loading-screen-overlay">
      <div class="loading-screen-content">
        <!-- Modern Spinner -->
        <div class="spinner">
          <div class="spinner-ring-1"></div>
          <div class="spinner-ring-2"></div>
          <div class="spinner-ring-3"></div>
        </div>

        <!-- Message -->
        <p v-if="message" class="loading-message">
          {{ message }}
        </p>
        <p v-else class="loading-message-default">Loading...</p>

        <!-- Dots Animation -->
        <div class="loading-dots">
          <div class="dot dot-1"></div>
          <div class="dot dot-2"></div>
          <div class="dot dot-3"></div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.loading-screen-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loading-screen-content {
  text-align: center;
}

.spinner {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 24px;
}

.spinner-ring-1 {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 4px solid rgba(255, 255, 255, 0.3);
}

.spinner-ring-2 {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 4px solid transparent;
  border-top-color: white;
  border-right-color: white;
  animation: spin 1.5s linear infinite;
}

.spinner-ring-3 {
  position: absolute;
  inset: 8px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.2);
  opacity: 0.5;
}

.loading-message {
  color: white;
  font-weight: 600;
  font-size: 18px;
  letter-spacing: 0.05em;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.loading-message-default {
  color: rgba(241, 245, 249, 1);
  font-weight: 500;
  font-size: 14px;
}

.loading-dots {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: bounce 1.4s infinite;
}

.dot-1 {
  background: rgba(255, 255, 255, 0.6);
  animation-delay: 0s;
}

.dot-2 {
  background: rgba(255, 255, 255, 0.8);
  animation-delay: 0.2s;
}

.dot-3 {
  background: white;
  animation-delay: 0.4s;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
    opacity: 1;
  }
  50% {
    transform: translateY(-8px);
    opacity: 0.7;
  }
}
</style>
