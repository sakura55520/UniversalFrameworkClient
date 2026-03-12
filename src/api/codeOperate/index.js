import request from '@/utils/request'

const RequestURL = '/DynamicPageController/'
//获取页面配置列表
export const selectPage = (data) => {
  return request({
    url: RequestURL + 'selectPage',
    data,
    method: 'post',
  })
}
//获取页面配置全量数据
export const selectAllListAsync = (data) => {
  return request({
    url: RequestURL + 'selectList',
    method: 'post',
    data,
  })
}
//获取详情
export const getDetail = (params) => {
  return request({
    url: RequestURL + 'getDetail',
    method: 'get',
    params,
  })
}
//批量获取详情
export const getBatchDetail = (data) => {
  return request({
    url: RequestURL + 'getBatch',
    method: 'post',
    data: data,
  })
}
//新增
export const save = (data) => {
  return request({
    url: RequestURL + 'saveDetail',
    data: data,
    method: 'post',
  })
}
//发布
export const deploy = (data) => {
  return request({
    url: RequestURL + 'release',
    data: data,
    method: 'post',
  })
}
export const execute = (data) => {
  return request({
    url: '/TestVelocityController/execute',
    data: data,
    method: 'post',
  })
}
//删除
export const deleteById = (data) => {
  return request({
    url: RequestURL + 'delete',
    method: 'delete',
    data,
  })
}
