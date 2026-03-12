import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

export function getUserListByPage(params) {
  return request({
    url: '/AuthUserController/selectPage',
    method: 'post',
    params
  })
}

export function createUser(data) {
  return requestJSON({
    url: '/AuthUserController/save',
    method: 'post',
    data
  })
}

export function getRolesByUserId(data) {
  return request({
    url: '/AuthUserRoleController/selectList',
    method: 'post',
    data
  })
}

export function getUserById(data) {
  return request({
    url: '/AuthUserController/selectList',
    method: 'post',
    data
  })
}

export function updateUser(data) {
  return requestJSON({
    url: '/AuthUserController/update',
    method: 'post',
    data
  })
}

export function deleteUser(ids) {
  return request({
    url: 'AuthUserController/'+ids,
    method: 'delete'
  })
}

export function userEditRole(data) {
  return request({
    url: 'AuthUserRoleController/batchSave',
    method: 'post',
    data
  })
}

export function getUserGroup(userId) {
  return request({
    url: 'UserGroupRelationController/groups/' + userId,
    method: 'post'
  })
}

export function batchSaveUserGroup(data) {
  return request({
    url: 'UserGroupRelationController/batchSave',
    method: 'post',
    data
  })
}

export function userAddRole(data) {
  return request({
    url: 'AuthUserRoleController/batchSaveWithoutDelete',
    method: 'post',
    data
  })
}

// *******************

export function getRoleListByPage(params) {
  return request({
    url: '/AuthRoleController/listByPage',
    method: 'post',
    params
  })
}
export function getRoleListAll() {
  return request({
    url: 'AuthRoleController/selectList',
    method: 'post'
  })
}
export function getRoleByName(params) {
  return request({
    url: 'AuthRoleController/getByName',
    method: 'post',
    params
  })
}

export function createRole(data) {
  return requestJSON({
    url: '/AuthRoleController/create',
    method: 'post',
    data
  })
}

export function getRoleById(data) {
  return request({
    url: '/AuthRoleController/' + data,
    method: 'get'
  })
}
export function updateRole(data) {
  return request({
    url: '/AuthRoleController/update',
    method: 'post',
    data
  })
}

export function deleteRole(params) {
  return request({
    url: 'AuthRoleController/delete',
    method: 'post',
    params
  })
}

export function roleEditPermission(data) {
  return request({
    url: 'AuthRoleController/editPermission',
    method: 'post',
    data
  })
}
export function editDataPermission(params) {
  return request({
    url: 'AuthRoleController/editDataPermission',
    method: 'post',
    params
  })
}
// ********************

export function getListAllPerm() {
  return request({
    // url: '/AuthPermissionController/listAll',
    // method: 'get'
    url: '/AuthPermissionController/selectList',
    method: 'post'
  })
}

export function getTreePerm() {
  return request({
    url: '/AuthPermissionController/tree',
    method: 'get'
  })
}

export function createPermission(data) {
  return requestJSON({
    url: '/AuthPermissionController/save',
    method: 'post',
    data
  })
}
export function getPerminssionById(data) {
  return request({
    url: '/AuthPermissionController/' + data,
    method: 'get'
  })
}
export function updatePermission(data) {
  return request({
    url: '/AuthPermissionController/update',
    method: 'post',
    data
  })
}

export function deletePerm(id) {
  return request({
    url: `/AuthPermissionController/${id}`,
    method: 'DELETE',
  })
}

export function updatePassword(params, options = {}) {
  return request({
    ...options,
    // url: 'auth/updatePassword',
    url: 'AuthLoginController/updatePassword',
    method: 'post',
    params
  })
}

// ********************

export function getLoginLogByPage(params) {
  return request({
    url: 'LoginLog/listByPage',
    method: 'get',
    params
  })
}

//下载导入模板
export const downloadExcelUrl = import.meta.env.VITE_BASE_API + 'AuthUserController/downloadUserTemplate'
// 导入url
export const importUrl = import.meta.env.VITE_BASE_API + 'AuthUserController/import'


