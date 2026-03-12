import request from '@/utils/request'

const RequestURL = '/warehouse/outputBill'
/*
* 查询 物料出库
* */
export function fetchData(params) {
  return request({
    url: RequestURL + '/listByPage',
    method: 'get',
    params
  })
}

/*
* 查询 出库明细
* */
export function fetchDetail(id) {
  return request({
    url: RequestURL + '/' + id,
    method: 'get',
  })
}

/*
* 分页查询 出库明细
* */
export function fetchDetailByPage(params) {
  return request({
    url: '/warehouse/outputBillDetail/listByPage',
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
 * 出库审核通过-确认出库
 */
export function deduction(data) {
  return request({
    url: RequestURL + '/deduction',
    method: 'post',
    data
  })
}
/**
 * 出库审核通过-取消出库
 */
export function cancel(data) {
  return request({
    url: RequestURL + '/cancel',
    method: 'post',
    data
  })
}
/**
 * 出库审核通过-拒绝出库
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
 * 根据扫描的结果查询物料库存数据
 */
export function scan(params) {
  return request({
    url: '/warehouse/inventory/scan',
    method: 'get',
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
