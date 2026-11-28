<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="bg-white text-dark" style="border-bottom: 1px solid #eceae2">
      <q-toolbar class="q-px-md q-py-xs">
        <q-btn flat dense round icon="menu" color="primary" @click="drawerOpen = !drawerOpen" />

        <div class="row items-center q-gutter-sm q-ml-xs">
          <div class="flex flex-center shadow-1" style="
              width: 38px;
              height: 38px;
              border-radius: 12px;
              background: linear-gradient(135deg, #1b6b50 0%, #c8963e 100%);
              font-size: 20px;
            ">
            💰
          </div>
          <div>
            <div class="text-subtitle1 text-weight-bold" style="line-height: 1.2">
              {{ appTitle }}
            </div>
            <div class="text-caption text-grey-6">Personal Finance</div>
          </div>
        </div>

        <q-space />

        <div v-if="authStore.user" class="row items-center q-gutter-sm">
          <q-chip dense style="background: #f5ebd1; color: #8c6218" class="text-weight-medium gt-xs q-px-sm">
            🪙 {{ authStore.user.name || authStore.user.username }}
          </q-chip>
          <q-btn flat dense rounded color="grey-8" icon="logout" label="ออกจากระบบ" no-caps @click="onLogout" />
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawerOpen" show-if-above :width="255" class="bg-white" style="border-right: 1px solid #eceae2">
      <div class="q-pa-md">
        <div class="text-caption text-weight-bold text-grey-6 q-mb-sm q-px-sm">
          เมนูหลัก
        </div>

        <q-list class="q-gutter-xs">
          <q-item clickable v-ripple :to="{ name: 'dashboard' }" exact active-class="text-primary text-weight-bold"
            style="border-radius: 14px" :style="$route.name === 'dashboard' ? 'background: #eaf5f0' : ''">
            <q-item-section avatar style="min-width: 36px; font-size: 18px">
              📊
            </q-item-section>
            <q-item-section>หน้าหลัก</q-item-section>
          </q-item>

          <q-item clickable v-ripple :to="{ name: 'categories' }" active-class="text-primary text-weight-bold"
            style="border-radius: 14px" :style="$route.name === 'categories' ? 'background: #eaf5f0' : ''">
            <q-item-section avatar style="min-width: 36px; font-size: 18px">
              🗂️
            </q-item-section>
            <q-item-section>หมวดหมู่และงบประมาณ</q-item-section>
          </q-item>

          <q-item clickable v-ripple :to="{ name: 'profile' }" active-class="text-primary text-weight-bold"
            style="border-radius: 14px" :style="$route.name === 'profile' ? 'background: #eaf5f0' : ''">
            <q-item-section avatar style="min-width: 36px; font-size: 18px">
              🏦
            </q-item-section>
            <q-item-section>บัญชีและเป้าหมายออม</q-item-section>
          </q-item>
        </q-list>
      </div>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth-store'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const drawerOpen = ref(false)
const appTitle = import.meta.env.QCLI_APP_TITLE || 'MoneyFlow'

const onLogout = () => {
  $q.dialog({
    title: 'ยืนยันการออกจากระบบ',
    message: 'ต้องการออกจากระบบใช่หรือไม่?',
    cancel: { label: 'ยกเลิก', flat: true, color: 'grey-7' },
    ok: { label: 'ออกจากระบบ', unelevated: true, color: 'negative' },
    persistent: true
  }).onOk(() => {
    authStore.logout()
    $q.notify({
      type: 'positive',
      message: 'ออกจากระบบเรียบร้อยแล้ว'
    })
    router.replace({ name: 'login' })
  })
}
</script>