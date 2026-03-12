import request from '@/utils/request'

const RequestURL = '/ModelForm'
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
* 启用表单
* */
export function enable(id) {
  return request({
    url: RequestURL + '/enable/' + id,
    method: 'get'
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

