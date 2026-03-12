import request from '@/utils/request'

const baseUrl = '/AccessoryEquipmentController/'
// 设备分页详情
export function listDevicePageAsync(params,data) {
  return request({
    // url:  baseUrl + 'material/pageQuery',
    url:  baseUrl + 'selectPage',
    method: 'post',
    params,
    data
  })
}
// 卡片列表
export function listByCardPageAsync(params,data) {
  return request({
    // url:  baseUrl + 'selectList',
    url:  '/AccessoryMaterialController/equipment/selectPage',
    method: 'post',
    params
  })
}
// 所有卡片数据
export function listAllByCard(params,data) {
  return request({
    // url:  baseUrl + 'selectList',
    url:  '/AccessoryMaterialController/selectKanban',
    method: 'post',
    params
  })
}
// 设备内物料列表
export function listMaterialAll(params) {
  return request({
    // url:  baseUrl + 'material/selectList',
    url:  '/AccessoryMaterialController/selectVOList',
    method: 'post',
    params
  })
}
export function listMaterialByPage(params) {
  return request({
    // url:  baseUrl + 'material/selectList',
    url:  '/AccessoryMaterialController/selectPage',
    method: 'post',
    params
  })
}
// 根据设备号查找所需辅料
export function setFirstMaterial(params,data) {
  return request({
    url:  `/AccessoryApplyController/apply/${params.deviceTypeName}/${params.equipmentCode}/materials`,
    method: 'get',
    params,
    data
  })
}
// 根据唯一码查找物料信息
export function setSecondMaterial(params) {
  return request({
    // url:  `/AccessoryApplyController/apply/${params.uniqueCode}/material`,
    url:  `/AccessoryMaterialController/apply/${params.uniqueCode}/material`,
    method: 'get',
    params
  })
}
// 索取所有设备
export function getDeviceAll(data) {
  return request({
    // url: '/AccessoryEquipmentController/selectList',
    url: baseUrl + 'selectList',
    method: 'post',
    data
  })
}
// 新增热场寿命监控
export function addLifeMonitor(data) {
  return request({
    // url: baseUrl + 'apply',
    url: '/AccessoryApplyController/apply',
    method: 'post',
    data
  })
}
// 移除
export function removeMaterial(data) {
  return request({
    // url: baseUrl + 'remove',
    url: '/AccessoryReturnController/remove',
    method: 'post',
    data
  })
}
// 替换
export function replaceMaterial(data) {
  return request({
    url: baseUrl + 'replace',
    method: 'post',
    data
  })
}
// 对调
export function switchDataAsync(data) {
  return request({
    url: '/AccessorySwitchRecordController/switch',
    method: 'post',
    data
  })
}
/* 导入 */
export const importUrl = import.meta.env.VITE_BASE_API + 'AccessoryApplyController' +'/import'
/* 导出模板 */
export const downloadTemplateUrl = import.meta.env.VITE_BASE_MINIO_URL + '/model/' + 'AuxiliaryMaterial.xlsx'
/* 导出 */
export const urlExport = import.meta.env.VITE_BASE_API + 'AccessorySwitchRecordController/switch' + '/export'
