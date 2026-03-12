import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

const RequestRoleURL = '/AuthRoleController/'

export function listByPage(data) {
  return request({
    url: RequestRoleURL + 'selectPage',
    method: 'post',
    data
  })
}

export function selectList(data) {
  return request({
    url: RequestRoleURL + 'selectList',
    method: 'post',
    data
  })
}

export function copy(data) {
  return request({
    url: RequestRoleURL + 'copy',
    method: 'post',
    data
  })
}

export function create(data) {
  return requestJSON({
    url: RequestRoleURL + 'save',
    method: 'post',
    data
  })
}

export function update(data) {
  return requestJSON({
    url: RequestRoleURL+'update',
    method: 'post',
    data
  })
}
export function deleteByIds(id) {
  return request({
    url: RequestRoleURL + id,
    method: 'delete'
  })
}

export function getById(id) {
  return request({
    url: RequestRoleURL + id,
    method: 'get'
  })
}

