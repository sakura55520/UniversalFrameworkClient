import axios from 'axios'
import { getToken } from './auth'
import { ElMessage, ElMessageBox } from 'element-plus'
import { showLoading, closeLoading } from '@/utils/showOrHideLoading'
import { i18n } from '@/i18n/index' //国际化
axios.defaults.headers.common['token'] = getToken()

/**
 * @author renwenji
 * @date 2020/1/9
 * @Description: 导出excel的方法
 * @params1: url 请求的地址
 * @params2: data 传递的数据参数
 * @returns: promise 成功resolve 失败reject
 */
export function exportExcel(url, data = {}, type = 'post') {
  return new Promise((resolve, reject) => {
    showLoading()
    let requestData = type == 'post' ? {
      url,
      method: 'POST',
      data: data,
      responseType: 'blob', // 非常重要
      headers: {
        Token: getToken(),
      },
    } : {
      url,
      method: 'GET',
      params: data,
      responseType: 'blob', // 非常重要
      headers: {
        Token: getToken(),
      },
    }
    axios(requestData)
      .then((response) => {
        closeLoading()
        console.log('response', response)
        const { data } = response
        const reader = new FileReader()
        reader.readAsText(data)
        resolve(response)
      })
      .catch((error) => {
        closeLoading()
        ElMessage({
          // message: i18n.t('messages.sys_$message_error_export'),
          message: '数据为空或其他错误，无法导出',
          type: 'error',
          duration: 5 * 1000,
        })
        reject(error)
      })
  })
}

// 创建对象url
function createObjectURL(blob) {
  if (window.URL) {
    return window.URL.createObjectURL(blob)
  } else if (window.webkitURL) {
    return window.webkitURL.createObjectURL(blob)
  } else {
    return null
  }
}

// 释放对象url资源
function revokeObjectURL(url) {
  if (window.URL) {
    window.URL.revokeObjectURL(url)
  } else if (window.webkitURL) {
    window.webkitURL.revokeObjectURL(url)
  }
}

/**
 * @author renwenji
 * @date 2020/1/9
 * @Description: 下载excel,动态添加a标签、下载后移除
 * @params1: response
 * @params2: fileName 下载的文件名
 */
export function downLoadExcel(response, fileName) {
  const url = createObjectURL(
    new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  )
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', fileName)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  revokeObjectURL(url)
}

// 确认导出
export function confirmExportExcel(url, data, fileName, type = 'post') {
  ElMessageBox.confirm(
    // i18n.t('messages.sys_$confirm_export_title'),
    // i18n.t('messages.sys_$confirm_tips'),
    '是否确定导出？',
    '提示',
    {
      distinguishCancelAndClose: true,
      // confirmButtonText: i18n.t('messages.sys_$confirm_confirm'),
      // cancelButtonText: i18n.t('messages.sys_$confirm_cancel'),
      confirmButtonText: '是',
      cancelButtonText: '否',
    },
  )
    .then(() => {
      exportExcel(url, data, type).then((res) => {
        downLoadExcel(res, fileName)
        ElMessage({
          // message: i18n.t('messages.sys_$message_success_export'),
          message: '导出成功！',
          type: 'success',
          duration: 5 * 1000,
        })
      })
    })
    .catch((action) => {
      ElMessage({
        // message: i18n.t('messages.sys_$message_cancle'),
        message: '已取消操作!',
        type: 'info',
        duration: 5 * 1000,
      })
    })
}
/**
 * formData的导出Excel
 * @param url
 * @param data
 * @returns {Promise<unknown>}
 */
export function formDataExportExcel(url, data) {
  return new Promise((resolve, reject) => {
    axios({
      url: url,
      method: 'POST', //请求方式
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      data,
      responseType: 'blob', // 非常重要
    })
      .then((response) => {
        const { data } = response

        // 解析错误返回的信息
        if (data.type.includes('application/json')) {
          const reader = new FileReader()
          reader.onload = function (event) {
            const content = reader.result
            const message = JSON.parse(content).message
            ElMessage({
              message,
              type: 'error',
              duration: 5 * 1000,
            })
          }
          reader.readAsText(data)
          return true
        }

        // excel格式
        // const types = ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
        // if (types.includes(data.type)) {
        resolve(response)
        // }
      })
      .catch((error) => {
        console.log('error ==', error)
        ElMessage({
          message: error.message,
          type: 'error',
          duration: 5 * 1000,
        })
        reject(error)
      })
  })
}

export const downloadByUrl = async (url, fileName) => {
  const x = new window.XMLHttpRequest();
  x.open('GET', url, true);
  x.responseType = 'blob';
  x.onload = () => {
      const url = window.URL.createObjectURL(x.response);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
  };
  x.send();
}