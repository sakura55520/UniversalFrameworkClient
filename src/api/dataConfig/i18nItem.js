import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

/**
 * 数据字典*/
const RequestURL = '/I18nItemController/'

/*
 * 查询
 * */
export function fetchLanguages(params) {
  return request({
    url: RequestURL + 'fetchLanguages',
    method: 'post',
    params,
  })
}

export function listByPage(data) {
  return request({
    url: RequestURL + 'selectPage',
    method: 'post',
    data,
  })
}

export function listAll(data) {
  return request({
    url: RequestURL + 'selectList',
    method: 'post',
    data,
  })
}

export function create(data) {
  return request({
    url: RequestURL + 'save',
    method: 'post',
    data,
  })
}

export function update(data) {
  return requestJSON({
    url: RequestURL + 'update',
    method: 'post',
    data,
  })
}

export function deleteByIds(id) {
  return request({
    url: RequestURL + id,
    method: 'delete',
  })
}

export function getById(id) {
  return request({
    url: RequestURL + id,
    method: 'get',
  })
}
// 批量新增
export function saveBatchByKey(data) {
  return request({
    url: RequestURL + 'saveByKey',
    method: 'post',
    data,
  })
}

// 批量新增
export function fetchLatestUpdate(url) {
  return request({
    url: RequestURL + url,
    method: 'get',
  })
}

// 导入url
export const importUrl = import.meta.env.VITE_BASE_API.endsWith('/')
  ? import.meta.env.VITE_BASE_API + 'I18nItemController/import'
  : import.meta.env.VITE_BASE_API + '/I18nItemController/import'
