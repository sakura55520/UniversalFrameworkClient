import request from '@/utils/request'

const RequestURL = '/ProductionSchedulingController/'
/*
 * 查询
 * */
export function createLotAsync(params) {
  return request({
    url: RequestURL + 'createLot',
    method: 'get',
    params,
  })
}
/*
 * 取消
 * */
export function cancelLot(params) {
  return request({
    url: RequestURL + 'cancelLot',
    method: 'get',
    params,
  })
}
/*
 * 叫料
 * */
export function callWmsMaterial(data) {
  return request({
    url: 'BizStationController/callWmsMaterial',
    method: 'post',
    data,
  })
}
