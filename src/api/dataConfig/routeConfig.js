import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

/**
 * 过站*/
const RequestURL = '/routerx/route/'

// 站点分页列表
export function selectPage() {
  return request({
    url: RequestURL + 'list',
    method: 'get'
  })
}
// 站点详情
export function getDetailById(id) {
  return request({
    url: RequestURL + 'get?id=' + id,
    method: 'get'
  })
}
// 站点新增
export function save(data) {
  return request({
    url: RequestURL + 'save',
    method: 'post',
    data
  })
}
// 站点修改
export function update(data) {
  return request({
    url: RequestURL + 'update',
    method: 'post',
    data
  })
}
