<template>
  <q-page padding class="q-pa-sm q-pa-sm-lg">
    <div class="row items-center justify-between q-col-gutter-sm q-mb-md">
      <div class="col-12 col-sm-auto">
        <div class="text-h5 text-weight-bold text-dark">
          สวัสดี, {{ authStore.user?.name || 'Student' }} 👋
        </div>
        <div class="text-caption text-grey-6">สรุปภาพรวมการเงินและรายการรับ–จ่ายของคุณ</div>
      </div>
      <div class="col-12 col-sm-auto row q-gutter-xs q-gutter-sm-sm">
        <q-btn outline rounded dense class="q-px-sm q-px-sm-md" color="primary" icon="refresh" label="รีเฟรช"
          :loading="financeStore.loading" @click="financeStore.fetchAllData()" />
        <q-btn color="primary" rounded dense class="q-px-sm q-px-sm-md" unelevated icon="add" label="เพิ่มรายการ"
          @click="openCreateDialog" />
      </div>
    </div>

    <div class="row q-col-gutter-sm q-col-gutter-sm-md q-mb-md">
      <div class="col-12 col-sm-4">
        <q-card flat class="stat-card stat-balance q-pa-xs">
          <q-card-section class="row items-center justify-between no-wrap q-pa-sm q-pa-sm-md">
            <div>
              <div class="text-caption text-weight-bold" style="color: #8c6218">
                ยอดเงินคงเหลือสุทธิ
              </div>
              <div class="text-h6 text-sm-h5 text-weight-bold money-num q-mt-xs" style="color: #6b480e">
                {{ financeStore.balance.toLocaleString() }} ฿
              </div>
              <div class="text-caption text-grey-7 q-mt-xs">
                เป้าออม: {{ authStore.monthlySavingGoal.toLocaleString() }} ฿
              </div>
            </div>
            <div class="emoji-badge" style="background: rgba(200, 150, 62, 0.18)">
              💰
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-4">
        <q-card flat class="stat-card stat-income q-pa-xs">
          <q-card-section class="row items-center justify-between no-wrap q-pa-sm q-pa-sm-md">
            <div>
              <div class="text-caption text-positive text-weight-bold">รายรับรวม</div>
              <div class="text-h6 text-sm-h5 text-positive text-weight-bold money-num q-mt-xs">
                +{{ financeStore.totalIncome.toLocaleString() }} ฿
              </div>
              <div class="text-caption text-grey-7 q-mt-xs">กระแสเงินเข้าทั้งหมด</div>
            </div>
            <div class="emoji-badge" style="background: rgba(21, 128, 61, 0.14)">
              📈
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-4">
        <q-card flat class="stat-card stat-expense q-pa-xs">
          <q-card-section class="row items-center justify-between no-wrap q-pa-sm q-pa-sm-md">
            <div>
              <div class="text-caption text-negative text-weight-bold">รายจ่ายรวม</div>
              <div class="text-h6 text-sm-h5 text-negative text-weight-bold money-num q-mt-xs">
                -{{ financeStore.totalExpense.toLocaleString() }} ฿
              </div>
              <div class="text-caption text-grey-7 q-mt-xs">ค่าใช้จ่ายสะสม</div>
            </div>
            <div class="emoji-badge" style="background: rgba(194, 65, 12, 0.14)">
              🧾
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <q-banner v-if="financeStore.errorMessage" class="bg-red-1 text-negative q-mb-md" rounded>
      {{ financeStore.errorMessage }}
    </q-banner>

    <q-card flat class="soft-card">
      <q-card-section class="row q-col-gutter-sm q-col-gutter-sm-md items-center q-pa-sm q-pa-sm-md">
        <div class="col-12 col-sm-4">
          <q-select v-model="typeFilter" :options="typeFilterOptions" emit-value map-options outlined rounded dense
            bg-color="grey-1" label="กรองประเภท" />
        </div>
        <div class="col-12 col-sm-8">
          <q-input v-model="searchText" outlined rounded dense clearable bg-color="grey-1"
            label="ค้นหารายการ หรือ หมวดหมู่">
            <template #prepend>
              <q-icon name="search" color="primary" />
            </template>
          </q-input>
        </div>
      </q-card-section>

      <q-separator color="grey-2" />

      <q-table :rows="filteredTransactions" :columns="columns" row-key="id" :loading="financeStore.loading"
        :grid="$q.screen.lt.sm" flat :rows-per-page-options="[5, 10, 20, 0]">
        <template #item="props">
          <div class="col-12 q-pa-xs">
            <q-card flat bordered class="q-pa-sm"
              style="border-radius: 16px; border-color: #eceae2; background: #fffdf9">
              <div class="row items-center justify-between no-wrap">
                <div class="ellipsis q-pr-sm">
                  <div class="text-subtitle2 text-weight-bold text-dark ellipsis">
                    {{ props.row.title }}
                  </div>
                  <div class="row items-center q-gutter-xs q-mt-xs">
                    <q-badge rounded class="q-px-xs q-py-none text-caption" :style="isIncome(props.row.type)
                        ? 'background: #dcf2e7; color: #15803d'
                        : 'background: #ffedd5; color: #c2410c'
                      ">
                      {{ isIncome(props.row.type) ? 'รายรับ' : 'รายจ่าย' }}
                    </q-badge>
                    <span class="text-caption text-grey-7">
                      {{ getCategoryEmoji(props.row.category) }} {{ props.row.category }}
                    </span>
                    <span class="text-caption text-grey-5">· {{ props.row.date }}</span>
                  </div>
                </div>

                <div class="column items-end no-wrap">
                  <div class="text-subtitle1 text-weight-bold money-num"
                    :class="isIncome(props.row.type) ? 'text-positive' : 'text-negative'">
                    {{ isIncome(props.row.type) ? '+' : '-' }}{{ Number(props.row.amount).toLocaleString() }} ฿
                  </div>
                  <div class="row items-center q-gutter-none q-mt-xs">
                    <q-btn flat dense round size="sm" icon="edit" color="primary" @click="openEditDialog(props.row)" />
                    <q-btn flat dense round size="sm" icon="delete" color="negative"
                      @click="confirmDelete(props.row)" />
                  </div>
                </div>
              </div>
            </q-card>
          </div>
        </template>

        <template #body-cell-category="props">
          <q-td :props="props">
            <q-chip dense style="background: #f3f1ea; color: #3d382b" class="text-weight-medium">
              {{ getCategoryEmoji(props.row.category) }} {{ props.row.category }}
            </q-chip>
          </q-td>
        </template>

        <template #body-cell-type="props">
          <q-td :props="props">
            <q-badge rounded class="q-px-sm q-py-xs text-weight-medium" :style="isIncome(props.row.type)
                ? 'background: #dcf2e7; color: #15803d'
                : 'background: #ffedd5; color: #c2410c'
              ">
              {{ isIncome(props.row.type) ? 'รายรับ' : 'รายจ่าย' }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-amount="props">
          <q-td :props="props" class="text-weight-bold money-num">
            <span :class="isIncome(props.row.type) ? 'text-positive' : 'text-negative'">
              {{ isIncome(props.row.type) ? '+' : '-' }}{{ Number(props.row.amount).toLocaleString() }} ฿
            </span>
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props" class="q-gutter-xs">
            <q-btn flat dense round icon="edit" color="primary" @click="openEditDialog(props.row)">
              <q-tooltip>แก้ไข</q-tooltip>
            </q-btn>
            <q-btn flat dense round icon="delete" color="negative" @click="confirmDelete(props.row)">
              <q-tooltip>ลบ</q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </q-card>

    <q-dialog v-model="formDialog" persistent>
      <q-card class="soft-card q-pa-xs" style="min-width: 310px; max-width: 460px; width: 100%">
        <q-card-section class="row items-center justify-between q-pb-xs">
          <div class="text-h6 text-weight-bold">
            {{ isEditing ? '✏️ แก้ไขรายการ' : '✨ เพิ่มรายการใหม่' }}
          </div>
          <q-btn flat round dense icon="close" color="grey-6" v-close-popup />
        </q-card-section>

        <q-card-section>
          <q-form ref="txFormRef" class="q-gutter-md">
            <div>
              <div class="text-caption text-grey-7 q-mb-xs">ประเภทรายการ</div>
              <q-btn-toggle v-model="form.type" spread unelevated rounded toggle-color="primary" :options="[
                { label: 'รายจ่าย', value: 'expense', slot: 'expense' },
                { label: 'รายรับ', value: 'income', slot: 'income' }
              ]">
                <template #expense>
                  <div class="row items-center no-wrap q-gutter-xs"
                    :class="form.type === 'expense' ? 'text-white' : 'text-negative'">
                    <span>🧾</span>
                  </div>
                </template>
                <template #income>
                  <div class="row items-center no-wrap q-gutter-xs"
                    :class="form.type === 'income' ? 'text-white' : 'text-positive'">
                    <span>💵</span>
                  </div>
                </template>
              </q-btn-toggle>
            </div>

            <q-input v-model="form.title" outlined rounded dense bg-color="grey-1" label="ชื่อรายการ"
              :rules="[(val) => !!val || 'กรุณากรอกชื่อรายการ']" />

            <q-select v-model="form.category" :options="categoryOptions" use-input input-debounce="0"
              new-value-mode="add-unique" outlined rounded dense bg-color="grey-1"
              label="หมวดหมู่ (เลือกจากรายการ หรือพิมพ์ใหม่แล้วกด Enter)"
              :rules="[(val) => !!val || 'กรุณาเลือกหรือกรอกหมวดหมู่']" />

            <q-input v-model.number="form.amount" type="number" outlined rounded dense bg-color="grey-1" suffix="บาท"
              label="จำนวนเงิน" :rules="[(val) => Number(val) > 0 || 'จำนวนเงินต้องมากกว่า 0']" />

            <q-input v-model="form.date" type="date" outlined rounded dense bg-color="grey-1" label="วันที่" />

            <div class="row justify-end q-gutter-sm q-pt-sm">
              <q-btn flat rounded label="ยกเลิก" color="grey-7" v-close-popup />
              <q-btn color="primary" rounded label="บันทึก" unelevated @click="saveTransaction" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth-store'
