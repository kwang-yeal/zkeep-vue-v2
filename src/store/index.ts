import { createStore } from 'vuex'
import createPersistedState from 'vuex-persistedstate'

export default createStore({
  state: {
    token: '',
    user: null,
    company: null,
    nav: false,
    termsAgreed: false,
  },
  mutations: {
    setToken(state, value) {
      state.token = value
    },
    setLogin(state, { token, user }) {
      state.token = token
      state.user = user
    },
    setCompany(state, company) {
      state.company = company
    },
    setTermsAgreed(state, value: boolean) {
      state.termsAgreed = value
    },
    setLogout(state) {
      state.token = ''
      state.user = null
      state.company = null
      state.termsAgreed = false
    },
    setNav(state) {
      state.nav = !state.nav
    },
  },
  getters: {
    isLogin(state) {
      if (state.token == undefined || state.token == null || state.token == '') {
        return false
      }

      return true
    },
    getToken(state) {
      return state.token
    },
    getUser(state) {
      return state.user
    },
    getCompany(state) {
      return state.company
    },
    getLevel(state) {
      if (state.user == null) {
        return 'none'
      }
      const memType = state.user.memType;
      const level = parseInt(memType);

      if (level < 1 || level > 4) {
        return 'none'
      }

      const levels = ['none', 'normal', 'manager', 'admin', 'admin']

      return levels[level]
    },
    getNav(state) {
      return state.nav
    },
  },
  plugins: [createPersistedState()],
})
