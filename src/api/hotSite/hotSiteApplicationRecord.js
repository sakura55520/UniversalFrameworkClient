import request from '@/utils/request'

export function listByPage(params) {
  return request({
    url: '/applyRecord/listByPage',
    method: 'get',
    params
  })
}
export function cancleApply(id) {
  return request({
    url: `/equipmentAccessory/cancelApplyAccessory/${id}`,
    method: 'post'
  })
}

export function deleteById(params) {
  return request({
    url: '/applyRecord/delete',
    method: 'get',
    params
  })
}

export const urlExport = import.meta.env.VITE_BASE_API + 'applyRecord/export'