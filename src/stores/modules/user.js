import { login, ssoLogin, getCurrentUserInfo } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'

const user = {
  state: {
    token: getToken(),
    realName: sessionStorage.realName || '',
    id: sessionStorage.userId || '',
    electron:false,
    componentAppMap:{}
  },

  mutations: {
    SET_TOKEN(state, token) {
      state.token = token
    },
    SET_REALNAME(state, realName) {
      state.realName = realName
      sessionStorage.realName = realName
    },
    SET_ID(state, id) {
      state.id = id
      sessionStorage.userId = id
    },
    SET_ELECTRON(state, electron) {
      state.electron = electron
      sessionStorage.electron = electron
    },
    SET_COMPONENT_APP(state, componentAppMap) {
      state.componentAppMap = componentAppMap
    }
  },

  actions: {
    SetToken({ commit }, token) {
      return new Promise(resolve => {
        setToken(token)
        commit('SET_TOKEN', token)
        resolve()
      })
    },
    SetElectron({ commit }, electron) {
      return new Promise(resolve => {
        commit('SET_ELECTRON', electron)
        resolve()
      })
    },
    SetcomponentAppMap({ commit }, componentAppMap) {
      return new Promise(resolve => {
        commit('SET_COMPONENT_APP', componentAppMap)
        resolve()
      })
    },
    // 登录
    Login({ commit, state }, userInfo) {
      const username = userInfo.username.trim()
      return login(username, userInfo.password,userInfo.teamGroup,userInfo.classNo,state.electron ? 'electron' : 'web').then(res => {
        setToken(res.data)
        commit('SET_TOKEN', res.data)
      })
    },
    // code登录
    SsoLogin({ commit },code) {
      return ssoLogin(code).then(res => {
        setToken(res.data)
        commit('SET_TOKEN', res.data)
      })
    },
    getCurrentUserInfo({ commit }) {
      return new Promise((resolve, reject) => {
        getCurrentUserInfo().then(res => {
          sessionStorage.setItem('userName', res.data.realName)
          sessionStorage.setItem('userId', res.data.id)
          sessionStorage.setItem('userWorkNo', res.data.workNo)
          sessionStorage.setItem('className', res.data.className)
          sessionStorage.setItem('classNo', res.data.classNo)
          commit('SET_REALNAME', res.data.realName)
          commit('SET_ID', res.data.id)
          resolve()
        }).catch(error => {
          reject(error)
        })
      })
    },
    // 登出
    LogOut({ commit, state }) {
      return new Promise(resolve => {
        commit('SET_TOKEN', '')
        removeToken()
        commit('SET_REALNAME','')
        resolve()
      })
    },
    // remove token
    resetToken({ commit }) {
      return new Promise(resolve => {
        commit('SET_TOKEN', '')
        removeToken()
        resolve()
      })
    },

    // // 前端 登出
    // FedLogOut({ commit }) {
    //   return new Promise(resolve => {
    //     commit('SET_TOKEN', '')
    //     removeToken()
    //     resolve()
    //   })
    // }
  }
}

export default user
