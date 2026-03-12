// import Vue from 'vue'
// import Vuex from 'vuex'
import { createStore } from 'vuex'
import app from './modules/app'
import normal from './modules/normal'
import user from './modules/user'
import tagsView from './modules/tagsView'
import getters from './getters'
import window from './modules/window'
import permission from './modules/permisssion'
import cacheRoute from './modules/cacheRoute'

// Vue.use(Vuex)

const store = createStore({
  modules: {
    app,
    normal,
    user,
    tagsView,
    permission,
    window,
    cacheRoute,
  },
  getters,
})

export default store
