<script setup lang="ts">
const password = ref('')
const msg = ref('')
const loading = ref(false)
async function go() {
  loading.value = true; msg.value = ''
  try { await $fetch('/api/login', { method: 'POST', body: { password: password.value } }); await navigateTo('/') }
  catch (e: any) { msg.value = e?.data?.statusMessage || 'Login failed' }
  finally { loading.value = false }
}
</script>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 16px;
  background: #fafaf9;
}

.login-card {
  background: #ffffff;
  border-radius: 0;
  padding: 48px;
  width: 100%;
  max-width: 400px;
  border: 0.5px solid #efefec;
}

.login-header {
  text-align: center;
  margin-bottom: 36px;
}

.login-header h1 {
  font-size: 28px;
  margin: 0 0 8px 0;
  color: #0a0a08;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.subtitle {
  font-size: 14px;
  color: #6b6b68;
  margin: 0;
  font-weight: 500;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.login-form label {
  font-size: 11px;
  font-weight: 700;
  color: #0a0a08;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.login-form input {
  width: 100%;
  padding: 12px 15px;
  font-size: 16px;
  border: 0.5px solid #efefec;
  border-radius: 0;
  background: #ffffff;
  transition: all 0.2s ease;
  font-family: inherit;
}

.login-form input:focus {
  outline: none;
  border-color: #2563eb;
  background: #ffffff;
}

.login-form button {
  width: 100%;
  padding: 12px 20px;
  font-size: 16px;
  font-weight: 600;
  color: white;
  background: #2563eb;
  border: 1px solid #2563eb;
  border-radius: 0;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 8px;
}

.login-form button:hover:not(:disabled) {
  background: #1d4ed8;
  border-color: #1d4ed8;
}

.login-form button:active:not(:disabled) {
  opacity: 0.9;
}

.login-form button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error-msg {
  background: #fef2f2;
  color: #991b1b;
  padding: 12px 15px;
  border-radius: 0;
  border: 0.5px solid #d64545;
  border-left: 2px solid #d64545;
  font-size: 14px;
  margin: 0;
}
</style>

<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>Purchase Discipline</h1>
        <p class="subtitle">Track your spending, make better choices</p>
      </div>
      <form @submit.prevent="go" class="login-form">
        <label for="password">Password</label>
        <input id="password" v-model="password" type="password" placeholder="Enter your password" autocomplete="current-password" autofocus />
        <button :disabled="loading || !password">{{ loading ? 'Logging in...' : 'Log in' }}</button>
        <p v-if="msg" class="error-msg">{{ msg }}</p>
      </form>
    </div>
  </div>
</template>
