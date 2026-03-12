import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

const RequestRoleURL = '/AuthUserRoleController/'

export function listByPage(data) {
  return request({
    url: RequestRoleURL + 'selectPage',
    method: 'post',
    data,
  })
}

export function create(data) {
  return requestJSON({
    url: RequestRoleURL + 'save',
    method: 'post',
    data,
  })
}

export function update(data) {
  return requestJSON({
    url: RequestRoleURL + 'update',
    method: 'post',
    data,
  })
}
export function deleteByIds(id) {
  return request({
    url: RequestRoleURL + id,
    method: 'delete',
  })
}

export function getById(id) {
  return request({
    url: RequestRoleURL + id,
    method: 'get',
  })
}

export function getUsersByRoleId(id, data) {
  return request({
    url: RequestRoleURL + 'roleUsers/' + id,
    method: 'post',
    data,
  })
}

export function deleteByRoleIdAndUserId(roleId, userId) {
  return request({
    url: RequestRoleURL + 'deleteRoleUser/' + roleId + '/' + userId,
    method: 'post'
  })
}