import { useFinanceStore } from '@/stores/finance-store'

const $q = useQuasar()
const authStore = useAuthStore()
const financeStore = useFinanceStore()

const typeFilter = ref('all')
const searchText = ref('')
const formDialog = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const txFormRef = ref(null)

const isIncome = (type) => {
  const val = String(type || '').trim().toLowerCase()
  return val === 'income' || val === 'รายรับ'
}

const getCategoryEmoji = (catName) => {
  const name = String(catName || '').toLowerCase()
  if (name.includes('อาหาร') || name.includes('กิน') || name.includes('ข้าว')) return '🍜'
  if (name.includes('น้ำ') || name.includes('กาแฟ') || name.includes('ชา')) return '🧋'
  if (name.includes('เดินทาง') || name.includes('รถ') || name.includes('น้ำมัน')) return '🚗'
  if (name.includes('เงินเดือน') || name.includes('รายรับ') || name.includes('โบนัส')) return '💰'
  if (name.includes('ช้อป') || name.includes('เสื้อ') || name.includes('ของใช้')) return '🛍️'
  if (name.includes('บ้าน') || name.includes('หอ') || name.includes('ไฟ')) return '🏠'
  if (name.includes('เรียน') || name.includes('หนังสือ')) return '📚'
  return '🏷️'
}

