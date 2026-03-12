import request from '@/utils/request'

const RequestURL = '/warehouse/inputBill'
/*
* 查询 物料入库
* */
export function fetchData(params) {
  return request({
    url: RequestURL + '/listByPage',
    method: 'get',
    params
  })
}

/*
* 查询 入库明细
* */
export function fetchDetail(id) {
  return request({
    url: RequestURL + '/' + id,
    method: 'get',
  })
}

/*
* 分页查询 入库明细
* */
export function fetchDetailByPage(params) {
  return request({
    url: '/warehouse/inputBillDetail/listByPage',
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
 * 入库单审核-接收
 */
export function receive(data) {
  return request({
    url: RequestURL + '/receive',
    method: 'post',
    data
  })
}

/**
 * 入库单审核-拒收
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
 * 导入
 */
export const urlImport = import.meta.env.VITE_BASE_API + RequestURL + '/import'

/**
 * 模板下载地址
 */
export const urlTmp = import.meta.env.VITE_BASE_API + '/dictionaryItem/source/sysfile/warehouseInputTemplate'
