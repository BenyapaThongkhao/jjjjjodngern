<template>
  <q-page padding class="q-pa-md q-pa-sm-lg">
    <div class="row items-center justify-between q-col-gutter-sm q-mb-lg">
      <div>
        <div class="text-h5 text-weight-bold text-dark">จัดการหมวดหมู่และงบประมาณ 🗂️</div>
        <div class="text-caption text-grey-6">ควบคุมงบประมาณแต่ละหมวดหมู่ให้ไม่เกินแผน</div>
      </div>
      <q-btn color="primary" rounded unelevated icon="add" label="เพิ่มหมวดหมู่" @click="openCatDialog()" />
    </div>

    <div class="row q-col-gutter-md">
      <div v-for="cat in financeStore.categories" :key="cat.id" class="col-12 col-sm-6 col-md-4">
        <q-card flat class="soft-card q-pa-xs">
          <q-card-section>
            <div class="row items-center justify-between">
              <div class="row items-center q-gutter-sm">
                <div class="flex flex-center" style="
                    width: 38px;
                    height: 38px;
                    border-radius: 12px;
                    background: #eaf5f0;
                    font-size: 18px;
                  ">
                  {{ getCategoryEmoji(cat.name) }}
                </div>
                <div class="text-subtitle1 text-weight-bold text-dark">{{ cat.name }}</div>
              </div>
              <div class="q-gutter-xs">
                <q-btn flat dense round icon="edit" color="primary" @click="openCatDialog(cat)" />
                <q-btn flat dense round icon="delete" color="negative" @click="removeCategory(cat)" />
              </div>
            </div>

            <div class="row items-center justify-between text-caption text-grey-7 q-mt-md money-num">
              <span>ใช้ไปแล้ว {{ financeStore.getCategorySpent(cat.name).toLocaleString() }} ฿</span>
              <span class="text-weight-bold" style="color: #8c6218">
                งบ {{ Number(cat.budget || 0).toLocaleString() }} ฿
              </span>
            </div>

            <q-linear-progress :value="Math.min(getProgress(cat), 1)"
              :color="getProgress(cat) > 1 ? 'negative' : getProgress(cat) > 0.8 ? 'secondary' : 'primary'"
              track-color="grey-3" size="10px" rounded class="q-mt-sm" />
          </q-card-section>
        </q-card>
      </div>
    </div>

    <q-dialog v-model="catDialog" persistent>
      <q-card class="soft-card q-pa-xs" style="min-width: 320px; max-width: 420px; width: 100%">
        <q-card-section class="row items-center justify-between q-pb-xs">
          <div class="text-h6 text-weight-bold">
            {{ editingCatId ? '✏️ แก้ไขหมวดหมู่' : '✨ เพิ่มหมวดหมู่' }}
          </div>
          <q-btn flat round dense icon="close" color="grey-6" v-close-popup />
        </q-card-section>

        <q-card-section class="q-gutter-md">
          <q-input v-model="catForm.name" outlined rounded dense bg-color="grey-1" label="ชื่อหมวดหมู่" />
          <q-input v-model.number="catForm.budget" type="number" outlined rounded dense bg-color="grey-1" suffix="บาท"
            label="งบประมาณ" />
          <div class="row justify-end q-gutter-sm q-pt-xs">
            <q-btn flat rounded label="ยกเลิก" color="grey-7" v-close-popup />
            <q-btn color="primary" rounded label="บันทึก" unelevated @click="saveCategory" />
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useFinanceStore } from '@/stores/finance-store'

const $q = useQuasar()
const financeStore = useFinanceStore()

const catDialog = ref(false)
const editingCatId = ref(null)
const catForm = ref({ name: '', budget: 0 })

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

const getProgress = (cat) => {
  const budget = Number(cat.budget || 0)
  if (budget <= 0) return 0
  return financeStore.getCategorySpent(cat.name) / budget
}

const openCatDialog = (cat = null) => {
  if (cat) {
    editingCatId.value = cat.id
    catForm.value = { name: cat.name, budget: Number(cat.budget || 0) }
  } else {
    editingCatId.value = null
    catForm.value = { name: '', budget: 0 }
  }
  catDialog.value = true
}

const saveCategory = async () => {
  if (!catForm.value.name.trim()) {
    $q.notify({ type: 'warning', message: 'กรุณากรอกชื่อหมวดหมู่' })
    return
  }
  if (editingCatId.value) {
    await financeStore.updateCategory(editingCatId.value, catForm.value)
    $q.notify({ type: 'positive', message: 'แก้ไขหมวดหมู่แล้ว' })
  } else {
    await financeStore.addCategory(catForm.value)
    $q.notify({ type: 'positive', message: 'เพิ่มหมวดหมู่แล้ว' })
  }
  catDialog.value = false
}

const removeCategory = (cat) => {
  $q.dialog({
    title: 'ยืนยันการลบ',
    message: `ต้องการลบหมวดหมู่ "${cat.name}" ใช่หรือไม่?`,
    cancel: { label: 'ยกเลิก', flat: true, color: 'grey-7' },
    ok: { label: 'ลบหมวดหมู่', unelevated: true, color: 'negative' },
    persistent: true
  }).onOk(async () => {
    await financeStore.deleteCategory(cat.id)
    $q.notify({ type: 'positive', message: 'ลบหมวดหมู่แล้ว' })
  })
}

onMounted(() => {
  if (financeStore.categories.length === 0) {
    financeStore.fetchAllData()
  }
})
</script>