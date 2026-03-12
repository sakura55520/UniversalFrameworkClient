// import request from '@/utils/requestFdc'
import request from '@/utils/request'
// 查询采集计划
export function searchPlan(params, data) {
  return request({
    url: 'DCPlanTracePlanController/findTracePlanByModuleIds',
    method: 'POST',
    params,
    data,
  })
}
export function deleteTracePlan(data) {
  return request({
    url: 'DCPlanTracePlanController/delete',
    method: 'DELETE',
    data,
  })
}
