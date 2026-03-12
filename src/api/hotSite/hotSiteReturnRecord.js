import request from '@/utils/request'

export function listByPage(params) {
  return request({
    url: '/returnRecord/listByPage',
    method: 'get',
    params
  })
}

export function cancleBack(id) {
  return request({
    url: `/equipmentAccessory/cancelStockReturn/${id}`,
    method: 'post'
  })
}


export function deleteById(params) {
  return request({
    url: '/returnRecord/delete',
    method: 'get',
    params
  })
}

export const urlExport = import.meta.env.VITE_BASE_API + 'returnRecord/export'