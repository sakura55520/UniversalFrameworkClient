import request from '@/utils/request'

const deviceURL = '/init/device/'
const RequestURL = '/init/equipment/'

/*
* 查询设备列表
*/
export function getListByPage(params) {
  return request({
    url: RequestURL + 'list',
    method: 'get',
    params
  })
}
/*
* 查询产品配方设备列表
*/
export function getDeviceByClassifyId(params) {
  return request({
    url: 'EquipmentController/selectByClassifyId',
    method: 'get',
    params
  })
}
/*
* 查询所有设备-工厂模型
*/
export function findEquipmentByModelId(data) {
  return request({
    url: 'EquipmentController/selectList',
    method: 'post',
    data
  })
}
// 根据workCenter查询所有设备-工厂模型
export function findEquipmentByWorkCenter(params) {
  return request({
    url: 'EquipmentController/selectByWorkCenter',
    method: 'get',
    params
  })
}
// 查询单晶设备列表
export function findEquipmentByModelIdIngot(data) {
  return request({
    // url: 'IngotProductionOrderScheduleController/selectEquipmentListByProduct',
    url: 'IngotProductionOrderScheduleController/selectEquipmentListByParam',
    method: 'post',
    data
  })
}
export function getDeviceAll(data) {
  return request({
    // url: RequestURL + 'listAll',
    url: '/EquipmentController/selectList',
    method: 'post',
    data
  })
}
export function getDeviceAllWithDeviceType(data) {
  return request({
    // url: RequestURL + 'listAll',
    url: '/EquipmentController/selectByParam',
    method: 'post',
    data
  })
}
/*
* 新增
*/
export function createMain(data) {
  return request({
    url: RequestURL + 'create',
    method: 'post',
    data
  })
}
/*
* 编辑
*/
export function updateMain(data) {
  return request({
    url: RequestURL + 'update',
    method: 'post',
    data
  })
}
/*
* 删除数据
*/
export function deleteMainByIds(params) {
  return request({
    url: RequestURL + 'delete',
    method: 'post',
    params
  })
}
/*
* 根据id更改状态
*/
export function updateByEnableState(params) {
  return request({
    url: RequestURL + 'updateByEnableState',
    method: 'post',
    params
  })
}
/*
* 查询设备类别树
*/
export function getDeviceCategoryTree(params) {
  return request({
    url: deviceURL + 'tree',
    method: 'get',
    params
  })
}

/*
* 新增
*/
export function create(data) {
  return request({
    url: deviceURL + 'create',
    method: 'post',
    data
  })
}
/*
* 编辑
*/
export function update(data) {
  return request({
    url: deviceURL + 'update',
    method: 'post',
    data
  })
}
/*
* 删除数据
*/
export function deleteByIds(params) {
  return request({
    url: deviceURL + 'delete',
    method: 'post',
    params
  })
}
export const urlExport = import.meta.env.VITE_BASE_API + RequestURL + 'exportEquipment'
