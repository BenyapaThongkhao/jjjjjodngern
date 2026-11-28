import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore(
  'auth',
  () => {
    const user = ref(null)
    const accessToken = ref(null)
    const loading = ref(false)
    const errorMessage = ref('')
    const monthlySavingGoal = ref(5000)

    const isAuthenticated = computed(() => Boolean(accessToken.value))

    const login = async (username, password) => {
      loading.value = true
      errorMessage.value = ''
      try {
        await new Promise((resolve) => setTimeout(resolve, 400))
        if (username === 'student' && password === '123456') {
          accessToken.value = 'demo-local-token-student'
          user.value = {
            id: 1,
            username: 'student',
            name: 'Student User',
            role: 'student',
          }
          return true
        }
        errorMessage.value = 'Username หรือ Password ไม่ถูกต้อง (ลอง student / 123456)'
        return false
      } catch (error) {
        errorMessage.value = error.message || 'ไม่สามารถเข้าสู่ระบบได้'
        return false
      } finally {
        loading.value = false
      }
    }

    const logout = () => {
      accessToken.value = null
      user.value = null
      errorMessage.value = ''
      loading.value = false
    }

    const setSavingGoal = (amount) => {
      monthlySavingGoal.value = Number(amount) || 0
    }

    return {
      user,
      accessToken,
      loading,
      errorMessage,
      monthlySavingGoal,
      isAuthenticated,
      login,
      logout,
      setSavingGoal,
    }
  },
  {
    persist: true,
  },
)
