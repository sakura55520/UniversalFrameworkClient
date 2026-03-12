import request from '@/utils/request'

export function fetchData(params) {
  return request({
    url: '/printerLog/listByPage',
    method: 'get',
    params
  })
}
export function deleteLog(data) {
  return request({
    url: '/printerLog/delete',
    method: 'post',
    data
  })
}
/* 打印接口 */
export function docketPrint(data, myHideLoading = false) {
  return request({
    url: '/MesCommonPrintController/print',
    method: 'post',
    data,
    myHideLoading
  })
}
/* 打印预览接口 */
export function docketPrintPreview(data, myHideLoading) {
  return request({
    url: '/MesCommonPrintController/printShow',
    method: 'post',
    data,
    myHideLoading
  })
}


// 获取所有单据打印配置
export function getAllPrintType(params) {
  return request({
    url: '/documentPrint/getAllPrintType',
    method: 'get',
    params
  })
}

/* 获取打印模板 */
export function fetchDocumentMould(params) {
  return request({
    url: '/documentPrint/listByDocumentMoulde',
    method: 'get',
    params
  })
}

/* 获取全部打印模板 */
export function fetchAllDocumentMould(params, data) {
  return request({
    url: "GeneralController/selectList",
    method: "post",
    params,
    data,
  });
}



// 导入url
export const importUrl = import.meta.env.VITE_BASE_API + '/接口url'
//导出url
export const urlExport = import.meta.env.VITE_BASE_API + '/接口url'
// 模板下载
export const urlDownload = import.meta.env.VITE_BASE_API + '/接口url'
