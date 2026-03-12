import request from '@/utils/request'

const baseUrl = '/AccessorySwitchRecordController/'
// export function listByPage(params) {
//   return request({
//     url: '/replacementRecord/listByPage',
//     method: 'get',
//     params
//   })
// }
export function listByPage(data) {
  return request({
    url: baseUrl + 'switch/selectPage',
    method: 'post',
    data
  })
}

export function deleteById(params) {
  return request({
    url: '/replacementRecord/delete',
    method: 'get',
    params
  })
}
/* 导出 */
export const urlExport = import.meta.env.VITE_BASE_API + 'AccessorySwitchRecordController/switch' + '/export'
