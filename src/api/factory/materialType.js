import request from '@/utils/request'

const RequestURL = '/factory/materialType/'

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

//根据产品料号获得产品模型
export function getProductModelByCode(params) {
  return request({
    url: '/factory/materialModel/queryByCodeAndVersion',
    method: 'get',
    params
  })
}

export function getProductModelAll(params) {
  return request({
    url: '/factory/materialModel/listAll',
    method: 'get',
    params
  })
}

export function listAll(params) {
  return request({
    url: RequestURL + 'listAll',
    method: 'get',
    params
  })
}
export function getTree(params) {
  return request({
    // url: RequestURL + 'tree',
    url:'/ClassifyController/tree',
    method: 'get',
    params
  })
}

export function listByPage(params) {
  return request({
    url: RequestURL + 'listByPage',
    method: 'get',
    params
  })
}

export function getById(id) {
  return request({
    url: RequestURL + id,
    method: 'get'
  })
}

export function update(data) {
  return request({
    isJson: true,
    url: RequestURL + 'update',
    method: 'post',
    data
  })
}
export function findAllMaterialType(params) {
  return request({
    url: RequestURL + 'findAllMaterialType',
    method: 'get',
    params
  })
}
