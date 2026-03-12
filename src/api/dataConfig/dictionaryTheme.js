import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

/**
 * 数据字典*/
const RequestURL = '/DictionaryThemeController/'

export function listByPage(data) {
  return request({
    url: RequestURL + 'selectPage',
    method: 'post',
    data
  })
}

export function listAll(data) {
  return request({
    url: RequestURL + 'selectList',
    method: 'post',
    data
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

