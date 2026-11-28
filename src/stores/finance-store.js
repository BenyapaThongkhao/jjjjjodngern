import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '@/boot/axios'

export const useFinanceStore = defineStore('finance', () => {
  const transactions = ref([])
  const categories = ref([])
  const loading = ref(false)
  const errorMessage = ref('')

  const isIncomeType = (type) => {
    const val = String(type || '')
      .trim()
      .toLowerCase()
    return val === 'income' || val === 'รายรับ'
  }

  const isExpenseType = (type) => {
    const val = String(type || '')
      .trim()
      .toLowerCase()
    return !isIncomeType(val) && val !== ''
  }

  const totalIncome = computed(() =>
    transactions.value
      .filter((item) => isIncomeType(item.type))
      .reduce((sum, item) => sum + Number(item.amount || 0), 0),
  )

  const totalExpense = computed(() =>
    transactions.value
      .filter((item) => isExpenseType(item.type))
      .reduce((sum, item) => sum + Number(item.amount || 0), 0),
  )

  const balance = computed(() => totalIncome.value - totalExpense.value)

  const getCategorySpent = (categoryName) =>
    transactions.value
      .filter((item) => isExpenseType(item.type) && item.category === categoryName)
      .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const handleApiError = (error, fallbackMsg) => {
    if (error.response) {
      errorMessage.value = `Server Error (${error.response.status}): ${fallbackMsg}`
    } else if (error.request) {
      errorMessage.value = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบ QCLI_API_URL หรืออินเทอร์เน็ต'
    } else {
      errorMessage.value = error.message || fallbackMsg
    }
  }

  const fetchAllData = async () => {
    loading.value = true
    errorMessage.value = ''
    try {
      const [txRes, catRes] = await Promise.all([api.get('/transactions'), api.get('/categories')])
      transactions.value = txRes.data
      categories.value = catRes.data
    } catch (error) {
      handleApiError(error, 'โหลดข้อมูลรายรับ–รายจ่ายไม่สำเร็จ')
    } finally {
      loading.value = false
    }
  }

  const addTransaction = async (payload) => {
    errorMessage.value = ''
    try {
      const res = await api.post('/transactions', payload)
      transactions.value.unshift(res.data)
      return res.data
    } catch (error) {
      handleApiError(error, 'เพิ่มรายการไม่สำเร็จ')
      throw error
    }
  }

  const updateTransaction = async (id, payload) => {
    errorMessage.value = ''
    try {
      const res = await api.put(`/transactions/${id}`, payload)
      const idx = transactions.value.findIndex((item) => String(item.id) === String(id))
      if (idx !== -1) transactions.value[idx] = res.data
      return res.data
    } catch (error) {
      handleApiError(error, 'แก้ไขรายการไม่สำเร็จ')
      throw error
    }
  }

  const deleteTransaction = async (id) => {
    errorMessage.value = ''
    try {
      await api.delete(`/transactions/${id}`)
      transactions.value = transactions.value.filter((item) => String(item.id) !== String(id))
    } catch (error) {
      handleApiError(error, 'ลบรายการไม่สำเร็จ')
      throw error
    }
  }

  const addCategory = async (payload) => {
    errorMessage.value = ''
    try {
      const res = await api.post('/categories', payload)
      categories.value.push(res.data)
      return res.data
    } catch (error) {
      handleApiError(error, 'เพิ่มหมวดหมู่ไม่สำเร็จ')
      throw error
    }
  }

  const updateCategory = async (id, payload) => {
    errorMessage.value = ''
    try {
      const res = await api.put(`/categories/${id}`, payload)
      const idx = categories.value.findIndex((item) => String(item.id) === String(id))
      if (idx !== -1) categories.value[idx] = res.data
      return res.data
    } catch (error) {
      handleApiError(error, 'แก้ไขหมวดหมู่ไม่สำเร็จ')
      throw error
    }
  }

  const deleteCategory = async (id) => {
    errorMessage.value = ''
    try {
      await api.delete(`/categories/${id}`)
      categories.value = categories.value.filter((item) => String(item.id) !== String(id))
    } catch (error) {
      handleApiError(error, 'ลบหมวดหมู่ไม่สำเร็จ')
      throw error
    }
  }

  return {
    transactions,
    categories,
    loading,
    errorMessage,
    totalIncome,
    totalExpense,
    balance,
    getCategorySpent,
    fetchAllData,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCategory,
    updateCategory,
    deleteCategory,
  }
})
