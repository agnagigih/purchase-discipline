<script setup lang="ts">
const { data, save, ensure, busy } = useData()
onMounted(ensure)

const showModal = ref(false)
const loadingMessage = ref('')

watch(busy, (isBusy) => {
  if (isBusy) {
    loadingMessage.value = 'Saving transaction...'
  }
})

const blank = () => ({ id: '', date: todayIso(), item: '', description: '', amount: '' as any, type: 'Purchase', category: 'Gaming',
  priority: 'Want', purpose: 'Impulse', payment: 'Cash', condition: 'New' })
const form = reactive(blank())
const editing = computed(() => !!form.id)
const q = ref('')

// Delete confirmation modal
const showDeleteConfirm = ref(false)
const toDelete = ref<any>(null)

const rows = computed(() =>
  [...(data.value?.transactions ?? [])]
    .filter((t: any) => !q.value || `${t.item} ${t.description} ${t.category}`.toLowerCase().includes(q.value.toLowerCase()))
    .sort((a: any, b: any) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)))

async function submit() {
  const body = { ...form, amount: Number(form.amount) }
  if (body.type === 'Sale') { body.priority = ''; body.purpose = '' } // sales carry no priority/purpose
  const isNew = !editing.value
  const ok = isNew ? await save('POST', '/api/rows/Transactions', body) : await save('PUT', `/api/rows/Transactions/${form.id}`, body)
  if (ok) {
    // Auto-track gaming purchases
    if (isNew && body.type === 'Purchase' && body.category === 'Gaming') {
      // Find the transaction we just added by matching item, date, amount
      const newTx = data.value?.transactions?.find((t: any) => t.item === body.item && t.date === body.date && t.amount === body.amount)
      if (newTx?.id) {
        await save('POST', '/api/rows/Playtime', {
          tx_id: newTx.id,
          hours: 0,
          note: '',
          parent_tx_id: ''
        })
      }
    }
    Object.assign(form, blank())
    showModal.value = false
  }
}

function openModal() {
  Object.assign(form, blank())
  showModal.value = true
}