const categoryOptions = computed(() => {
  const names = financeStore.categories
    .map((cat) => String(cat.name || '').trim())
    .filter(Boolean)
  return [...new Set(names)]
})

const typeFilterOptions = [
  { label: 'ทั้งหมด', value: 'all' },
  { label: 'เฉพาะรายรับ', value: 'income' },
  { label: 'เฉพาะรายจ่าย', value: 'expense' }
]

const createDefaultForm = () => ({
  type: 'expense',
  title: '',
  category: categoryOptions.value[0] || '',
  amount: 0,
  date: new Date().toISOString().slice(0, 10)
})

const form = ref(createDefaultForm())

const columns = [
  { name: 'date', label: 'วันที่', field: 'date', align: 'left', sortable: true },
  { name: 'title', label: 'รายการ', field: 'title', align: 'left', sortable: true },
  { name: 'category', label: 'หมวดหมู่', field: 'category', align: 'left', sortable: true },
  { name: 'type', label: 'ประเภท', field: 'type', align: 'center' },
  { name: 'amount', label: 'จำนวนเงิน', field: 'amount', align: 'right', sortable: true },
  { name: 'actions', label: 'จัดการ', field: 'actions', align: 'center' }
]

const filteredTransactions = computed(() => {
  return financeStore.transactions.filter((item) => {
    const matchType =
      typeFilter.value === 'all' ||
      (typeFilter.value === 'income' && isIncome(item.type)) ||
      (typeFilter.value === 'expense' && !isIncome(item.type))
    const q = searchText.value.trim().toLowerCase()
    const matchSearch =
      !q ||
      String(item.title || '').toLowerCase().includes(q) ||
      String(item.category || '').toLowerCase().includes(q)
    return matchType && matchSearch
  })
})

