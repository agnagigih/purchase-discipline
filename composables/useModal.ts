export function useModal() {
  const isOpen = ref(false)
  const mode = ref<'add' | 'edit'>('add')
  const selectedItem = ref<any>(null)

  const openAddModal = () => {
    mode.value = 'add'
    selectedItem.value = null
    isOpen.value = true
  }

  const openEditModal = (item: any) => {
    mode.value = 'edit'
    selectedItem.value = item
    isOpen.value = true
  }

  const closeModal = () => {
    isOpen.value = false
    selectedItem.value = null
  }

  return {
    isOpen: readonly(isOpen),
    mode: readonly(mode),
    selectedItem: readonly(selectedItem),
    openAddModal,
    openEditModal,
    closeModal,
  }
}
