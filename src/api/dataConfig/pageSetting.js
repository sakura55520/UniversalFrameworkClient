import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

/**
 * 页面配置*/
const RequestURL = '/DataPageSettingController/'

// 查询主表和子表的字段信息
export function getMainTableAndChildTableField(params) {
  return request({
    url: RequestURL + 'selectDetailPage',
    method: 'post',
    params
  })
 }
export function listByPage(params) {
  return request({
    // url: RequestURL + 'selectPage',
    url: RequestURL + 'selectDetailPage',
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

export function getDetailByKey(key) {
  return request({
    url: RequestURL +"detailByKey/" +key,
    method: 'get'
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
// 根据用户和页面key查询当前用户已经选择的字段
export function getFieldsByRoleidAndPageKeyAsync(params) {
  return request({
    url: RequestURL + 'getRoleFields',
    method: 'get',
    params
  })
}
// 根据页面key查询当前页面所有的字段
export function getFieldsByPageKeyAsync(params) {
  return request({
    url: RequestURL + 'getPageFields',
    method: 'get',
    params
  })
}
// 根据页面key查询当前页面所有的字段
export function getSearchConfigsByPageKeyAsync(params) {
  return request({
    url: RequestURL + 'getSearchConfigs',
    method: 'get',
    params
  })
}
// 通过页面维度，保存数据
export function saveParamsWithPageAsync(data) {
  return request({
    url: RequestURL + 'saveFields',
    method: 'post',
    data
  })
}
// 根据用户角色获取有权限的页面
export function getPagePermissionByRoleIdAsync(params) {
  return request({
    url: RequestURL + 'getRolePages',
    method: 'get',
    params
  })
}
// 删除角色绑定的页面
export function deletePagePermissionByRoleIdAsync(params) {
  return request({
    url: RequestURL + 'deleteRolePage',
    method: 'delete',
    params
  })
}
// 保存表间关联关系
export function addTabelRelation(data) {
  return request({
    url: RequestURL + 'addChildPage ',
    method: 'post',
    data
  })
}
// 获取页面配置
export function getPageConfigByPageKey(params) {
  return request({
    url: RequestURL + 'getRolePageDetail',
    method: 'get',
    params
  })
}
