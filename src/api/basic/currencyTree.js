import request from '@/utils/request'

// const RequestURL = '/MesClassifyController/'
const RequestURL = '/ClassifyController/'
// 获取通用tree
export function getTree(params) {
  return request({
    url: RequestURL + 'tree',
    method: 'get',
    params
  })
}
// 通用tree保存
export function save(data) {
  return request({
    url: RequestURL + 'save',
    method: 'post',
    data
  })
}
// 通用tree修改
export function update(data) {
  return request({
    url: RequestURL + 'update',
    method: 'post',
    data
  })
}
// 通用tree删除
export function deleteById(id) {
  return request({
    url: RequestURL + id + '?pageKey=a0173a80-7512-46d0-80dd-cbab4dff9b61',
    method: 'delete'
  })
}
