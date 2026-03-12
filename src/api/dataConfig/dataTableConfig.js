import request from "@/utils/request";
import requestJSON from "@/utils/requestJson";

/**
 * 页面配置*/
const RequestURL = '/DataTableController/'


export function listByPage(params) {
  return request({
    url: RequestURL + 'selectPage',
    method: 'post',
    params
  })
}

export function selectList(params) {
  return request({
    url: RequestURL + 'selectList',
    method: 'post',
    params
  })
}

export function listAllWithFields() {
  return request({
    url: RequestURL + 'listAllWithFields',
    method: 'get'
  })
}

export function listAll() {
  return request({
    url: RequestURL + 'listAll',
    method: 'get'
  })
}

export function syncTableFields(tableName) {
  return request({
    url: RequestURL + `syncTableFields?tableName=${tableName}`,
    method: 'get'
  })
}

export function create(data) {
  return request({
    url: RequestURL + 'save',
    method: 'post',
    data
  })
}

export function getFields(schemaName, tableName) {
  return request({
    url: RequestURL + 'getFields',
    method: 'get',
    params: {schemaName, tableName},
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

export function getDetailByTableName(params) {
  return request({
    url: RequestURL +"/detailByTable/" +key,
    method: 'get'
  })
}


export function getTables() {
  return request({
    url: RequestURL +"getTables",
    method: 'get'
  })
}


