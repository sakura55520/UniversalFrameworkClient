import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'
/**
 * 通用接口*/
// this.url, id ,this.pageKey
/**
 * SingleGeneralController
 * getSingleGeneralById
 * getById
 */
export function listByPage(url, params, data, baseUrl) {
  return request({
    url: url + `/selectPage`,
    method: 'post',
    params,
    data,
    baseUrl,
  })
}

export function listAll(pageKey, url, params, data, baseUrl) {
  return request({
    url: url + `/selectList?pageKey=${pageKey}`,
    method: 'post',
    params,
    data,
    baseUrl,
  })
}

export function create(url, data, baseUrl, params) {
  return request({
    url: url + '/save',
    method: 'post',
    data,
    baseUrl,
    params,
  })
}
// 获取详细信息
export function getGeneralById(url, id, params, requestPrefix) {
  return request({
    url: url + `/${id}`,
    method: 'get',
    requestPrefix,
    params,
  })
}
export function createItemArray(url, data, baseUrl) {
  return request({
    url: url + '/batchSave',
    method: 'post',
    data,
    baseUrl,
  })
}

export function update(url, data, baseUrl, params) {
  return requestJSON({
    url: url + '/update',
    method: 'post',
    data,
    baseUrl,
    params,
  })
}

export function deleteByIds(url, data, params, baseUrl) {
  return request({
    // url: url + `/${id}?pageKey=${pageKey}`,
    url: url + `/delete`,
    method: 'delete',
    baseUrl,
    params,
    data,
  })
}
export function getSingleGeneralById(url, id, pageKey, baseUrl) {
  return request({
    url: url + `/selectById/${id}?pageKey=${pageKey}`,
    method: 'get',
  })
}
export function getById(url, id, baseUrl) {
  return request({
    url: url + `/${id}`,
    method: 'get',
  })
}
// export function selectById(url,id, pageKey) {
export function selectById(url, id, params) {
  return request({
    // url: url + `/selectById/${id}?pageKey=${pageKey}`,
    url: url + `/${id}`,
    method: 'get',
    params,
  })
}
export function currencyPost(url, data, baseUrl, token) {
  return request({
    token,
    url: url,
    method: 'post',
    data,
    baseUrl,
  })
}
export function currencyGet(url, params, baseUrl) {
  return request({
    url: url,
    method: 'get',
    params,
    baseUrl,
  })
}
//获取下拉框数据
export function selectPullDownList(params, data) {
  return request({
    url: '/PullDownGeneralController/selectPullDownList',
    method: 'post',
    params,
    data,
  })
}
// 获取路径
export function getRouteList(params) {
  return request({
    url: '/routerx/roadmap/get',
    method: 'get',
    params,
  })
}
// 根据pageKey获取当前页面国际化数据
export function getI18nDataByPageKey(data) {
  return request({
    url: '/I18nItemController/selectPageFields',
    method: 'post',
    data,
  })
}
// 导出
export const exportUrl = import.meta.env.VITE_BASE_API
