import request from '@/utils/request'

const RequestURL = '/ipc/paramSet/'

export function create(data) {
  return request({
    isJson: true,
    url: RequestURL + 'create',
    method: 'post',
    data
  })
}

export function deleteMany(params) {
  return request({
    isJson: true,
    url: RequestURL + 'delete',
    method: 'post',
    params
  })
}

export function getDevice() {
  return request({
    url: RequestURL + 'getDevice',
    method: 'get'
  })
}

export function getProcess() {
  return request({
    url: RequestURL + 'getProcess',
    method: 'get'
  })
}

export function getList(params) {
  return request({
    url: RequestURL + 'list',
    method: 'get',
    params
  })
}

export function getView(id) {
  return request({
    url: RequestURL + 'view/' + id,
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
