const normal = {
  state: {
    changeMaterialData: {}
  },
  mutations: {
    SET_CHANGEMATERIALDATA: (state, data) => {
      state.changeMaterialData = data
    }
  },
  actions: {
    setChangeMaterialData: ({ commit }, data) => {
      commit('SET_CHANGEMATERIALDATA', data)
    }
  }
}

export default normal
