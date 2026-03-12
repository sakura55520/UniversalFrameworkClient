import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

const RequestURL = '/factory/materialModel/'

export function create(data) {
  return requestJSON({
    url: RequestURL + 'create',
    method: 'post',
    data
  })
}

export function deleteByIds(params) {
  return request({
    url: RequestURL + 'delete',
    method: 'post',
    params
  })
}

export function listAll(params) {
  return request({
    url: RequestURL + 'listAll',
    method: 'get',
    params
  })
}

export function listByPage(params,data) {
  return request({
    url: '/MaterialController/selectPage',
    method: 'post',
    params,
    data
  })
}
export function findExtraDisplays() {
  return request({
    url: RequestURL + 'findExtraDisplays',
    method: 'post'
  })
}
export function synItemCode(itemCode) {
  return request({
    url: RequestURL + 'synItemCode/'+itemCode,
    method: 'get'
  })
}

export function getById(id) {
  return request({
    url: RequestURL + id,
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
export function findAllMaterialModelName(params) {
  return request({
    url: RequestURL + 'findAllMaterialModelName',
    method: 'get',
    params
  })
}

// 同步数据
export function syncData(params) {
  return requestJSON({
    url: '/sap/jinko/test/getMaterialDataFromSap',
    method: 'get',
    params
  })
}
