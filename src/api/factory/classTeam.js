import request from '@/utils/request'

/**
 * 班次*/
const RequestURL = '/init/classname/'
export function getTableList(params) {
  return request({
    url: RequestURL + 'list',
    method: 'get',
    params
  })
}

export function createRow(params) {
  return request({
    url: RequestURL + 'create',
    method: 'post',
    params
  })
}

export function detailRow(id) {
  return request({
    url: RequestURL + 'get/' + id,
    method: 'get'
  })
}
export function editRow(params) {
  return request({
    url: RequestURL + 'update',
    method: 'post',
    params
  })
}
export function deleteRow(id) {
  return request({
    url: RequestURL + 'delete/' + id,
    method: 'post'
  })
}

