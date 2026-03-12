import request from '@/utils/request'

const RequestURL = '/FactoryPositionMaintenanceController/'
/*
* 查询
* */
export function createCheck(data) {
  return request({
    url: RequestURL + 'createCheck',
    method: 'post',
    data
  })
}

export function updateCheck(data) {
  return request({
    url: RequestURL + 'updateCheck',
    method: 'post',
    data
  })
}

// 获取设备类型
export function getDeviceTypeAsync(params) {
  return request({
    url: '/ClassifyController/getEquipmentClassifyList',
    method: 'get',
    params
  })
}
