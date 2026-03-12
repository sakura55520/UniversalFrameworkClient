import request from '@/utils/request'

export function getMaterialPath(params) {
  return request({
    url: '/materialPath/listByPage',
    method: 'get',
    params
  })
}

export function getProductsTree(params) {
  return request({
    url: '/ClassifyController/tree',
    method: 'get',
    params
  })
}
export function getOrderTypeMap(params) {
  return request({
    url: 'wipUtil/getProcessingOrderTypeNameAll',
    method: 'get',
    params
  })
}

export function getProductList(params, data) {
  return request({
    // url: '/factory/materialModel/listByPage',
    url: '/GeneralController/selectPage',
    method: 'post',
    params,
    data,
  })
}

export function getPathDetail(id) {
  return request({
    url: `/materialPath/${id}`,
    method: 'get'
  })
}

export function getProductById(id) {
  return request({
    url: `/factory/materialModel/${id}`,
    method: 'get'
  })
}
export function getPathList(params) {
  return request({
    url: `/pathv2/listByPage`,
    method: 'get',
    params
  })
}

export function deleteProductProcess(params) {
  return request({
    url: `/materialPath/delete`,
    method: 'post',
    params
  })
}

export function createMaterialPath(data) {
  return request({
    url: '/materialPath/create',
    method: 'post',
    data
  })
}

export function editMaterialPath(data) {
  return request({
    url: '/materialPath/update',
    method: 'post',
    data
  })
}
