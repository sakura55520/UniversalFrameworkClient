import request from '@/utils/request'

/**
 * 查询
 */
export function listByPage(params) {
  return request({
    url: 'GeneralController/selectPage?pageKey=warehouseBills',
    method: 'post',
    params
  })
}

export function inBound(data) {
    return request({
      url: 'WarehouseBillController/inBound',
      method: 'post',
      data
    })
}

export function outBound(data) {
    return request({
      url: 'WarehouseBillController/outBound',
      method: 'post',
      data
    })
}

export function getMaterialMap(params) {
    return request({
      url: 'GeneralController/selectPage?rows=10000&page=1&pageKey=ca38f081',
      method: 'post',
      params
    })
}
export function getLocationMap(params) {
    return request({
      url: 'GeneralController/selectPage?rows=10000&page=1&pageKey=deab2833',
      method: 'post',
      params
    })
}

// 审核提交
export function auditConfirm(data) {
  return request({
    url: 'WarehouseBillController/approve',
    method: 'post',
    data
  })
}
