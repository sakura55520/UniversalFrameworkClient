import { createRouter, createWebHistory } from 'vue-router'
 import * as currencyApi from '@/api/currencyApi'
// import HomeView from '../views/HomeView.vue'
import { getToken } from '@/utils/auth'
import store from '@/stores/index.js'
import { CONSTANT_ROUTES } from '@/router/constants'
import { ElDialog, ElLoading } from 'element-plus'
import { formatterI18nData } from '@/i18n/index'
import { getI18nDataByPageKey as getI18nDataByPageKeyAsync } from '@/api/dataConfig/currencyApi'
import { setUrlToken, getUrlParamByKey } from '@/utils/setUrlToken'
if (getUrlParamByKey('Admin-Token') && (!sessionStorage.getItem('Admin-Token') || sessionStorage.getItem('Admin-Token') != getUrlParamByKey('Admin-Token'))) {
  setUrlToken()
}
if (getUrlParamByKey('userId') && !sessionStorage.getItem('userId')) {
  setUrlToken()
}
// Minimal interface for Element Plus loading instance (extendable)
interface ILoadingInstance {
  close: () => void
  [key: string]: unknown
}

let loadingInstance: ILoadingInstance | null = null
let loadingTimeout: number | null = null

console.log('CONSTANT_ROUTES', CONSTANT_ROUTES)
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: CONSTANT_ROUTES,
})
// 不重定向白名单
const whiteList = [
  '/login',
  '/deviceManage/repairManage/order_editDialog',
  '/fiveworkShopMonit',
  '/dataConfig/dictionary',
  '/productionKpiMonitoring_full',
  '/personalized/loginPortal',
  '/personalized/systemEntry',
]
// 获取当前页面国际化数据
function getI18nDataByPageKey(pageKey) {
  if (!pageKey) return
  getI18nDataByPageKeyAsync({ pageKey: pageKey }).then((res) => {
    formatterI18nData(res.data)
  })
}

router.beforeEach(async (to, from, next) => {
  if (!sessionStorage.getItem('Admin-Token')) {
    setUrlToken()
  }
  const token = getToken()
  if (to.meta.pageKey) {
    getI18nDataByPageKey(to.meta.pageKey)
  }
  loadingInstance = ElLoading.service({
    fullscreen: true,
    background: 'rgba(0, 0, 0, 0.8)',
    text: 'Route Loading',
  })
  // 清除上次定时器（如果有），并设置最大显示时长 30s
  if (loadingTimeout) {
    clearTimeout(loadingTimeout)
    loadingTimeout = null
  }
  loadingTimeout = window.setTimeout(() => {
    try {
      if (loadingInstance && typeof loadingInstance.close === 'function') {
        loadingInstance.close()
      }
    } catch (e) {
      // ignore
    } finally {
      loadingInstance = null
      if (loadingTimeout) {
        clearTimeout(loadingTimeout)
        loadingTimeout = null
      }
    }
  }, 30000)
  const realName = store.state.user.realName
  const id = store.state.user.id || sessionStorage.getItem('userId')
  if (to.meta && to.meta.fileName && to.meta.fileType !== 'frm') {
    store.commit('setCacheRoute', to)
  }
  // 解决浏览器后退带来的遮罩层不关闭的问题
  // ElDialog.props.modalAppendToBody.default = false
  const componentAppMap = store.getters.componentAppMap
  for (const key in componentAppMap) {
    if (key.includes('test_')) {
      componentAppMap[key].forEach((element: { unmount: () => void; innerHTML: string }) => {
        element.unmount()
        element.innerHTML = ''
      })
    }
  }
  if (token) {
    if (!store.state.permission.hasGetRules) {
      if (id) {
        try {
          // 获取所有路由信息
          await store.dispatch('getAllRoutes')
          const accessRoutes = await store.dispatch('getPermission', id)
          // router.addRoutes(accessRoutes)
          accessRoutes.forEach((route) => {
            if (route.path[0] != '/')
              route.path = '/' + route.path
            if (route.type == 'dir')
              route.name = route.name + '_dir'
            router.addRoute(route)
          })
          next({ ...to, replace: true })
        } catch (error) {
          console.log('路由报错信息', error)
          await store.dispatch('resetToken')
          next(`/login`)
        }
      } else {
        next()
      }
    } else {
      if (to.name === 'login') {
        next('/homeLayout/dashboard')
      } else {
        currencyApi.currencyPost('AuthPermissionOperateInfo/save',{name:to.name,code:to.meta.code,permissionId:to.meta.routerId})
        next()
      }
    }
  } else {
    if (whiteList.indexOf(to.path) !== -1 || to.path.includes('WhiteList')) next()
    else next({ name: 'login' })
  }
})
router.afterEach(() => {
  try {
    if (loadingInstance && typeof loadingInstance.close === 'function') {
      loadingInstance.close()
    }
  } catch (e) {
    // ignorez
  } finally {
    loadingInstance = null
    if (loadingTimeout) {
      clearTimeout(loadingTimeout)
      loadingTimeout = null
    }
  }
})
// 点击菜单时，捕捉报错，刷新页面
router.onError(error => {
  if (error.message.includes("Failed to fetch dynamically imported module")) {
      window.location.reload();
  }
});
export default router
