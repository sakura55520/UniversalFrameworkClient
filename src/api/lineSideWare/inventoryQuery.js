import request from '@/utils/request'

const RequestURL = '/warehouse/inventory/'

export function create(data) {
  return request({
    isJson: true,
    url: RequestURL + 'create',
    method: 'post',
    data
  })
}

export function deleteByIds(id) {
  return request({
    url: RequestURL + 'delete?ids=' + id,
    method: 'post'
  })
}

export function listByPage(params) {
  return request({
    url: RequestURL + 'listByPage',
    method: 'get',
    params
  })
}

export function groupByMaterial(params) {
  return request({
    url: RequestURL + 'groupByMaterial',
    method: 'get',
    params
  })
}

export function listByPagemain(params) {
  return request({
    url: RequestURL + 'listByPage',
    method: 'get',
    params
  })
}

/*
* 查询线边仓库存物料
* */
export function groupByMaterialBatchNo(params) {
  return request({
    url: RequestURL + 'groupByMaterialBatchNo',
    method: 'get',
    params
  })
}

/*
* 查询线边仓库存中批次集合
* */
export function getMaterialBatchNo(params) {
  return request({
    url: RequestURL + 'getMaterialBatchNo',
    method: 'get',
    params
  })
}

/**
 * 导出
 */
export const urlExport = import.meta.env.VITE_BASE_API + 'warehouse/inventory/export'
