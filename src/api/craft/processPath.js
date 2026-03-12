import request from '@/utils/request'

const RequestURL = '/routerx/route/'

export function update(data) {
  return request({
    isJson: true,
    url: RequestURL + 'update',
    method: 'post',
    data
  })
}
export function save(data) {
  return request({
    isJson: true,
    url: RequestURL + 'save',
    method: 'post',
    data
  })
}

export function getPathListByPage(params) {
  return request({
    url: RequestURL + 'list',
    method: 'get',
    params
  })
}
export function getByCode(params) {
  return request({
    url: RequestURL + 'getByCode',
    method: 'get',
    params
  })
}
