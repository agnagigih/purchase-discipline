<script setup lang="ts">
defineProps<{
  isOpen: boolean
  title: string
  mode?: 'add' | 'edit'
}>()

defineEmits<{
  close: []
  submit: []
}>()
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="isOpen" class="modal-overlay" @click.self="$emit('close')">
        <div class="modal-dialog">
          <div class="modal-header">
            <h2>{{ title }}</h2>
            <button
              class="modal-close"
              type="button"
              aria-label="Close modal"
              @click="$emit('close')"
            >
              ✕
            </button>
          </div>
          <div class="modal-form">
            <slot />
          </div>
          <div class="modal-actions">
            <button class="alt" @click="$emit('close')">Cancel</button>
            <button @click="$emit('submit')">{{ mode === 'edit' ? 'Update' : 'Add' }}</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-dialog,
.modal-leave-active .modal-dialog {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.modal-enter-from .modal-dialog,
.modal-leave-to .modal-dialog {
  transform: translateY(40px);
  opacity: 0;
}
</style>
