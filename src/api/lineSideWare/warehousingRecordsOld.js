import request from '@/utils/request'

const RequestURL = '/warehouse/inputBillDetail/'

export function listByPage(params) {
  return request({
    url: RequestURL + 'listByPage',
    method: 'get',
    params
  })
}


/**
 * 导出
 */
export const urlExport = import.meta.env.VITE_BASE_API + RequestURL + 'export'
