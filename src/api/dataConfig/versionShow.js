import request from '@/utils/request'

const RequestURL = '/routerx/wip/log/'
/*
* 获取工艺路径所有版本
* */
export function getAllRouteVesion(routeCode,versionN) {
  return request({
    url: `routerx/route/${routeCode}/${versionN}`,
    method: 'get'
  })
}
/*
* 获取站点所有版本
* */
export function getAllStationVesion(params) {
  return request({
    url: 'routerx/process/getByCode',
    method: 'get',
    params
  })
}
/*
* 获取站点所有版本
* */
export function getStationDatils(params) {
  return request({
    url: 'routerx/process/get',
    method: 'get',
    params
  })
}
/*
* 获取页面所有版本
* */
export function getAllPageVesion(data) {
  return request({
    url: 'DynamicPageController/selectList',
    method: 'post',
    data
  })
}
/*
* 获取组件所有版本
* */
export function getAllComponentVesion(data) {
  return request({
    url: 'DynamicComponentController/selectList',
    method: 'post',
    data
  })
}
