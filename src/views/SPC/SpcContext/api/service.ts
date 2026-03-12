import request from '@/utils/request'

// moduleIds=&pageNum&pageSize
export function fetchNoCollectedPlan(data: any) {
  return request({
    url: 'DCPlanContextConfigController/page',
    method: 'POST',
    data,
  })
}

export function deleteCollectedPlanItems(data: any) {
  return request({
    // url: 'stgy/traceplan/delete',
    url: 'DCPlanContextConfigController/delete',
    method: 'POST',
    data,
  })
}

export function addDCPlan(data) {
  return request({
    // url: 'stgy/traceplan/saveMulti',
    url: 'DCPlanContextConfigController/saveMulti',
    method: 'POST',
    data,
  })
}
export function getTreeData(params) {
  return request({
    url: '/core/base/factory/eqp',
    method: 'get',
    params,
  })
}

export function createParam(data) {
  return request({
    url: 'DCPlanContextConfigController/add',
    method: 'POST',
    data,
  })
}

export function updateParam(data) {
  return request({
    url: 'DCPlanContextConfigController/updateConfig',
    method: 'POST',
    data,
  })
}
