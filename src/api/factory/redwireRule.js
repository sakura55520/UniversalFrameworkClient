import request from '@/utils/request'

const RequestURL = '/redLineRuleConfiguration'
/*
* 查询
* */
export function fetchData(params) {
  return request({
    url: RequestURL + '/listByPage',
    method: 'get',
    params
  })
}

/*
* 查询
* */
export function listAll(params) {
  return request({
    url: RequestURL + '/listAll',
    method: 'get',
    params
  })
}

/**
 * 新增一条数据
 */
export function createData(data) {
  return request({
    url: RequestURL + '/create',
    method: 'post',
    data
  })
}

/**
 * 修改一条数据
 */
export function editData(data) {
  return request({
    url: RequestURL + '/update',
    method: 'post',
    data
  })
}

/**
 * 删除一条数据
 */
export function deleteData(params) {
  return request({
    url: RequestURL + '/delete',
    method: 'post',
    params
  })
}

/**
 * 导入
 */
export const urlImport = import.meta.env.VITE_BASE_API + RequestURL + '/importExcel'

/**
 * 导出
 */
export const urlExport = import.meta.env.VITE_BASE_API + RequestURL + '/exportExcel'
