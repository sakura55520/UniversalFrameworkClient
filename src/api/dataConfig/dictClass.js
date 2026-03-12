import request from '@/utils/request'

const RequestURL = '/DictionaryThemeClassController/'
/*
* 查询
* */
export function fetchDictClass(params) {
  return request({
    url: RequestURL + 'selectList',
    method: 'post',
    params
  })
}

/**
 * 新增一条数据
 */
export function createClass(data) {
  return request({
    url: RequestURL + 'save',
    method: 'post',
    data
  })
}

/**
 * 修改一条数据
 */
export function editClass(data) {
  return request({
    url: RequestURL + 'update',
    method: 'post',
    data
  })
}

/**
 * 删除一条数据
 */
export function deleteClass(id) {
  return request({
    url: RequestURL + id,
    method: 'post'
  })
}
