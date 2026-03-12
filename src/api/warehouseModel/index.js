import request from '@/utils/request'

export function fetchData(data) {
  return request({
    url: 'WarehousePropertyController/selectList',
    method: 'post',
    data
  })
}
export function confirm(data) {
    return request({
      url: 'WarehouseLocationController/properties/save',
      method: 'post',
      data
    })
}
export function update(data) {
    return request({
      url: `WarehouseLocationController/properties/${data.id}`,
      method: 'put',
      data
    })
}
export function getBOsDetailInfo(params) {
    return request({
      url: `WarehouseLocationPropertyValueController/selectList`,
      method: 'post',
      params
    })
}
