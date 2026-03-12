import request from '@/utils/request'

export function listByPage(params) {
  return request({
    url: `/productBom/listByPage`,
    method: 'get',
    params
  })
}

export function createBom(data) {
  return request({
    url: `/productBom/create`,
    method: 'post',
    data
  })
}

