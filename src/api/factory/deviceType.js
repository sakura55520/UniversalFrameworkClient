import request from '@/utils/request'

const RequestURL = '/init/device/'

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
    url: RequestURL + 'delete/' + id,
    method: 'post'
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
    url: RequestURL + 'tree',
    method: 'get',
    params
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