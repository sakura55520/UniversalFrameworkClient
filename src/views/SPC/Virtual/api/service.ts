// import request from '@/utils/requestFdc'
import request from '@/utils/request'

// moduleIds=&pageNum&pageSize
export function fetchNoCollectedPlan(data: any) {
  return request({
    url: 'DCPlanVirtualParamController/page',
    method: 'POST',
    data,
  })
}

export function createParam(data) {
  return request({
    url: 'DCPlanVirtualParamController/add',
    method: 'POST',
    data,
  })
}

export function updateParam(data) {
  return request({
    url: 'DCPlanVirtualParamController/updateSpc',
    method: 'POST',
    data,
  })
}
export function deleteParam(data) {
  return request({
    url: 'DCPlanVirtualParamController/delete',
    method: 'POST',
    data,
  })
}
