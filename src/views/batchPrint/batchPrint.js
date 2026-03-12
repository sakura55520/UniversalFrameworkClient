import request from '@/utils/request'

const RequestURL = '/printerLog/'

export function fetchData(params, data) {
  return request({
    url: 'GeneralController/selectPage',
    method: 'post',
    params,
    data,
  })
}
export function deleteData(data) {
  return request({
    url: RequestURL + 'delete',
    method: 'post',
    data
  })
}
/* 打印接口 */
export function docketPrint(data) {
  return request({
    url: '/docketPrint/docketPrint',
    method: 'post',
    data
  })
}
/* 获取打印模板 */
export function fetchDocumentMould(params, data) {
  return request({
    url: 'GeneralController/selectList',
    method: 'post',
    params,
    data,
  })
}

