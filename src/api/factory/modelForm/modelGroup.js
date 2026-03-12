import request from '@/utils/request'

const RequestURL = '/ModelFormGroup'

/*
* 查询
* */
export function listGroup (params) {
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
