import request from '@/utils/request'
const RequestURL = 'rawMaterialInformation/'
const RequestDetailUrl = 'rawMaterialInformationDetail/'
// 分页获取数据
export function listByPage(params) {
  return request({
    url: '/cutLog/listByPage',
    method: 'get',
    params
  })
}
// 导入url
export const importUrl = import.meta.env.VITE_BASE_API + '/' + RequestURL + '/excelImport'
