/* 样片检验增加碳氧 */
import request from '@/utils/request'

const RequestURL = '/MesSampleInspectionController/'
/*
* 查询
* */
export function getInfo(params) {
  return request({
    url: RequestURL + 'getOxycarbon',
    method: 'get',
    params
  })
}
