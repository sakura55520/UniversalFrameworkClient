import axios from 'axios'
import { getToken } from './auth'
import { ElMessage } from 'element-plus'

// axios.defaults.headers.common['token'] = getToken()

/**
 * @author renwenji
 * @date 2020/1/10
 * @Description: 导入excel的方法
 * @params1: url 请求的地址
 * @params2: data 传递的数据参数
 * @returns: promise 成功resolve 失败reject
 */
let baseURL = import.meta.env.VITE_BASE_API_FORBASE
export function requestUpload(url, data) {
  console.log('test', `${baseURL}/MES_PC_FB_SERVER/${url}`)
  return new Promise((resolve, reject) => {
    axios({
      // url: `${import.meta.env.BASE_API}/${url}`,
      url: `${baseURL}/MES_PC_FB_SERVER/${url}`,
      method: 'POST',
      data,
    })
      .then((response) => {
        if (response.data.code === 200) {
          resolve(response)
        } else {
          ElMessage({
            message: response.data.message,
            type: 'error',
            duration: 5 * 1000,
          })
          reject(response)
        }
      })
      .catch((error) => {
        ElMessage({
          message: error.message,
          type: 'error',
          duration: 5 * 1000,
        })
        reject(error)
      })
  })
}
