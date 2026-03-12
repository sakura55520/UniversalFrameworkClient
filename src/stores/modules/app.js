import Cookies from 'js-cookie'

const app = {
  state: {
    sidebar: {
      opened: !+Cookies.get('sidebarStatus'),
      // opened: true,
      withoutAnimation: false,
    },
    currentLang: localStorage.getItem('locale') || 'zh',
    windowSize: 0,
    windowSizeAppMain: 0,
    device: 'desktop',
    currentRoute: sessionStorage.currentRoute ? sessionStorage.currentRoute : 'homePage_menu', // 当前默认路由为主页
  },
  mutations: {
    TOGGLE_SIDEBAR: (state) => {
      if (state.sidebar.opened) {
        Cookies.set('sidebarStatus', 1)
      } else {
        Cookies.set('sidebarStatus', 0)
      }
      state.sidebar.opened = !state.sidebar.opened
      state.sidebar.withoutAnimation = false
    },
    OPEN_SIDEBAR: (state) => {
      state.sidebar.opened = true
    },
    CLOSE_SIDEBAR: (state, withoutAnimation) => {
      Cookies.set('sidebarStatus', 1)
      state.sidebar.opened = false
    },
    TOGGLE_DEVICE: (state, device) => {
      state.device = device
    },
    CHANGE_WINDOW_SIZE: (state, size) => {
      state.windowSize = size
      localStorage.setItem('clientHeight',size.height)
    },
    WINDOW_SIZE_APPMAIN: (state, size) => {
      state.windowSizeAppMain = size
    },
    SET_CURRENT_ROUTE: (state, data = 'homePage_menu') => {
      state.currentRoute = data
      sessionStorage.currentRoute = data
    },
    SET_LANG: (state, lang) => {
      state.currentLang = lang
    }
  },
  actions: {
    // 切换语言的核心方法
    ChangeLang({ commit }, lang) {
      commit('SET_LANG',lang)
    },
    ToggleSideBar: ({ commit }) => {
      commit('TOGGLE_SIDEBAR')
    },
    OpenSideBar: ({ commit }) => {
      commit('OPEN_SIDEBAR')
    },
    CloseSideBar({ commit }) {
      commit('CLOSE_SIDEBAR')
    },
    ToggleDevice({ commit }, device) {
      commit('TOGGLE_DEVICE', device)
    },
    ChangeWindowSize: ({ commit }, size) => {
      commit('CHANGE_WINDOW_SIZE', size)
    },
    SetCurrentRoute: ({ commit }, data) => {
      commit('SET_CURRENT_ROUTE', data)
    },
  },
}

export default app
