import request from '@/utils/request'

const RequestURL = '/init/equipment/'

export function listByPage(params) {
  return request({
    url: RequestURL + 'listByPage',
    method: 'get',
    params
  })
}

export function create(data) {
  return request({
    isJson: true,
    url: RequestURL + 'create',
    method: 'post',
    data
  })
}

export function convertBatch(data) {
  return request({
    isJson: true,
    url: RequestURL + 'convertBatch',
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
export function updateByEnableState(params) {
  return request({
    url: RequestURL + `updateByEnableState?enableState=${params.enableState}&ids=${params.ids}`,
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

export function update(data) {
  return request({
    isJson: true,
    url: RequestURL + 'update',
    method: 'post',
    data
  })
}