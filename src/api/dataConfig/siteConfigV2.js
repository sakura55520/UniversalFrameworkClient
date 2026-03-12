import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

/**
 * 过站*/
const RequestURL = '/routerx/v2/process/'

// 站点分页列表
export function selectPage(params) {
  return request({
    url: RequestURL + 'list',
    method: 'get',
    params
  })
}
// 根据code获取所有历史版本
export function getByCode(params) {
  return request({
    url: RequestURL + 'getByCode',
    method: 'get',
    params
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
// 站点修改排序
export function updateProcessWithoutVersionUpgrade(data) {
  return request({
    url: 'routerx/admin/updateProcessWithoutVersionUpgrade',
    method: 'post',
    data
  })
}