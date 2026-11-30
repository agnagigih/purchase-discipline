<script setup lang="ts">
const route = useRoute()
const { data, err, busy } = useData()
const loadingMessage = ref('Loading...')

watch(busy, (isBusy) => {
  if (isBusy) {
    loadingMessage.value = 'Processing request...'
  }
})

async function logout() {
  await $fetch('/api/logout', { method: 'POST' })
  data.value = null
  await navigateTo('/login')
}
</script>

<template>
  <div>
    <LoadingScreen :is-loading="busy" :message="loadingMessage" />
    <nav v-if="route.path !== '/login'">
      <NuxtLink to="/">Dashboard</NuxtLink>
      <NuxtLink to="/wishlist">Can I buy?</NuxtLink>
      <NuxtLink to="/transactions">Transactions</NuxtLink>
      <NuxtLink to="/value">Value</NuxtLink>
      <NuxtLink to="/settings">Settings</NuxtLink>
      <span class="grow" />
      <span v-if="busy" class="muted">…</span>
      <button class="ghost" @click="logout">Log out</button>
    </nav>
    <main>
      <p v-if="err" class="error" @click="err = ''">{{ err }}</p>
      <NuxtPage />
    </main>
  </div>
</template>

<style global>
:root {
  --primary: #0a0a08;
  --primary-light: #4b4b48;
  --primary-dark: #0a0a08;
  --accent: #2563eb;
  --accent-light: #3b82f6;
  --success: #10b981;
  --success-light: #d1fae5;
  --warning: #d64545;
  --warning-light: #fecaca;
  --danger: #d64545;
  --danger-light: #fecaca;
  --line: #efefec;
  --bg: #fafaf9;
  --bg-secondary: #f5f5f4;
  --text-primary: #0a0a08;
  --text-secondary: #6b6b68;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --shadow-sm: none;
  --shadow: none;
  --shadow-lg: none;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text-primary);
  font-size: 16px;
}

html {
  font-size: clamp(14px, 2vw, 16px);
}

.card {
  background: #ffffff;
  border: 0.5px solid var(--line);
  border-radius: 0;
  padding: clamp(18px, 5vw, 24px);
  margin-bottom: 18px;
  transition: border-color 0.2s;
}

.card:hover {
  border-color: var(--primary-light);
}

.big {
  font-size: clamp(1.5rem, 7vw, 2.2rem);
  font-weight: 800;
  margin: 10px 0;
  color: #1F3864;
}

.muted {
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 500;
}

.verdict {
  font-size: clamp(2rem, 9vw, 3rem);
  font-weight: 900;
  letter-spacing: -0.02em;
  margin: 14px 0;
}

.ok-text {
  color: var(--success);
  font-weight: 800;
}

.bad-text {
  color: var(--danger);
  font-weight: 800;
}

.error {
  background: #fef2f2;
  color: #991b1b;
  padding: 16px 18px;
  border-radius: 0;
  cursor: pointer;
  border: 0.5px solid var(--danger);
  border-left: 2px solid var(--danger);
  font-size: 0.95rem;
  font-weight: 500;
}

label {
  display: flex;
  flex-direction: column;
  font-size: 0.75rem;
  color: #374151;
  gap: 7px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
}

input,
select {
  font: inherit;
  padding: 12px 15px;
  border: none;
  border-bottom: 0.5px solid var(--line);
  border-radius: 0;
  background: transparent;
  font-size: 1rem;
  width: 100%;
  transition: all 0.2s;
  color: var(--text-primary);
  appearance: none;
}

input:focus,
select:focus {
  outline: none;
  border-bottom-color: var(--accent);
  background: transparent;
}

button {
  font: inherit;
  padding: 12px 20px;
  border: 1px solid var(--accent);
  border-radius: 0;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.2s;
  background: var(--accent);
  color: #fff;
  letter-spacing: 0;
}

button:hover:not(:disabled) {
  background: #1d4ed8;
  border-color: #1d4ed8;
}

