import request from '@/utils/request'


// 获取过站历史
export function getPassPointHistoryAsync(serialId, params) {
  return request({
    url: `/routerx/wip/lot/extend/id/${serialId}`,
    method: 'get',
    params
  })
}
// 获取表单数据
export function getFormDataAsync(processId, lotId, formType) {
  return request({
    url: `routerx/admin/queryFormData/${processId}/${lotId}/${formType}`,
    method: 'get'
  })
}
// 提交数据
export function submitFormDataAsync(processId, lotId, formType,data) {
  return request({
    url: `routerx/admin/updateFormData/${processId}/${lotId}/${formType}`,
    method: 'post',
    data
  })
}
// 删除数据
export function deleteFormDataAsync(processId, lotId, formType) {
  return request({
    url: `routerx/admin/deleteFormData/${processId}/${lotId}/${formType}`,
    method: 'post'
  })
}
