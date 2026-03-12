import request from '@/utils/request'

const RequestURL = '/documentPrint/'

// 新建
export function create(data) {
  return request({
    url: RequestURL + 'saveOrUpdateList',
    method: 'post',
    isJson:true,
    data
  })
}

// 删除
export function deleteById(params) {
  return request({
    url: RequestURL + 'delete',
    method: 'post',
    params
  })
}

export function getPrintParam(params) {
  return request({
    url: '/documentPrint/getPrintParam',
    method: 'get',
    params
  })
}

// 分页数据
export function listByPage(params) {
  return request({
    url: RequestURL + 'listByPage',
    method: 'get',
    params
  })
}

// 查看打印模板
// export function seeTemplate(params) {
  // return request({
  //   url: RequestURL + 'printCertificateShow',
  //   method: 'get',
  //   params
  // })
// }
export function seeTemplate(data) {
  return request({
    url: RequestURL + 'printShow',
    method: 'post',
    data
  })
}

// 获取样片数据
export function getData(params) {
  return request({
    url: RequestURL + 'xxx',
    method: 'get',
    params
  })
}
// 获取打印类型
export function getAllPrintType(params) {
  return request({
    url: '/documentPrint/getAllPrintType',
    method: 'get',
    params
  })
}

/* 获取所有打印模板 */
export function fetchDocumentAllMould(documentType) {
  return request({
    url: '/documentPrint/listAll?search_EQ_documentType='+documentType,
    method: 'get'
  })
}
// 导入url
export const importUrl = import.meta.env.VITE_BASE_API + '/接口url'
//导出url
export const urlExport = import.meta.env.VITE_BASE_API + '/接口url'
// 模板下载
export const urlDownload = import.meta.env.VITE_BASE_API + '/接口url'
