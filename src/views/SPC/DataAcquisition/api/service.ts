// import request from '@/utils/requestFdc'
import request from '@/utils/request'

// moduleIds=&pageNum&pageSize
export function fetchNoCollectedPlan(data: any) {
  return request({
    url: 'DCPlanParameterConfigController/page',
    method: 'POST',
    data,
  })
}

export function deleteCollectedPlanItems(data: any) {
  return request({
    // url: 'stgy/traceplan/delete',
    url: 'DCPlanTracePlanController/delete',
    method: 'POST',
    data,
  })
}

export function addDCPlan(data) {
  return request({
    // url: 'stgy/traceplan/saveMulti',
    url: 'DCPlanTracePlanController/saveMulti',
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

export async function getDataType() {
  return request({
    // url: 'sys/paraminfoparamtype/dataType',
    url: 'DCPlanParaminfoParamTypeController/dataType',
    method: 'POST',
  })
}

export async function getRealParamType(data?: any, paramType?: string) {
  return request({
    // url: `sys/paraminfoparamtype/findRealParam?paramType=${paramType || ''}`,
    url: `DCPlanParaminfoParamTypeController/findRealParam?paramType=${paramType || ''}`,
    method: 'POST',
    data,
  })
}

export function createParam(data) {
  return request({
    url: 'DCPlanParameterConfigController/add',
    method: 'POST',
    data,
  })
}

export function updateParam(data) {
  return request({
    url: 'DCPlanParameterConfigController/updateSpc',
    method: 'POST',
    data,
  })
}
// // 查询采集计划
// export function searchPlan(param) {
//   return request({
//     url: 'DCPlanTracePlanController/findTracePlanByModuleIds',
//     method: 'POST',
//     data: param,
//   })
// }
// export function deleteTracePlan(data) {
//   return request({
//     url: 'DCPlanTracePlanController/delete',
//     method: 'DELETE',
//     data,
//   })
// }

export function deleteParam(data) {
  return request({
    url: 'DCPlanParameterConfigController/delete',
    method: 'POST',
    data,
  })
}

export async function queryTrace(param?: any) {
  return request({
    url: 'DCPlanParamInfoTraceController/selectList',
    method: 'POST',
    param,
  })
}

export async function deleteTrace(data?: any) {
  return request({
    url: 'sys/paraminfotrace/delete',
    method: 'POST',
    data,
  })
}

export async function reviseTrace(data?: any) {
  return request({
    url: 'DCPlanParamInfoTraceController/save',
    method: 'POST',
    data,
  })
}
export async function updateTrace(data?: any) {
  return request({
    url: 'DCPlanParamInfoTraceController/update',
    method: 'POST',
    data,
  })
}

// -----------------------

export function fetchDetail(id) {
  return request({
    url: 'v2/traceModel/info/' + id,
    method: 'GET',
  })
}

export function createData(data) {
  return request({
    url: 'v2/traceModel/add',
    method: 'POST',
    data,
  })
}

export function updateData(data) {
  return request({
    url: 'v2/traceModel/update',
    method: 'POST',
    data,
  })
}

export function deleteData(data) {
  return request({
    url: 'v2/traceModel/delete',
    method: 'POST',
    data,
  })
}

export function enable(id) {
  return request({
    url: 'v2/traceModel/enable/' + id,
    method: 'POST',
  })
}

export function disable(id) {
  return request({
    url: 'v2/traceModel/disable/' + id,
    method: 'POST',
  })
}

// 获取tags
export function tagslist(data) {
  return request({
    url: 'v2/tag/list',
    method: 'POST',
    data,
  })
}

// 新增tags
export function addTags(data: any) {
  return request({
    url: 'v2/tag/add',
    method: 'POST',
    data,
  })
}

// 获取参数
export function implParamField(data) {
  return request({
    url: 'v2/traceModel/implParamField',
    method: 'POST',
    data,
  })
}

// 获取Interval type
export function implIntervalField(data) {
  return request({
    url: 'v2/traceModel/implIntervalField',
    method: 'POST',
    data,
  })
}

// 获取产品
export function findProducts(data) {
  return request({
    url: 'sys/contextproduct/findProducts',
    method: 'POST',
    data,
  })
}

// 获取配方
export function findRecipes(data) {
  return request({
    url: 'sys/contextrecipe/findRecipes',
    method: 'POST',
    data,
  })
}

// 获取工步
export function findSteps(data) {
  return request({
    url: 'sys/contextstep/findSteps',
    method: 'POST',
    data,
  })
}

// 获取Rule
export function ruleMethodList() {
  return request({
    url: 'v2/traceModel/ruleMethodList',
    method: 'GET',
  })
}

// 查询历史图
export function traceModelHistory(data) {
  return request({
    url: 'data/calculateChart/traceModelHistory',
    method: 'POST',
    data,
  })
}

// 离线文件上传-表头
export function getHeader(params) {
  return request({
    url: 'spc/api/v1/upload/getHeader',
    method: 'POST',
    params,
  })
}

// 离线文件上传-字段
export function getFields(params) {
  return request({
    url: 'spc/api/v1/upload/getFields',
    method: 'GET',
    params,
  })
}

// 离线文件上传-预览
export function getData(params) {
  return request({
    url: 'spc/api/v1/upload/preview',
    method: 'POST',
    params,
  })
}

// 离线文件上传-保存
export function saveConfig(data) {
  return request({
    url: 'spc/api/v1/upload/saveConfig',
    method: 'POST',
    data,
  })
}
