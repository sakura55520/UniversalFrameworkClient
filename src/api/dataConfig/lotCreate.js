import request from '@/utils/request'

/**
 * 过站*/
const RequestURL = '/routerx/station/lot/'

export function create(data) {
  return request({
    url: RequestURL + 'create',
    method: 'post',
    data
  })
}