const openCreateDialog = async () => {
  isEditing.value = false
  editingId.value = null
  form.value = createDefaultForm()
  formDialog.value = true
  await nextTick()
  txFormRef.value?.resetValidation()
}

const openEditDialog = async (row) => {
  isEditing.value = true
  editingId.value = row.id
  form.value = {
    type: isIncome(row.type) ? 'income' : 'expense',
    title: row.title,
    category: row.category,
    amount: Number(row.amount),
    date: row.date || new Date().toISOString().slice(0, 10)
  }
  formDialog.value = true
  await nextTick()
  txFormRef.value?.resetValidation()
}

const saveTransaction = async () => {
  const valid = await txFormRef.value?.validate()
  if (!valid) return

  const payload = {
    ...form.value,
    amount: Number(form.value.amount)
  }

  try {
    if (isEditing.value) {
      await financeStore.updateTransaction(editingId.value, payload)
      $q.notify({ type: 'positive', message: 'แก้ไขรายการเรียบร้อยแล้ว' })
    } else {
      await financeStore.addTransaction(payload)
      $q.notify({ type: 'positive', message: 'เพิ่มรายการเรียบร้อยแล้ว' })
    }
    formDialog.value = false
  } catch {
    $q.notify({ type: 'negative', message: financeStore.errorMessage || 'บันทึกรายการไม่สำเร็จ' })
  }
}

const confirmDelete = (row) => {
  $q.dialog({
    title: 'ยืนยันการลบ',
    message: `ต้องการลบรายการ "${row.title}" ใช่หรือไม่?`,
    cancel: { label: 'ยกเลิก', flat: true, color: 'grey-7' },
    ok: { label: 'ลบรายการ', unelevated: true, color: 'negative' },
    persistent: true
  }).onOk(async () => {
    try {
      await financeStore.deleteTransaction(row.id)
      $q.notify({ type: 'positive', message: 'ลบรายการเรียบร้อยแล้ว' })
    } catch {
      $q.notify({ type: 'negative', message: financeStore.errorMessage || 'ลบรายการไม่สำเร็จ' })
    }
  })
}

onMounted(() => {
  financeStore.fetchAllData()
})
</script>