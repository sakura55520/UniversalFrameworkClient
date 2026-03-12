import request from '@/utils/request'

const RequestURL = '/DynamicComponentController/'
//获取页面配置列表
export const selectPage = (data) => {
  return request({
    url: RequestURL + 'selectPage',
    data,
    method: 'post'
  })
}
//获取页面配置列表
export const selectList = (data) => {
  return request({
    url: RequestURL + 'selectList',
    data,
    method: 'post'
  })
}
//获取详情
export const getDatialById = (id) => {
  return request({
    url: RequestURL + id,
    method: 'post'
  })
}
//新增
export const save = (data) => {
  return request({
    url: RequestURL + 'saveDraft',
    data: data,
    method: 'post'
  })
}
//只修改数据,不升级版本
export const saveForVersion = (data) => {
  return request({
    url: 'DynamicComponentController/saveForVersion',
    data: data,
    method: 'post'
  })
}
//获取明细
export const getDetail = (params) => {
  return request({
    url: RequestURL + 'getDetail',
    params,
    method: 'get'
  })
}
//发布
export const deploy = (data) => {
  return request({
    url: RequestURL + 'release',
    data: data,
    method: 'post'
  })
}
//删除
export const deleteById = (data) => {
  return request({
    url: RequestURL + 'delete',
    method: 'delete',
    data
  })
}
