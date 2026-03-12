import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

/**
 * 数据字典*/
const RequestURL = '/DictionaryItemController/'

export function listByPage(params) {
  return request({
    url: RequestURL + 'listByPage',
    method: 'post',
    params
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
  return requestJSON({
    url: RequestURL + 'save',
    method: 'post',
    data
  })
}
export function batchSave(data) {
  return requestJSON({
    url: RequestURL + 'batchSave',
    method: 'post',
    data
  })
}
export function getFields(entityTable) {
  return request({
    url: `DataFillingController/getFields?tableName=${entityTable}`,
    method: 'get'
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


