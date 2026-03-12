import request from '@/utils/request'

const RequestURL = '/factoryModel/'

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

export function getTree() {
  return request({
    url: RequestURL + 'tree',
    method: 'get'
  })
}

export function enable(id) {
  return request({
    url: RequestURL + 'switchState?id=' + id + '&enable=true',
    method: 'post'
  })
}

export function disable(id) {
  return request({
    url: RequestURL + 'switchState?id=' + id + '&enable=false',
    method: 'post'
  })
}

