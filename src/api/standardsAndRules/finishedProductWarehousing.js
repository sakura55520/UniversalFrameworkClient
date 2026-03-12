import request from '@/utils/request'

// 查询
export function listByPage(params) {
  return request({
    url: '/warehousingRecord/listByPage',
    method: 'get',
    params
  })
}

// 详情
export function detailById(id) {
  return request({
    url: `/warehousingDetail/${id}`,
    method: 'get'
  })
}
// 详情列表
export function detailListById(id) {
  return request({
    url: `/warehousingDetail/listAll?search_EQ_warehousingRecordId=`+id,
    method: 'get'
  })
}

// 创建
export function create(data) {
  return request({
    url: '/incomingInspection/create',
    method: 'post',
    data
  })
}
// 编辑
export function edit(data) {
  return request({
    url: '/incomingInspection/update',
    method: 'post',
    data
  })
}

// 删除
export function deleteById(id) {
  return request({
    url: '/incomingInspection/delete?ids='+id,
    method: 'post'
  })
}
// 导入url
export const importUrl = import.meta.env.VITE_BASE_API + '/接口url'
//导出url
export const urlExport = import.meta.env.VITE_BASE_API + '/接口url'
// 模板下载
export const urlDownload = import.meta.env.VITE_BASE_API + '/接口url'
