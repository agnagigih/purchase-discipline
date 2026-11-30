export function useLoading() {
  const isLoading = ref(false)
  const loadingMessage = ref('')

  const startLoading = (message = 'Loading...') => {
    loadingMessage.value = message
    isLoading.value = true
  }

  const stopLoading = () => {
    isLoading.value = false
    loadingMessage.value = ''
  }

  return {
    isLoading: readonly(isLoading),
    loadingMessage: readonly(loadingMessage),
    startLoading,
    stopLoading,
  }
}