function editItem(t: any) {
  Object.assign(form, t)
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

function openDeleteConfirm(t: any) {
  toDelete.value = t
  showDeleteConfirm.value = true
}

function closeDeleteConfirm() {
  showDeleteConfirm.value = false
  toDelete.value = null
}

async function confirmDelete() {
  if (!toDelete.value) return
  const t = toDelete.value
  // Delete playtime record if it exists
  const playtime = data.value?.playtime?.find((p: any) => p.tx_id === t.id)
  if (playtime?.tx_id) {
    await save('DELETE', `/api/rows/Playtime/${playtime.tx_id}`)
  }
  // Delete transaction
  await save('DELETE', `/api/rows/Transactions/${t.id}`)
  closeDeleteConfirm()
}
</script>

<template>
  <p v-if="!data" class="muted">Loading…</p>
  <div v-else>
    <h1>Transactions</h1>
    <div class="card">
      <button class="btn-add" @click="openModal">+ Add transaction</button>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-dialog" @click.stop>
        <div class="modal-header">
          <h2>{{ editing ? 'Edit transaction' : 'Add transaction' }}</h2>
          <button class="modal-close" @click="closeModal">✕</button>
        </div>
        <form class="modal-form" @submit.prevent="submit">
          <label>Date<input v-model="form.date" type="date" required /></label>
          <label>Item<input v-model="form.item" required autofocus /></label>
          <label>Description<input v-model="form.description" /></label>
          <label>Amount (Rp)<input v-model="form.amount" type="number" min="1" step="any" required inputmode="numeric" /></label>
          <label>Type<select v-model="form.type"><option v-for="o in OPTIONS.type" :key="o">{{ o }}</option></select></label>
          <label>Category<select v-model="form.category"><option v-for="o in OPTIONS.category" :key="o">{{ o }}</option></select></label>
          <template v-if="form.type !== 'Sale'">
            <label>Priority<select v-model="form.priority"><option v-for="o in OPTIONS.priority" :key="o">{{ o }}</option></select></label>
            <label>Purpose<select v-model="form.purpose"><option v-for="o in OPTIONS.purpose" :key="o">{{ o }}</option></select></label>
          </template>
          <label>Payment<select v-model="form.payment"><option v-for="o in OPTIONS.payment" :key="o">{{ o }}</option></select></label>
          <label>Condition<select v-model="form.condition"><option v-for="o in OPTIONS.condition" :key="o">{{ o }}</option></select></label>
          <div class="modal-actions">
            <button type="button" class="alt" @click="closeModal">Cancel</button>
            <button :disabled="busy">{{ editing ? 'Save changes' : 'Add' }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteConfirm" class="modal-overlay" @click="closeDeleteConfirm">
      <div class="modal-dialog delete-dialog" @click.stop>
        <div class="modal-header">
          <h2>Delete transaction?</h2>
          <button class="modal-close" @click="closeDeleteConfirm">✕</button>
        </div>
        <div class="modal-form">
          <p class="delete-message">Are you sure you want to delete <strong>{{ toDelete?.item }}</strong> ({{ rp(toDelete?.amount) }})?</p>
          <p class="delete-warning">This action cannot be undone.</p>
        </div>
        <div class="modal-actions">
          <button type="button" class="alt" @click="closeDeleteConfirm" :disabled="busy">Cancel</button>
          <button type="button" class="danger" @click="confirmDelete" :disabled="busy">{{ busy ? 'Deleting...' : 'Delete' }}</button>
        </div>
      </div>
    </div>

    <input v-model="q" placeholder="Search…" class="search-input" />
    <div class="scroll"><table>
      <thead><tr><th>Date</th><th>Item</th><th class="num">Amount</th><th>Type</th><th>Category</th><th>Priority</th><th>Purpose</th><th></th></tr></thead>
      <tbody>
        <tr v-for="t in rows" :key="t.id">
          <td>{{ day(t.date) }}</td>
          <td>
            <Tooltip :text="`${t.item}${t.description ? ' - ' + t.description : ''}`">
              {{ t.item }}<div class="muted">{{ t.description }}</div>
            </Tooltip>
          </td>
          <td class="num" :class="t.type === 'Sale' ? 'ok-text' : ''">{{ t.type === 'Sale' ? '+' : '−' }}{{ rp(t.amount) }}</td>
          <td>{{ t.type }}</td>
          <td>{{ t.category }}</td><td>{{ t.priority }}</td><td>{{ t.purpose }}</td>
          <td><button class="small" @click="editItem(t)">Edit</button> <button class="small danger" :disabled="busy" @click="openDeleteConfirm(t)">✕</button></td>
        </tr>
      </tbody>
    </table></div>
  </div>
</template>

<style scoped>
.btn-add {
  width: 100%;
  padding: 12px 20px;
  font-size: 16px;
  font-weight: 600;
  color: #0a0a08;
  background: transparent;
  border: 0.5px solid #efefec;
  border-radius: 0;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-add:hover {
  background: #f5f5f4;
  border-color: #0a0a08;
}

.btn-add:active {
  opacity: 0.9;
}

.search-input {
  margin-bottom: 8px;
  width: 100%;
  padding: 12px 16px;
  font-size: 16px;
  border: 0.5px solid #efefec;
  border-radius: 0;
  background: white;
  transition: all 0.2s ease;
}

.search-input:focus {
  outline: none;
  border-color: #2563eb;
  background: #ffffff;
}

.delete-dialog {
  max-width: 380px;
}

.delete-message {
  margin: 0 0 12px;
  font-size: 15px;
  color: #0a0a08;
  line-height: 1.5;
}

.delete-message strong {
  font-weight: 600;
  color: #d64545;
}

.delete-warning {
  margin: 0;
  font-size: 13px;
  color: #6b6b68;
}
</style>
