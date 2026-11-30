<script setup lang="ts">
const { c, save, ensure, busy } = useData()
onMounted(ensure)

const showModal = ref(false)
const loadingMessage = ref('')

watch(busy, (isBusy) => {
  if (isBusy) {
    loadingMessage.value = 'Adding to wishlist...'
  }
})

const form = reactive({ item: '', price: '' as any, note: '' })
// Live verdict while typing the price (same rules as the saved list, dated today).
const preview = computed(() => (c.value && Number(form.price) > 0 ? c.value.check(Number(form.price), { date_added: todayIso() }) : null))

async function add() {
  const ok = await save('POST', '/api/rows/Wishlist', {
    item: form.item, price: Number(form.price), date_added: todayIso(), planned_date: '', status: 'Waiting', note: form.note,
  })
  if (ok) {
    Object.assign(form, { item: '', price: '', note: '' })
    showModal.value = false
  }
}

function openModal() {
  Object.assign(form, { item: '', price: '', note: '' })
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}
const setStatus = (w: any, status: string) =>
  save('PUT', `/api/rows/Wishlist/${w.id}`, { id: w.id, item: w.item, price: w.price, date_added: w.date_added, planned_date: w.planned_date, status, note: w.note })
const remove = (w: any) => confirm(`Delete "${w.item}"?`) && save('DELETE', `/api/rows/Wishlist/${w.id}`)
const cls = (v: string) => (v === 'OK to buy' ? 'ok-text' : v.startsWith('Blocked') ? 'bad-text' : '')
</script>

<template>
  <p v-if="!c" class="muted">Loading…</p>
  <div v-else>
    <h1>Can I buy this?</h1>
    <div class="card">
      <button class="btn-add" @click="openModal">+ Add to wishlist</button>
    </div>

    <!-- Modal Overlay -->
    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-dialog" @click.stop>
        <div class="modal-header">
          <h2>Add to wishlist</h2>
          <button class="modal-close" @click="closeModal">✕</button>
        </div>
        <form class="modal-form" @submit.prevent="add">
          <label>Item<input v-model="form.item" required autofocus /></label>
          <label>Price (Rp)<input v-model="form.price" type="number" min="1" required inputmode="numeric" /></label>
          <label>Note<input v-model="form.note" /></label>
          <div class="modal-preview" v-if="preview">
            <p class="preview-line">
              <b :class="cls(preview.verdict)">{{ preview.verdict }}</b>
              · {{ preview.term }} mo × {{ rp(preview.monthly) }}
              · outstanding would be {{ pct(preview.outRatio) }} (limit {{ pct(c.limit, 0) }})
              · 30-day net would be {{ pct(preview.netRatio) }} (cap {{ pct(c.cap, 0) }})
            </p>
            <p class="preview-note">Adding starts the {{ c.cooling }}-day cooling-off period.</p>
          </div>
          <div class="modal-actions">
            <button type="button" class="alt" @click="closeModal">Cancel</button>
            <button :disabled="busy">Add to wishlist</button>
          </div>
        </form>
      </div>
    </div>

    <div class="scroll"><table>
      <thead><tr><th>Item</th><th class="num">Price</th><th>Added</th><th>Buy from</th><th class="num">Monthly</th><th class="num">Outst. if bought</th><th>Verdict</th><th></th></tr></thead>
      <tbody>
        <tr v-for="w in c.wishlist" :key="w.id">
          <td>{{ w.item }}<div class="muted">{{ w.note }}</div></td>
          <td class="num">{{ rp(w.price) }}</td>
          <td>{{ day(w.date_added) }}</td>
          <td>{{ w.planned ? day(w.planned) : '-' }}</td>
          <td class="num">{{ rp(w.monthly) }} × {{ w.term }}</td>
          <td class="num">{{ pct(w.outRatio) }}</td>
          <td><b :class="cls(w.verdict)">{{ w.verdict }}</b></td>
          <td>
            <template v-if="w.status === 'Waiting' || !w.status">
              <button class="small" :disabled="busy" @click="setStatus(w, 'Bought')">Bought</button>
              <button class="small alt" :disabled="busy" @click="setStatus(w, 'Dropped')">Drop</button>
            </template>
            <button class="small danger" :disabled="busy" @click="remove(w)">✕</button>
          </td>
        </tr>
        <tr v-if="!c.wishlist.length"><td colspan="8" class="muted">Nothing on the wishlist.</td></tr>
      </tbody>
    </table></div>
    <p class="muted">When you mark something Bought, also add it under Transactions so your totals stay right.</p>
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

.preview-line {
  margin: 0;
}

.preview-note {
  color: #6B7280;
  margin-top: 10px;
  margin-bottom: 0;
}
</style>
