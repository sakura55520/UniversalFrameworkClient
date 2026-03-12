import request from '@/utils/request'

const RequestURL = '/warehouse/allotBillDetail'
/*
* 查询 调拨记录
* */
export function fetchData(params) {
  return request({
    url: RequestURL + '/listByPage',
    method: 'get',
    params
  })
}

/**
 * 导出
 */
export const urlExport = import.meta.env.VITE_BASE_API + 'warehouse/allotBillDetail/exportExcel'
