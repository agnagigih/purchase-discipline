<script setup lang="ts">
const { data, busy, ensure } = useData()

const form = reactive({
  outstanding_limit: '',
  monthly_cap: '',
  cooling_off_days: '',
})

const originalForm = reactive({
  outstanding_limit: '',
  monthly_cap: '',
  cooling_off_days: '',
})

const hasChanges = computed(() =>
  form.outstanding_limit !== originalForm.outstanding_limit ||
  form.monthly_cap !== originalForm.monthly_cap ||
  form.cooling_off_days !== originalForm.cooling_off_days
)

const loadingMessage = ref('')

watch(busy, (isBusy) => {
  if (isBusy) {
    loadingMessage.value = 'Saving settings...'
  }
})

watch(data, (newData) => {
  if (newData?.settings) {
    form.outstanding_limit = newData.settings.outstanding_limit ? Number(newData.settings.outstanding_limit).toFixed(2) : ''
    form.monthly_cap = newData.settings.monthly_cap ? Number(newData.settings.monthly_cap).toFixed(2) : ''
    form.cooling_off_days = String(newData.settings.cooling_off_days || '')

    Object.assign(originalForm, form)
  }
}, { immediate: true })

onMounted(ensure)

async function saveSettings() {
  const updates = []

  if (form.outstanding_limit !== originalForm.outstanding_limit) {
    updates.push({ key: 'outstanding_limit', value: form.outstanding_limit })
  }
  if (form.monthly_cap !== originalForm.monthly_cap) {
    updates.push({ key: 'monthly_cap', value: form.monthly_cap })
  }
  if (form.cooling_off_days !== originalForm.cooling_off_days) {
    updates.push({ key: 'cooling_off_days', value: form.cooling_off_days })
  }

  for (const update of updates) {
    try {
      const res = await $fetch('/api/settings', {
        method: 'PATCH',
        body: update,
      })
      Object.assign(originalForm, form)
      if (data.value) {
        data.value.settings = res.settings
      }
    } catch (e: any) {
      console.error(`Failed to update ${update.key}:`, e)
      throw e
    }
  }
}
</script>

<template>
  <p v-if="!data" class="muted">Loading…</p>
  <div v-else>
    <h1>Settings</h1>
    <div class="card">
      <form @submit.prevent="saveSettings">
        <div class="form-group">
          <label>Outstanding Limit (decimal)
            <input
              v-model="form.outstanding_limit"
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 0.30"
            />
          </label>
          <p class="help-text">Maximum ratio of salary you can owe at any time (0.30 = 30%).</p>
        </div>

        <div class="form-group">
          <label>Monthly Spending Cap (decimal)
            <input
              v-model="form.monthly_cap"
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 0.50"
            />
          </label>
          <p class="help-text">Maximum ratio of salary to spend in a 30-day period (0.50 = 50%).</p>
        </div>

        <div class="form-group">
          <label>Cooling-off Period (days)
            <input
              v-model="form.cooling_off_days"
              type="number"
              min="0"
              step="1"
              placeholder="e.g. 7"
            />
          </label>
          <p class="help-text">Number of days before you can buy an item on your wishlist.</p>
        </div>

        <div class="modal-actions">
          <button type="button" class="alt" @click="Object.assign(form, originalForm)" :disabled="!hasChanges || busy">Reset</button>
          <button type="submit" :disabled="!hasChanges || busy">{{ busy ? 'Saving...' : 'Save changes' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: flex;
  flex-direction: column;
  font-size: 0.75rem;
  color: #374151;
  gap: 7px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  margin-bottom: 8px;
}

.form-group input {
  font-size: 1rem;
  padding: 12px 15px;
  border: none;
  border-bottom: 0.5px solid var(--line);
  border-radius: 0;
  background: transparent;
  width: 100%;
  transition: all 0.2s;
  color: var(--text-primary);
  appearance: none;
}

.form-group input:focus {
  outline: none;
  border-bottom-color: var(--accent);
  background: transparent;
}

.help-text {
  margin: 8px 0 0;
  font-size: 0.85rem;
  color: var(--text-secondary);
  font-weight: 400;
  text-transform: none;
  letter-spacing: normal;
}

.card {
  background: #ffffff;
  border: 0.5px solid var(--line);
  border-radius: 0;
  padding: clamp(18px, 5vw, 24px);
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding-top: 20px;
  margin-top: 20px;
  border-top: 1px solid var(--line);
}

.modal-actions button {
  flex: 0 1 auto;
  min-width: 100px;
}
</style>
