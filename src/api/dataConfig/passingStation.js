import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

/**
 * 过站*/
const RequestURL = '/routerx/station/'

//批次数据
export function selectPage() {
  return request({
    url: RequestURL + 'lot/list',
    method: 'get'
  })
}
//保存
export function save(data) {
  return request({
    url: RequestURL + 'save',
    method: 'post',
    data
  })
}
//获取站点渲染数据
export function renderFrom(data) {
  return requestJSON({
    url: RequestURL + 'render',
    method: 'post',
    data
  })
}
//站点执行
export function execute(data) {
  return requestJSON({
    url: RequestURL + 'execute',
    method: 'post',
    data
  })
}
//站点执行完成
export function executeCallback(data) {
  return requestJSON({
    url: RequestURL + 'executeCallback',
    method: 'post',
    data
  })
}
//站点待进站
export function preInStation(data) {
  return requestJSON({
    url: RequestURL + 'preIn',
    method: 'post',
    data
  })
}

//进站
// export function inStation(data) {
//   return request({
//     url: RequestURL + 'in',
//     method: 'post',
//     data
//   })
// }
// //出站
// export function outStation(data) {
//   return request({
//     url: RequestURL + 'out',
//     method: 'post',
//     data
//   })
// }
export function inStation(data) {
  return request({
    url: 'routerx/station/in',
    method: 'post',
    data
  })
}
//出站
export function outStation(data) {
  return request({
    url: 'routerx/station/out',
    method: 'post',
    data
  })
}
//获取站点缓存信息
export function getCachedData(data) {
  return request({
    url: RequestURL + 'form/getCachedData',
    method: 'post',
    data
  })
}
//设置站点缓存信息
export function cache(data) {
  return request({
    url: RequestURL + 'form/cache',
    method: 'post',
    data
  })
}
//退回批次
export function cancelExecute(data) {
  return request({
    url: RequestURL + 'cancelExecute',
    method: 'post',
    data
  })
}
//取消返工
export function switchCancel(data) {
  return request({
    url: 'BizLotController/lot/route/switchCancel2',
    method: 'post',
    data
  })
}
