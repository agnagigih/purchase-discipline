<script setup lang="ts">
const { c, ensure } = useData()
onMounted(ensure)
</script>

<template>
  <p v-if="!c" class="muted">Loading…</p>
  <div v-else>
    <h1>Dashboard</h1>
    <div class="card">
      <div class="verdict" :class="c.verdict">{{ c.verdict }}</div>
      <p>{{ c.reasons.join(' ') }}</p>
      <NuxtLink to="/wishlist" class="text-accent font-bold hover:underline">Check something you want to buy →</NuxtLink>
    </div>

    <div class="stats-grid">
      <div class="card">
        <div class="muted">Outstanding / salary</div>
        <div class="big" :class="c.rOut > c.limit ? 'bad-text' : 'ok-text'">{{ pct(c.rOut) }}</div>
        <div class="muted">{{ rp(c.out) }} / month · {{ c.outStatus }} · limit {{ pct(c.limit, 0) }}</div>
      </div>
      <div class="card">
        <div class="muted">Net spend, last 30 days</div>
        <div class="big" :class="c.r30 > c.cap ? 'bad-text' : 'ok-text'">{{ pct(c.r30) }}</div>
        <div class="muted">{{ rp(c.w30.net) }} · cap {{ pct(c.cap, 0) }} · room {{ rp(c.room30) }}</div>
      </div>
      <div class="card">
        <div class="muted">Net spend / month, last 90 days</div>
        <div class="big" :class="c.r90 > c.cap ? 'bad-text' : 'ok-text'">{{ pct(c.r90) }}</div>
        <div class="muted">{{ rp(c.w90.net) }} total · room {{ rp(c.room90) }}</div>
      </div>
      <div class="card">
        <div class="muted">Money not spent (dropped wishes)</div>
        <div class="big ok-text">{{ rp(c.moneyNotSpent) }}</div>
        <div class="muted">Salary now {{ rp(c.salary) }}</div>
      </div>
    </div>

    <h2>Spending by category (last 30 days)</h2>
    <div class="card">
      <Bars v-if="c.byCategory.length" :items="c.byCategory" :fmt="rp" />
      <p v-else class="muted">No spending in the last 30 days.</p>
    </div>

    <h2>Outstanding forecast (if you buy nothing)</h2>
    <div class="card">
      <Bars :items="c.forecast.map(f => ({ label: f.label, value: f.value, limit: c.limit * c.salary }))" :fmt="rp" />
      <p class="muted">Dashed line = your limit. <span v-if="c.earliestUnderLimit">Under the limit from {{ day(c.earliestUnderLimit) }}.</span></p>
    </div>

    <h2>Monthly net spend vs cap</h2>
    <div class="card">
      <Bars :items="c.monthly.slice(-12).map(m => ({ label: m.label, value: m.net, limit: m.cap }))" :fmt="rp" />
      <p class="muted">{{ c.overCap }} of {{ c.monthly.length }} months over cap.</p>
    </div>

    <h2>Per year</h2>
    <div class="scroll"><table>
      <thead><tr><th>Year</th><th class="num">Expenses</th><th class="num">Recoupment</th><th class="num">Result</th><th class="num">Avg / month</th></tr></thead>
      <tbody>
        <tr v-for="a in c.annual" :key="a.year"><td>{{ a.year }}</td><td class="num">{{ rp(a.expenses) }}</td><td class="num">{{ rp(a.recoupment) }}</td><td class="num">{{ rp(a.result) }}</td><td class="num">{{ rp(a.avgMonth) }}</td></tr>
        <tr><th>Total</th><th></th><th></th><th class="num">{{ rp(c.total) }}</th><th class="num">{{ rp(c.avgPerYear) }} / yr</th></tr>
      </tbody>
    </table></div>
  </div>
</template>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

@media (min-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
