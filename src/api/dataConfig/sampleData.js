import request from '@/utils/request'

export function getDrawLineDetail(params) {
  return request({
    url: '/MesDrawLineDetailController/getDrawLineDetail?ingotCode',
    method: 'get',
    params
  })
}

export function getSampleInspection(params) {
  return request({
    url: 'MesSampleInspectionController/getSampleInspectionListByIngotCode',
    method: 'get',
    params
  })
}
