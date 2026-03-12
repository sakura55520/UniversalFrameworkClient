import request from '@/utils/request'

const RequestURL = '/warehouse/material/'

export function create(data) {
  return request({
    isJson: true,
    url: RequestURL + 'create',
    method: 'post',
    data
  })
}

export function deleteByIds(id) {
  return request({
    url: RequestURL + 'delete?ids=' + id,
    method: 'post'
  })
}

export function listByPage(params) {
  return request({
    url: RequestURL + 'listByPage',
    method: 'get',
    params
  })
}

export function selectlistByPage(params,data) {
  return request({
    // url: '/factory/materialModel/listByPage',
    url: '/GeneralController/selectPage',
    method: 'post',
    params,
    data
  })
}

export function update(data) {
  return request({
    isJson: true,
    url: RequestURL + 'update',
    method: 'post',
    data
  })
}

// 根据物料ID集合查询物料配置
export function getByMaterialIds(params) {
  return request({
    url: RequestURL + 'getByMaterialIds',
    method: 'get',
    params
  })
}
