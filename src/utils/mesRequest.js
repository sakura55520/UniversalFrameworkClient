import axios from 'axios'
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus'
import store from '@/stores/index.js'
import { getToken } from '@/utils/auth'

const returnExceptionMessageUrls = ['routerxxx/station' ,'MesCommonPrintController/print']
const exceptionMessageUrls = ['/core/equipment/eqp/status/change', '/MesCommonPrintController/getPrintParam', '/MesCommonPrintController/printShow']

let loadingInstance
// 创建axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_BASE_API_PMS, // api 的 base_url
  timeout: 60000, // 请求超时时间
})

// request拦截器
service.interceptors.request.use(
  (config) => {
    loadingInstance = ElLoading.service({
      background: 'rgba(0, 0, 0, 0.8)',
      customClass: 'Loading',
      text: 'Loading...',
    })
    // config.headers['token'] = getToken() // 让每个请求携带自定义token 请根据实际情况自行修改
    config.headers['tenant-id'] = 1
    config.headers['Content-type'] = 'application/json'
    // config.params.responseType = 'json'
    config.headers['Accept'] = 'application/json'
    const token = getToken()
    if (token) {
      config.headers['token'] = token // 让每个请求携带自定义token 请根据实际情况自行修改
    } else if (config.token) {
      config.headers['token'] = config.token
    }
    // 赋值语言
    const language = localStorage.getItem('locale')
    if (language == 'en') {
      config.headers['Accept-Language'] = 'en-US,en;q=0.9'
    } else if (language == 'zh') {
      config.headers['Accept-Language'] = 'zh-CN,zh;q=0.9'
    }
    return config
  },
  (error) => {
    loadingInstance.close()
    // Do something with request error
    console.log(error) // for debug
    Promise.reject(error)
  },
)

// response 拦截器
service.interceptors.response.use(
  (response) => {
    loadingInstance.close()
    /**
     * code为非20000是抛错 可结合自己业务进行修改
     */
    const res = response.data
    res.code === undefined ? (res.code = 200) : ''
    if (res.code !== 200 && res.code !== 0) {
      if (res.code == 400 && exceptionMessageUrls.some(item => response.request.responseURL.indexOf(item) != -1)) {
        ElMessage({
          showClose: true,
          message: res.exceptionMessage,
          type: 'error',
          duration: 5 * 1000,
        })
      }else if (
        res.code == 400 &&
        returnExceptionMessageUrls.includes(item => response.request.responseURL.indexOf(item) != -1)
      ) {
        return res.exceptionMessage
      }
      else {
        ElMessage({
          message: res.msg,
          type: 'error',
          duration: 5 * 1000,
        })
      }

      // 401:Token 过期了;
      if (res.code === 401) {
        store.dispatch('LogOut').then(() => {
          location.reload() // 为了重新实例化vue-router对象 避免bug
        })
      }
      return Promise.reject(res.msg ? res.msg : 'error')
    } else {
      return response.data
    }
  },
  (error) => {
    loadingInstance.close()
    console.log('err' + error) // for debug
    ElMessage({
      message: "Server connection failed / 连接服务端失败 ：" + error,
      type: 'error',
      duration: 5 * 1000,
    })
    return Promise.reject(error)
  },
)

export default service
