import request from '@/utils/request'

const RequestURL = '/warehouse/outputRecordBillDetail/'

export function create(data) {
  return request({
    isJson: true,
    url: RequestURL + 'create',
    method: 'post',
    data
  })
}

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
export const urlExport = import.meta.env.VITE_BASE_API + 'warehouse/outputRecordBillDetail/exportExcel'
