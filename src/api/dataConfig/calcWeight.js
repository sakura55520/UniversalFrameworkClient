/* 样片检验增加碳氧 */
import request from '@/utils/request'

const RequestURL = '/MesSlicingInspectionController/'
/*
* 查询
* */
export function computeTotalSideWeight(params) {
  return request({
    url: RequestURL + 'computeTotalSideWeight',
    method: 'get',
    params,
    myHideLoading: true
  })
}
