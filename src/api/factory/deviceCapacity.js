import request from '@/utils/request'

/*
* 获取设备数据
*/
export function getSeriesDevices(params) {
  return request({
    url: '/init/equipment/getSeriesDevices',
    method: 'get',
    params
  })
}

/*
* 获取设备系列
*/
export function findSeries(params) {
  return request({
    url: '/init/equipment/findSeries',
    method: 'get',
    params
  })
}

/*
* 获取所有设备台账
*/
export function getAllSeriesDevices(params) {
  return request({
    url: '/init/equipment/getSeriesDevices',
    method: 'get',
    params
  })
}

/*
* 获取排产设备
*/
export function getScheduleDevices(params) {
  return request({
    url: '/init/equipment/getScheduleDevices',
    method: 'get',
    params
  })
}
