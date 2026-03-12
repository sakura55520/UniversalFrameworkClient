import request from '@/utils/request'
// import store from "@/store"

const RequestURL = '/warehouse/model/'

export function create(data) {
  return request({
    isJson: true,
    url: RequestURL + 'create',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    isJson: true,
    url: RequestURL + 'update',
    method: 'post',
    data
  })
}

export function deleteByIds(id) {
  return request({
    url: RequestURL + 'delete?ids=' + id,
    method: 'post'
  })
}

export function getTree(params) {
  return request({
    url: RequestURL + 'partTree',
    method: 'get',
    params
  })
}

export function getWarehouseTree() {
  return request({
    url: RequestURL + 'tree',
    method: 'get',
  })
}

// 获取当前用户有权限的线边仓模型树状图
export function getPermissionWarehouseTree(params) {
  return request({
    url: RequestURL + 'permission/treeV2',
    method: 'get',
    params: {
      userId: sessionStorage.userId
    }
  })
}

export function nodeCheck(params) {
  return request({
    url: RequestURL + 'getChildren',
    method: 'get',
    params
  })
}

export function getupdataDate(params) {
  return request({
    url: RequestURL + 'getSuperior',
    method: 'get',
    params
  })
}

