<template>
  <div class="fullscreen flex flex-center q-pa-md"
    style="background: radial-gradient(circle at top right, #f5ebd1 0%, #f7f6f2 48%, #e4f2eb 100%)">
    <q-card class="soft-card q-pa-lg" style="width: 100%; max-width: 410px">
      <q-card-section class="text-center q-pb-sm">
        <div class="flex flex-center q-mx-auto q-mb-md shadow-2" style="
            width: 68px;
            height: 68px;
            border-radius: 22px;
            background: linear-gradient(135deg, #1b6b50 0%, #c8963e 100%);
            font-size: 32px;
          ">
          💸
        </div>
        <div class="text-h5 text-weight-bold text-dark">{{ appTitle }}</div>
        <div class="text-body2 text-grey-6 q-mt-xs">
          จัดการรายรับ–รายจ่ายและวางแผนการออมอย่างลงตัว
        </div>
      </q-card-section>

      <q-card-section class="q-gutter-md q-pt-sm">
        <q-input v-model="username" label="ชื่อผู้ใช้ (Username)" outlined rounded dense bg-color="grey-1"
          :rules="[(val) => !!val || 'กรุณากรอก Username']" @keyup.enter="handleLogin">
          <template #prepend>
            <q-icon name="person" color="primary" />
          </template>
        </q-input>

        <q-input v-model="password" :type="showPassword ? 'text' : 'password'" label="รหัสผ่าน (Password)" outlined
          rounded dense bg-color="grey-1" :rules="[(val) => !!val || 'กรุณากรอก Password']" @keyup.enter="handleLogin">
          <template #prepend>
            <q-icon name="lock" color="primary" />
          </template>
          <template #append>
            <q-icon :name="showPassword ? 'visibility_off' : 'visibility'" class="cursor-pointer text-grey-6"
              @click="showPassword = !showPassword" />
          </template>
        </q-input>

        <q-banner v-if="authStore.errorMessage" dense rounded class="bg-red-1 text-negative">
          {{ authStore.errorMessage }}
        </q-banner>

        <q-btn color="primary" label="เข้าสู่ระบบ" rounded unelevated size="md"
          class="full-width text-weight-bold q-mt-sm" :loading="authStore.loading" :disable="!username || !password"
          @click="handleLogin" />

        <div class="text-center q-pt-xs">
          <q-chip dense style="background: #f5ebd1; color: #8c6218">
            🔑 บัญชีทดสอบ: student / 123456
          </q-chip>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth-store'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const appTitle = import.meta.env.QCLI_APP_TITLE || 'MoneyFlow'
const username = ref('student')
const password = ref('123456')
const showPassword = ref(false)

const handleLogin = async () => {
  const ok = await authStore.login(username.value, password.value)
  if (ok) {
    $q.notify({
      type: 'positive',
      message: `ยินดีต้อนรับ ${authStore.user.name} 🎉`
    })
    router.push({ name: 'dashboard' })
  }
}
</script>