button:active:not(:disabled) {
  opacity: 0.9;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button.small {
  padding: 6px 10px;
  font-size: 0.7rem;
  white-space: nowrap;
  display: inline-block;
  margin-right: 5px;
  vertical-align: middle;
}

button.alt {
  background: #f5f5f4;
  color: var(--text-primary);
  border-color: var(--line);
}

button.alt:hover:not(:disabled) {
  background: #efefec;
  border-color: var(--primary);
}

button.danger {
  background: var(--danger);
  border-color: var(--danger);
}

button.danger:hover:not(:disabled) {
  background: #c53c3c;
  border-color: #c53c3c;
}

.scroll {
  overflow-x: auto;
  border-radius: 0;
  border: 0.5px solid var(--line);
}

table {
  border-collapse: collapse;
  width: 100%;
  background: #ffffff;
  font-size: 0.9rem;
}

th,
td {
  padding: 14px 16px;
  border-bottom: 1px solid #E5E7EB;
  text-align: left;
}

th {
  background: #f5f5f4;
  font-weight: 600;
  color: var(--text-primary);
  text-transform: uppercase;
  font-size: 0.7rem;
  letter-spacing: 0.5px;
}

td.num,
th.num {
  text-align: right;
  font-family: 'Segoe UI', system-ui, sans-serif;
  font-weight: 700;
  letter-spacing: -0.3px;
}

tr:hover {
  background: linear-gradient(90deg, #FAFBFF 0%, #F3F4F6 100%);
}

td:last-child {
  white-space: nowrap;
}

.pill {
  padding: 7px 14px;
  border-radius: 2px;
  background: #f5f5f4;
  font-size: 0.7rem;
  display: inline-block;
  white-space: nowrap;
  font-weight: 600;
  color: var(--primary);
  border: 0.5px solid var(--line);
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

h1 {
  font-size: clamp(1.5rem, 6vw, 2.4rem);
  margin: 24px 0 20px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: 0;
}

h2 {
  font-size: clamp(1.2rem, 4.5vw, 1.6rem);
  margin: 48px 0 24px;
  font-weight: 600;
  color: var(--text-primary);
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative;
  text-transform: uppercase;
  font-size: 0.9rem;
  letter-spacing: 0.5px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease-out;
  padding: 20px;
  overflow-y: auto;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-dialog {
  background: #ffffff;
  border-radius: 0;
  width: 100%;
  max-width: 500px;
  max-height: 85vh;
  border: 0.5px solid var(--line);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease-out;
  margin: auto;
}

@keyframes slideUp {
  from {
    transform: translateY(40px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 0.5px solid var(--line);
  background: #ffffff;
  flex-shrink: 0;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.3rem;
  color: var(--primary);
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.2s;
  flex-shrink: 0;
}

.modal-close:hover {
  background: rgba(59, 130, 246, 0.1);
  color: var(--accent);
}

.modal-form {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  flex: 1;
}

.modal-preview {
  background: linear-gradient(135deg, #EEF2FF 0%, #F3F4F6 100%);
  padding: 16px;
  border-radius: 12px;
  border-left: 4px solid var(--accent);
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding: 16px 24px;
  border-top: 1px solid var(--line);
  background: #F8FAFC;
  flex-shrink: 0;
}

.modal-actions button {
  flex: 0 1 auto;
  min-width: 100px;
}

nav {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 14px 20px;
  background: #ffffff;
  position: sticky;
  top: 0;
  z-index: 5;
  border-bottom: 0.5px solid var(--line);
  overflow-x: auto;
}

nav a {
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 500;
  font-size: 0.95rem;
  white-space: nowrap;
  padding: 8px 14px;
  border-radius: 0;
  transition: all 0.2s;
  border-bottom: 2px solid transparent;
}

nav a:hover {
  color: var(--accent);
}

nav a.router-link-exact-active {
  color: var(--accent);
  border-bottom-color: var(--accent);
  font-weight: 600;
}

.grow {
  flex: 1;
}

button.ghost {
  background: transparent;
  color: var(--accent);
  border: 1px solid var(--accent);
  padding: 8px 16px;
  border-radius: 0;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.2s;
}

button.ghost:hover {
  background: var(--accent);
  color: #fff;
}

main {
  max-width: 1300px;
  margin: 0 auto;
  padding: 32px 24px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
}

@media (max-width: 768px) {
  main {
    padding: 16px 12px;
  }

  .card {
    padding: 14px;
  }

  h1 {
    font-size: 1.5rem;
    margin: 12px 0 8px;
  }

  h2 {
    margin: 24px 0 14px;
    font-size: 1.1rem;
  }

  nav a {
    font-size: 0.8rem;
    padding: 6px 10px;
  }

  button.small {
    padding: 5px 8px;
    font-size: 0.65rem;
  }

  table {
    font-size: 0.8rem;
  }

  th,
  td {
    padding: 10px 12px;
  }

  .verdict {
    font-size: 1.9rem;
  }

  .big {
    font-size: 1.4rem;
  }

  .modal-dialog {
    width: 95%;
    max-width: 450px;
  }
}
</style>
