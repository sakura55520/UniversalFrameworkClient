import request from '@/utils/request'

const RequestURL = '/CodeController/'

// 执行Groovy脚本
export function executeCodeAsync(data) {
  return request({
    url: RequestURL + 'preview',
    method: 'post',
    data
  })
}

export function getTemplates() {
  return request({
    url: RequestURL + 'groovyTemplates',
    method: 'get'
  })
}

export const saveDraft = (data) => {
  return request({
    url: RequestURL + 'saveDraft',
    data: data,
    method: 'post'
  })
}
export const saveForVersion = (data) => {
  return request({
    url: 'CodeController/saveForVersion',
    data: data,
    method: 'post'
  })
}


export const getCode = (data) => {
  return request({
    url: RequestURL + 'getCode',
    data: data,
    method: 'post'
  })
}

export const deployCode = (data) => {
  return request({
    url: RequestURL + 'release',
    data: data,
    method: 'post'
  })
}

export const selectList = (data) => {
  return request({
    url: RequestURL + 'selectList',
    data: data,
    method: 'post'
  })
}

export const selectPage = (data) => {
  return request({
    url: RequestURL + 'selectPage',
    data,
    method: 'post'
  })
}

export function deleteByIds(data) {
  return request({
    url: RequestURL + "delete",
    data,
    method: 'delete'
  })
}
