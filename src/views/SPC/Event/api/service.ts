import request from '@/utils/request'

const baseUrl = 'DCPlanEventConfigController/'
export function fetchNoCollectedPlan(data: any) {
  return request({
    url: baseUrl + 'page',
    method: 'POST',
    data,
  })
}

export function deleteCollectedPlanItems(data: any) {
  return request({
    // url: 'DCPlanContextConfigController/delete',
    url: baseUrl + 'batchDelete',
    method: 'Delete',
    data,
  })
}

export function addDCPlan(data) {
  return request({
    // url: 'stgy/traceplan/saveMulti',
    url: baseUrl + 'saveMulti',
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
    url: baseUrl + 'add',
    method: 'POST',
    data,
  })
}

export function updateParam(data) {
  return request({
    url: baseUrl + 'update',
    method: 'POST',
    data,
  })
}
