import { getPermission } from '@/api/login'
import { getTreePerm } from '@/api/system'
import { ASYNC_ROUTES, CONSTANT_ROUTES } from '@/router/constants'
import Layout from '@/views/layout/Layout.vue'
import { template } from 'lodash-es'
import { toRaw } from 'vue'
/**
 * Use meta.role to determine if the current user has permission
 * @param menu
 * @param route
 */
function hasPermission(menu, route) {
  if (route.text) {
    return menu.includes(route.text)
  } else {
    return true
  }
}
function hasPermissionCode(menu, route) {
  if (route.code) {
    return menu.includes(route.code)
  } else {
    return true
  }
}

/**
 * Filter asynchronous routing tables by recursion
 * @param routes asyncRoutes
 * @param menu
 */
export function filterAsyncRoutes(routes, menu) {
  const res = []

  routes.forEach((route) => {
    const tmp = { ...route }
    if (hasPermission(menu, tmp)) {
      if (tmp.children) {
        tmp.children = filterAsyncRoutes(tmp.children, menu)
      }
      res.push(tmp)
    }
  })
  return res
}

const fileArray = import.meta.glob('@/views/**')
export function filterAndGiveComponent(routes, menu) {
  const res = []
  routes.forEach((route) => {
    // 将menu_code放到meta中，方便tagView做国际化使用
    route.meta = route.meta || {}
    Object.assign(route.meta, { code: route.code,routerId:route.id, ...(route.extra || {}) })
    // const tmp = { ...route }
    // const tmp = Object.assign({}, route)
    const tmp = { ...toRaw(route) }
    // console.log('tmp', tmp, route)
    if (hasPermissionCode(menu, tmp)) {
      if (tmp.extra) {
        tmp.props = tmp.extra
        const objKeys = Object.keys(tmp.extra)
        objKeys.forEach((el) => {
          try {
            if(JSON.parse(tmp.extra[el]) == Infinity) throw new Error('转成了数字')
            tmp.props[el] = JSON.parse(tmp.extra[el])
          } catch (e) {
            tmp.props[el] = tmp.extra[el]
            // console.log('JSON.parse', tmp.extra, tmp.props)
            // console.error(e)
          }
        })
      } else {
        tmp.props = {}
      }
      if (tmp.children) {
        tmp.children = filterAndGiveComponent(tmp.children, menu)
      }
      if (tmp.component == 'Layout') {
        tmp.component = Layout
      } else if (tmp.component) {
        const tempUrl = `/src/views/${route.component}.vue`
        tmp.component = fileArray[tempUrl]
      } else {
        // tmp.component = () => import(`@/views/system/menu/index.vue`)
        tmp.component = fileArray[`/src/views/system/menu/index.vue`]
      }
      res.push(tmp)
    }
  })
  return res
}
// 筛选，去除第一层路由节点
export function getMenuAndDirMap(routes) {
  const result = []
  routes.forEach((route) => {
    if (route.children && route.children.length > 0 && route.type == 'nav') {
      result.push(...route.children)
    } else {
      result.push(route)
    }
  })
  return result
}
const formateAllRoutes = (routes) => {
  routes.sort((a, b) => a.menuSort - b.menuSort)
  routes.forEach((route) => {
    route.text = route.code
    if (route.children) {
      formateAllRoutes(route.children)
    }
  })
  return routes
}
// 根据用户权限，筛选出菜单和目录
const filterAllRoutesWithPermission = (routes, menu) => {
  const sourceTemp = JSON.parse(JSON.stringify(routes))
  const deleteIndex = []
  sourceTemp.forEach((route, index) => {
    if (menu.includes(route.code) || route.type == 'nav') {
      if (route.children && route.children.length > 0) {
        route.children = filterAllRoutesWithPermission(route.children, menu)
      }
    } else {
      deleteIndex.unshift(index)
    }
  })
  // console.log('deleteIndex',sourceTemp, deleteIndex)
  deleteIndex.forEach((itemIndex) => {
    sourceTemp.splice(itemIndex, 1)
  })
  return sourceTemp
}
const state = {
  arrMenu: sessionStorage.menu || [],
  arrButton: sessionStorage.arrButton || [],
  arrNotification: sessionStorage.arrNotification || [],
  hasGetRules: false,
  routes: [],
  addRoutes: [],
  allRoutesMap: [], // 包含顶层的路由信息
  menuAndDirRoute: [], // 包含组件的路由信息
}

const mutations = {
  SET_ARRBUTTON(state, button) {
    state.arrButton = button
    sessionStorage.arrButton = button
  },
  SET_ARRMENU(state, menu) {
    state.arrMenu = menu
    sessionStorage.menu = menu
    state.hasGetRules = true
  },
  SET_ARRNOTIFICATION(state, notification) {
    state.arrNotification = notification
    sessionStorage.arrNotification = notification
  },
  SET_ROUTES: (state, routes) => {
    state.addRoutes = routes
    state.routes = CONSTANT_ROUTES.concat(routes)
  },
  SET_AllRoutesMap(state, allRoutes) {
    state.allRoutesMap = allRoutes
  },
  SET_MenuAndDirRoute(state, menuAndDirRoute) {
    state.menuAndDirRoute = menuAndDirRoute
  },
  SET_AllMenuAndDirPremissionTree(state, allMenuAndDirPermissionTree) {
    state.allMenuAndDirPermissionTree = allMenuAndDirPermissionTree
  },
}

const actions = {
  getAllRoutes({ commit }) {
    return new Promise((resolve, reject) => {
      getTreePerm()
        .then((res) => {
          const temp = formateAllRoutes(res.data)
          commit('SET_AllRoutesMap', temp)
          resolve(temp)
        })
        .catch((error) => {
          reject(error)
        })
    })
  },
  getPermission({ commit }, id) {
    return new Promise((resolve, reject) => {
      getPermission(id)
        .then((res) => {
          console.log('res', res)
          // const menu = res.data.filter(item => item.type === 'menu').map(ele => ele.code)
          const menu = res.data
            .filter(
              (item) =>
                !item.code.includes('pda_') && (item.type === 'menu' || item.type === 'dir'),
            )
            .map((ele) => ele.code)
          const buttons = res.data.filter((item) => item.type === 'button').map((ele) => ele.code)
          const notification = res.data
            .filter((item) => item.type === 'notification')
            .map((ele) => ele.code)
          commit('SET_ARRBUTTON', buttons)
          commit('SET_ARRMENU', menu)
          commit('SET_ARRNOTIFICATION', notification)
          // 筛选菜单和组件
          const menuAndDirMap = getMenuAndDirMap(state.allRoutesMap)
          // 根据权限筛选， 并赋值组件
          const menuAndDirMapFilter = filterAndGiveComponent(menuAndDirMap, menu)
          commit('SET_MenuAndDirRoute', menuAndDirMapFilter)
          // 根据权限筛选出菜单和组件(树状形式)
          const menuTree = filterAllRoutesWithPermission(state.allRoutesMap, menu)
          commit('SET_AllMenuAndDirPremissionTree', menuTree)
          // const accessedRoutes = filterAsyncRoutes(ASYNC_ROUTES, menu)
          const accessedRoutes = filterAsyncRoutes(menuAndDirMapFilter, menu)
          commit('SET_ROUTES', accessedRoutes)
          resolve(accessedRoutes)
        })
        .catch((error) => {
          reject(error)
        })
    })
  },
}

export default {
  state,
  mutations,
  actions,
}
