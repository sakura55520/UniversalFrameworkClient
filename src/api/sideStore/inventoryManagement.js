import request from '@/utils/request'

/**
 * 查询
 */
export function listByPage(params) {
  return request({
    url: 'WarehouseInventoryController/material/grouped/selectPage',
    method: 'post',
    params
  })
}
export function getDetailList(params) {
    return request({
      url: 'WarehouseInventoryController/material/grouped/detail',
      method: 'post',
      params
    })
}
// 批次详情
export function getDetailInfoByWarehouseBatchDetailInfo(params,data) {
  return request({
    url: 'GeneralController/selectPage?rows=10&page=1&pageKey=warehouseBillDetails',
    method: 'post',
    params,
    data
  })
}

// 库存通用
export function fetchSlicingList(params) {
  return request({
    url: 'GeneralController/selectPage',
    method: 'post',
    params,
  })
}