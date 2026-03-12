import request from "@/utils/request"
import requestJSON from "@/utils/requestJson"


/**
 * 页面配置*/
const RequestURL = '/DataModelController/'

export function listByPage(params) {
  return request({
    url: RequestURL + 'selectDetailPage',
    method: 'post',
    params
  })
}

export function testScript(params) {
  return request({
    url: RequestURL + 'scriptTest',
    method: 'post',
    data: params
  })
}

export function scriptValidation(params) {
  return request({
    url: RequestURL + 'scriptValidation',
    method: 'post',
    data: params
  })
}


export function listAll(params) {
  return request({
    url: RequestURL + 'selectList',
    method: 'post',
    params
  })
}


export function createOrUpdate(data) {
  return requestJSON({
    url: RequestURL + 'createOrUpdate',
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

export function getDetailByKey(modelkey) {
  return request({
    url: RequestURL +"detailByKey/" +modelkey,
    method: 'get'
  })
}

export function getDetailEnabledByKey(modelkey,data) {
  return request({
    url: RequestURL +`detailEnabledByKey/${modelkey}`,
    method: 'post',
    data
  })
}


export function findPageConfigByPageKey(params) {
  return request({
    url: RequestURL + 'findPageConfigByPageKey',
    method: 'get',
    params
  })
}

// 查询是否已创建模型
export function isModelUsedAsync(data) {
  return request({
    url: RequestURL + 'listModelsByTable',
    method: 'post',
    data
  })
}
// 快速创建模型
export function quickCreateAsync(data) {
  return request({
    url: RequestURL + 'quickCreate ',
    method: 'post',
    data
  })
}
