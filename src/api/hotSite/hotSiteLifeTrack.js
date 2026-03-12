import request from '@/utils/request'

export function listByPage(params) {
  return request({
    url: '/accessory/listByPage',
    method: 'get',
    params
  })
}

export function deleteById(params) {
  return request({
    url: '/accessory/delete',
    method: 'post',
    params
  })
}

export function lifeFrom(id) {
  return request({
    url: `/accessory/life/${id}`,
    method: 'post'
  })
}

export function create(data) {
  return request({
    url: `/accessory/create`,
    method: 'post',
    data
  })
}

// 辅料调整已使用寿命
export function updateUseLife(params) {
  return request({
    url: `/accessory/updateUseLife`,
    method: 'post',
    params
  })
}

export function getMaterialType(params) {
  return request({
    url: '/accessoryMaterial/listByPage',
    method: 'get',
    params
  })
}

export const importUrl = import.meta.env.VITE_BASE_API + 'accessory/import'
export const urlExport = import.meta.env.VITE_BASE_API + 'accessory/export'