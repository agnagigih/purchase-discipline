<script setup lang="ts">
const { c, data, save, ensure, busy } = useData()
onMounted(ensure)

const showModal = ref(false)
const showEditModal = ref(false)
const editingItem = ref<any>(null)
const editNote = ref('')
const loadingMessage = ref('')

watch(busy, (isBusy) => {
  if (isBusy) {
    if (showEditModal.value) {
      loadingMessage.value = 'Updating game details...'
    } else if (showModal.value) {
      loadingMessage.value = 'Adding to tracking...'
    } else {
      loadingMessage.value = 'Loading data...'
    }
  }
})

// Purchases you aren't tracking yet.
const untracked = computed(() => {
  const have = new Set((data.value?.playtime ?? []).map((p: any) => p.tx_id))
  return (data.value?.transactions ?? []).filter((t: any) => t.type === 'Purchase' && !have.has(t.id))
})
const pick = ref('')
const track = async () => { if (await save('POST', '/api/rows/Playtime', { tx_id: pick.value, hours: 0, note: '', parent_tx_id: '' })) { pick.value = ''; showModal.value = false } }
const setHours = (v: any, e: Event) => {
  const hours = Number((e.target as HTMLInputElement).value)
  if (hours !== v.hours) save('PUT', `/api/rows/Playtime/${v.tx_id}`, { tx_id: v.tx_id, hours, note: v.note, parent_tx_id: v.parent_tx_id })
}
const editHours = ref(0)
const openEditModal = (v: any) => {
  editingItem.value = v
  editNote.value = v.note
  editHours.value = v.hours
  showEditModal.value = true
}
const saveNote = async () => {
  if (editingItem.value && await save('PUT', `/api/rows/Playtime/${editingItem.value.tx_id}`, { tx_id: editingItem.value.tx_id, hours: Number(editHours.value), note: editNote.value, parent_tx_id: editingItem.value.parent_tx_id })) {
    showEditModal.value = false
    editingItem.value = null
  }
}

const getRatingClass = (rating: string) => {
  if (!rating || rating === 'Not Played') return 'badge-gray'
  if (rating === 'Poor') return 'badge-red-dark'
  if (rating === 'Expensive') return 'badge-red'
  if (rating === 'Fair') return 'badge-orange'
  if (rating === 'Good') return 'badge-yellow'
  if (rating === 'Great') return 'badge-green'
  if (rating === 'Excellent') return 'badge-green-light'
  if (rating === 'Exceptional') return 'badge-green-dark'
  return 'badge-gray'
}

const getGradeClass = (grade: string) => {
  if (!grade || grade === 'Not Played') return 'badge-gray'
  if (grade === 'Poor') return 'badge-red-dark'
  if (grade === 'Expensive') return 'badge-red'
  if (grade === 'Fair') return 'badge-orange'
  if (grade === 'Good') return 'badge-yellow'
  if (grade === 'Great') return 'badge-green'
  if (grade === 'Exceptional') return 'badge-green-dark'
  return 'badge-gray'
}
</script>

<template>
  <p v-if="!c" class="muted">Loading…</p>
  <div v-else>
    <h1>Value for money</h1>
    <p class="text-base font-medium text-gray-700">Average score of played games: <b class="text-primary-800">{{ c.avgScore.toFixed(2) }}</b> ({{ c.avgGrade }})</p>
    <div class="scroll"><table>
      <thead><tr><th>Item</th><th class="num">Price</th><th class="num">Hours</th><th class="num">Rp / hour</th><th>Rating</th><th class="num">Score</th><th>Grade</th><th>Note</th><th></th></tr></thead>
      <tbody>
        <tr v-for="v in c.value" :key="v.tx_id">
          <td>{{ v.item }}</td>
          <td class="num">{{ rp(v.price) }}</td>
          <td class="num">
            <span v-if="v.isParent">{{ v.hours }} (sum)</span>
            <span v-else>{{ v.hours }}</span>
          </td>
          <td class="num">{{ v.hours ? rp(v.pph) : '-' }}</td>
          <td><span :class="getRatingClass(v.rating)">{{ v.rating }}</span></td>
          <td class="num">{{ v.hours ? v.score.toFixed(2) : '-' }}</td>
          <td><span :class="getGradeClass(v.grade)">{{ v.grade }}</span></td>
          <td class="muted">{{ v.note }}</td>
          <td><button v-if="!v.isParent" class="small" :disabled="busy" @click="openEditModal(v)">Edit</button></td>
        </tr>
      </tbody>
    </table></div>

    <h2>Track another purchase</h2>
    <div class="card">
      <button @click="showModal = true" style="width: 100%">+ Track purchase</button>
    </div>

    <!-- Edit Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click="showEditModal = false">
      <div class="modal-dialog" @click.stop>
        <div class="modal-header">
          <h2>Edit details</h2>
          <button class="modal-close" @click="showEditModal = false">✕</button>
        </div>
        <div class="modal-form">
          <label>Item<input type="text" :value="editingItem?.item" disabled /></label>
          <label>Hours played<input v-model.number="editHours" type="number" min="0" step="0.5" placeholder="0" /></label>
          <label>Note<textarea v-model="editNote" placeholder="Add a note..." class="textarea-input" rows="4" /></label>
          <div class="modal-actions">
            <button type="button" class="alt" @click="showEditModal = false">Cancel</button>
            <button :disabled="busy" @click="saveNote">Save</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Track Modal -->
    <div v-if="showModal" class="modal-overlay" @click="showModal = false">
      <div class="modal-dialog" @click.stop>
        <div class="modal-header">
          <h2>Track a purchase</h2>
          <button class="modal-close" @click="showModal = false">✕</button>
        </div>
        <form class="modal-form" @submit.prevent="track">
          <label>Purchase<select v-model="pick" required autofocus>
            <option value="" disabled>Choose…</option>
            <option v-for="t in untracked" :key="t.id" :value="t.id">{{ t.item }} ({{ rp(t.amount) }})</option>
          </select></label>
          <div class="modal-actions">
            <button type="button" class="alt" @click="showModal = false">Cancel</button>
            <button :disabled="busy || !pick">Track</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.textarea-input {
  width: 100%;
  padding: 12px 16px;
  font-size: 16px;
  border: 2px solid #D1D5DB;
  border-radius: 12px;
  background: white;
  transition: all 0.2s ease;
  font-family: inherit;
}

.textarea-input:focus {
  outline: none;
  border-color: var(--primary-500, #3A5A8A);
  background: #EFF6FF;
}

.badge-gray {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 2px;
  background: #f5f5f4;
  color: #6b6b68;
  font-size: 13px;
  font-weight: 500;
}

.badge-red-dark {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 2px;
  background: #fca5a5;
  color: #7f1d1d;
  font-size: 13px;
  font-weight: 500;
}

.badge-red {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 2px;
  background: #fee2e2;
  color: #991b1b;
  font-size: 13px;
  font-weight: 500;
}

.badge-orange {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 2px;
  background: #fed7aa;
  color: #92400e;
  font-size: 13px;
  font-weight: 500;
}

.badge-yellow {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 2px;
  background: #fef3c7;
  color: #78350f;
  font-size: 13px;
  font-weight: 500;
}

.badge-green {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 2px;
  background: #d1fae5;
  color: #065f46;
  font-size: 13px;
  font-weight: 500;
}

.badge-green-light {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 2px;
  background: #a7f3d0;
  color: #022c22;
  font-size: 13px;
  font-weight: 500;
}

.badge-green-dark {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 2px;
  background: #6ee7b7;
  color: #064e3b;
  font-size: 13px;
  font-weight: 500;
}
</style>
