import request from '@/utils/request'

const baseUrl = '/AccessoryOperateController/'
export function getDetail(data) {
  return request({
    url: baseUrl + 'selectPage',
    method: 'post',
    data
  })
}