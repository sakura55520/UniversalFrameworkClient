import request from '@/utils/request'
const RequestURL = 'rawMaterialInformation/'
const RequestDetailUrl = 'rawMaterialInformationDetail/'
// 分页获取数据
export function listByPage(params) {
  return request({
    url: '/rawMaterialInformation/listByPage',
    method: 'get',
    params
  })
}
// 获取详细数据
export function detailItem(params) {
  return request({
    url: RequestDetailUrl + 'listByPage',
    method: 'get',
    params
  })
}

// 获取订单
export function getOrderList(data) {
  return request({
    url: '/productionOrder/getMatchOrder',
    method: 'post',
    data
  })
}
// 手动匹配任务
export function batchOrder(data) {
  return request({
    url: '/rawMaterialInformationDetail/matchOrder',
    method: 'post',
    data
  })
}
// 导入url /accessory/import
export const importUrl = import.meta.env.VITE_BASE_API + '/accessory/import'
export const urlExport = import.meta.env.VITE_BASE_API + '/accessory/export'
// 模板下载
export const urlDownload = import.meta.env.VITE_BASE_API + '/dictionaryItem/source/sysfile/auxiliary_material_import_template'
