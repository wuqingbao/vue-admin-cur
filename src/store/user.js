import { defineStore } from 'pinia'

const STORAGE_KEY = 'admin_demo_user'

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function persist(payload) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

export const useUserStore = defineStore('user', {
  state: () => {
    const persisted = loadPersisted()
    return {
      username: persisted?.username || '',
      token: persisted?.token || '',
    }
  },
  getters: {
    isLoggedIn: (state) => Boolean(state.token),
  },
  actions: {
    async login({ username, password }) {
      if (username === 'admin' && password === '123456') {
        this.username = username
        this.token = `demo_${Date.now()}`
        persist({ username: this.username, token: this.token })
        return true
      }
      return false
    },
    logout() {
      this.username = ''
      this.token = ''
      localStorage.removeItem(STORAGE_KEY)
    },
  },
})

