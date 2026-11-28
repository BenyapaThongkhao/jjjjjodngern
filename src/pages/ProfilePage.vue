<template>
  <q-page padding class="q-pa-md q-pa-sm-lg">
    <div class="q-mb-lg">
      <div class="text-h5 text-weight-bold text-dark">บัญชีและเป้าหมายการออม 🏦</div>
      <div class="text-caption text-grey-6">ดูข้อมูลผู้ใช้และติดตามความคืบหน้าเป้าหมายเงินออม</div>
    </div>

    <div class="row q-col-gutter-md" style="max-width: 820px">
      <div class="col-12 col-md-6">
        <q-card flat class="emerald-hero q-pa-md full-height">
          <q-card-section class="text-center">
            <div style="font-size: 46px">🐷✨</div>
            <div class="text-subtitle1 text-weight-bold q-mt-xs">เป้าหมายเงินออมต่อเดือน</div>
            <div class="text-h4 text-weight-bold money-num q-mt-sm" style="color: #f6d58e">
              {{ authStore.monthlySavingGoal.toLocaleString() }} ฿
            </div>
            <div class="text-caption q-mt-xs" style="opacity: 0.85">
              ยอดคงเหลือปัจจุบัน {{ financeStore.balance.toLocaleString() }} ฿
            </div>

            <q-linear-progress :value="savingProgress" color="secondary" track-color="white" size="10px" rounded
              class="q-mt-md" />
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-md-6">
        <q-card flat class="soft-card q-pa-sm full-height">
          <q-card-section class="row items-center q-gutter-md">
            <div class="flex flex-center" style="
                width: 52px;
                height: 52px;
                border-radius: 16px;
                background: #f5ebd1;
                font-size: 24px;
              ">
              🪙
            </div>
            <div>
              <div class="text-subtitle1 text-weight-bold">
                {{ authStore.user?.name || 'ผู้ใช้งาน' }}
              </div>
              <div class="text-caption text-grey-6">
                Username: {{ authStore.user?.username || '-' }} · Role: {{ authStore.user?.role || '-' }}
              </div>
            </div>
          </q-card-section>

          <q-separator color="grey-2" />

          <q-card-section class="q-gutter-md">
            <div class="text-subtitle2 text-weight-bold">ปรับเป้าหมายเงินออมต่อเดือน</div>
            <q-input v-model.number="goalInput" type="number" outlined rounded dense bg-color="grey-1" suffix="บาท"
              label="จำนวนเงินเป้าหมาย" />
            <q-btn color="primary" rounded unelevated icon="save" label="บันทึกเป้าหมาย" class="full-width"
              @click="updateGoal" />
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth-store'
import { useFinanceStore } from '@/stores/finance-store'

const $q = useQuasar()
const authStore = useAuthStore()
const financeStore = useFinanceStore()
const goalInput = ref(authStore.monthlySavingGoal)

const savingProgress = computed(() => {
  const goal = Number(authStore.monthlySavingGoal || 0)
  if (goal <= 0) return 0
  return Math.max(0, Math.min(financeStore.balance / goal, 1))
})

const updateGoal = () => {
  authStore.setSavingGoal(goalInput.value)
  $q.notify({ type: 'positive', message: 'บันทึกเป้าหมายการออมเรียบร้อยแล้ว 🎯' })
}
</script>