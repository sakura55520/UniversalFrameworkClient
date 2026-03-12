import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

/**
 * 页面配置*/
const RequestURL = '/PageConfigController/'

export function listByPage(params) {
  return request({
    url: RequestURL + 'selectPage',
    method: 'post',
    params
  })
}

export function listAll(params) {
  return request({
    url: RequestURL + 'selectList',
    method: 'post',
    params
  })
}

export function create(data) {
  return request({
    url: RequestURL + 'save',
    method: 'post',
    data
  })
}


export function update(data) {
  return requestJSON({
    url: RequestURL + 'update',
    method: 'post',
    data
  })
}


export function deleteByIds(id) {
  return request({
    url: RequestURL + id,
    method: 'delete'
  })
}

export function getById(id) {
  return request({
    url: RequestURL + id,
    method: 'get'
  })
}
export function findPageConfigByPageKey(params) {
  return request({
    url: RequestURL + 'findPageConfigByPageKey',
    method: 'get',
    params
  })
}

