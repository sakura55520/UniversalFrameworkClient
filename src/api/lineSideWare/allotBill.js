import request from '@/utils/request'

const RequestURL = '/warehouse/allotBill'
/*
* 查询 调拨单
* */
export function fetchData(params) {
  return request({
    url: RequestURL + '/listByPage',
    method: 'get',
    params
  })
}

/*
* 查询 调拨单明细
* */
export function fetchDetail(params) {
  return request({
    url: '/warehouse/allotBillDetail/listByPage',
    method: 'get',
    params
  })
}

/**
 * 新增一条数据
 */
export function createData(data) {
  return request({
    url: RequestURL + '/create',
    method: 'post',
    data
  })
}

/**
 * 调拨单审核-接收
 */
export function receive(data) {
  return request({
    url: RequestURL + '/receive',
    method: 'post',
    data
  })
}

/**
 * 调拨单审核-拒收
 */
export function rejection(data) {
  return request({
    url: RequestURL + '/rejection',
    method: 'post',
    data
  })
}

/**
 * 删除一条数据
 */
export function deleteData(params) {
  return request({
    url: RequestURL + '/delete',
    method: 'post',
    params
  })
}

/**
 * 刷新库存
 */
export function refreshWarehouse(data) {
  return request({
    url: '/warehouse/inventory/refresh',
    method: 'post',
    data
  })
}
