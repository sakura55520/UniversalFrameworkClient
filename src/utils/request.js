import axios from 'axios'
import { ElMessage } from 'element-plus'
import store from '@/stores/index.js'
import { getToken } from '@/utils/auth'
import { closeLoading, showLoading } from '@/utils/showOrHideLoading'

const exceptionMessageUrls = ['/core/equipment/eqp/status/change', '/MesCommonPrintController/getPrintParam']

// 创建axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_BASE_API, // api 的 base_url
  timeout: 120000, // 请求超时时间
})

export function requestUse(config) {
  if (config.baseUrl) config.url = import.meta.env[config.baseUrl] + config.url
  let url = config.url
  // 过滤掉空值
  if (config.data && !Array.isArray(config.data)) {
    const keys = Object.keys(config.data)
    // 不包含的，遇到值为空，直接删除
    keys.forEach((key) => {
      // ISNOTNULL，ISNULL后缀的可以传空
      if (key.includes('ISNOTNULL') || key.includes('ISNULL') || key.includes('NE')) {
        // 如果包含这两个参数，不做任何操作
      } else {
        if (config.data[key] === undefined || config.data[key] === null || config.data[key] === '')
          delete config.data[key]
      }
    })
  }

  if (config.params && !Array.isArray(config.params)) {
    const keys = Object.keys(config.params)
    // 不包含的，遇到值为空，直接删除
    keys.forEach((key) => {
      // ISNOTNULL，ISNULL后缀的可以传空
      if (key.includes('ISNOTNULL') || key.includes('ISNULL') || key.includes('NE')) {
        // 如果包含这两个参数，不做任何操作
      } else {
        if (
          config.params[key] === undefined ||
          config.params[key] === null ||
          config.params[key] === ''
        )
          delete config.params[key]
      }
    })
  }
  // get参数编码
  if (config.method === 'post') {
    if (
      config.url.includes('save') ||
      config.url.includes('update') ||
      config.url.includes('batchSave')
    ) {
      if (!config.data) config.data = { pageKey: 'basePageKey' }
      if (!config.data.pageKey) config.data.pageKey = 'basePageKey'
    }
    if (config.data && !Array.isArray(config.data)) {
      const { page, rows, ...options } = config.data
      if (page && rows) config.params = { ...config.params, page, rows }
      config.data = options
    }
    if (config.params) {
      const { page, rows, ...options } = config.params
      if (page && rows) config.params = { ...config.params, page, rows }
      config.data = {
        ...config.data,
        ...options,
      }
      // params 参数中，删除orderByRule
      const keys = Object.keys(config.params)
      keys.forEach((key) => {
        if (key.includes('orderByRule')) {
          delete config.params[key]
        }
      })
    }
  }

  let params = config.params || {}
  if(config.method === 'get' && params && !Array.isArray(params)) {
    let resultParams = {}
    for (const key of Object.keys(params)) {
      const value = params[key]
      if(typeof value === 'object') {
        for (const val of Object.keys(value)) {
          let paramName = encodeURIComponent(key + '[' + val + ']')
          resultParams[paramName] = value[val] 
        }
      }
      else resultParams[key] = params[key]
    }
    config.params = resultParams
  }

  // if (config.method === 'get' && config.params) {
  //   url += '?'
  //   const keys = Object.keys(config.params)
  //   for (const key of keys) {
  //     const value = config.params[key]
  //     if (value === undefined || value === null || value === '') {
  //       continue
  //     }
  //     url += `${key}=${encodeURIComponent(value)}&`
  //   }
  //   url = url.substring(0, url.length - 1)
  //   config.params = {}
  // }

  config.url = url
  if (!config.myHideLoading) {
    showLoading()
  }
  if (!config.Accept) {
    config.Accept = 'application/json'
  }
  const token = config.token
  if (token) {
    config.headers['token'] = token // 让每个请求携带自定义token 请根据实际情况自行修改
  } else {
    config.headers['token'] = getToken()
  }
  // 赋值语言
  const language = localStorage.getItem('locale')
  if (language == 'en') {
    config.headers['Accept-Language'] = 'en-US,en;q=0.9'
  } else if (language == 'zh') {
    config.headers['Accept-Language'] = 'zh-CN,zh;q=0.9'
  }
  // 配置是否为JSON
  if (config.isJson) {
    config.headers['Content-type'] = 'application/json'
    config.headers['Accept'] = 'application/json'
  }
  return config
}

// request拦截器
service.interceptors.request.use(
  (config) => {
    return requestUse(config)
  },
  (error) => {
    closeLoading()
    // Do something with request error
    console.log(error) // for debug
    Promise.reject(error)
  },
)

// response 拦截器
service.interceptors.response.use(
  (response) => {
    closeLoading()
    /**
     * code为非20000是抛错 可结合自己业务进行修改
     */
    const res = response.data
    res.code === undefined ? (res.code = 200) : ''
    // console.log('response',response);
    if (res.code !== 200) {
      if (!res.msg && !res.message) {
        ElMessage({
          showClose: true,
          message: '其他错误',
          type: 'error',
          duration: 5 * 1000,
        })
      } else if (
        res.code == 400 &&
        response.request.responseURL.indexOf(
          'MES_PC_SERVER/ProductionPaintingLine/getLineException',
        ) !== -1
      ) {
        Promise.reject(res.msg)
      }
      else if (res.code == 400 && exceptionMessageUrls.some(item => response.request.responseURL.indexOf(item) != -1)) {
        ElMessage({
          showClose: true,
          message: res.exceptionMessage,
          type: 'error',
          duration: 5 * 1000,
        })
      }
      else {
        ElMessage({
          showClose: true,
          message: res.msg || res.message,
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
      return Promise.reject(res)
    } else {
      return response.data
    }
  },
  (error) => {
    closeLoading()
    console.log('err' + error) // for debug
    ElMessage({
      showClose: true,
      message: "Server connection failed / 连接服务端失败 ：" + error,
      type: 'error',
      duration: 5 * 1000,
    })
    return Promise.reject(error)
  },
)

export default service
