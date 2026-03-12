import { getNowServicerDate } from '@/api/tool.js'
const window = {
  state: {
    cacheRouteArray: [],
  },

  mutations: {
    setCacheRoute: (state, value) => {
      const temp = state.cacheRouteArray.find((el) => el.fullPath === value.fullPath)
      if (!temp) {
        state.cacheRouteArray.push(value)
      }
    },
  },
  actions: {},
}
export default window
