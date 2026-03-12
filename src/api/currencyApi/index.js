import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

//通用查询
export const currencyPost = (url, data) => {
  return requestJSON({
    url,
    method: 'post',
    data
  })
}
export const currencyGet = (url, params) => {
  return request({
    url,
    method: 'get',
    params
  })
}
export const currencyDelete = (url, params) => {
  return request({
    url,
    method: 'delete',
    params
  })
}

export const ftpUploadUrl = import.meta.env.VITE_BASE_API + 'ftp/upload'