import request from '@/utils/request'

const RequestURL = '/factory/productModel/'

export function create(data) {
  return request({
    isJson: true,
    url: RequestURL + 'create',
    method: 'post',
    data
  })
}

export function deleteByIds(params) {
  return request({
    url: RequestURL + 'delete',
    method: 'post',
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

export function listByPage(params) {
  return request({
    url: RequestURL + 'listByPage2',
    method: 'get',
    params
  })
}

export function listByPage2(params) {
  return request({
    url: '/factory/productModel/listByPage2',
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

export function getByName(params) {
  return request({
    url: RequestURL + 'getByName',
    method: 'get',
    params
  })
}
