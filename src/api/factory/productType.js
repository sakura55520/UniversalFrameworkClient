import request from '@/utils/request'

export function createProduct(data) {
  return request({
    url: 'factory/product/create',
    method: 'post',
    data
  })
}

export function delProduct(params) {
  return request({
    url: 'factory/product/del',
    method: 'post',
    params
  })
}

export function deleteProduct(data) {
  return request({
    url: 'factory/product/delete',
    method: 'post',
    data
  })
}

export function getProductListByPage(params) {
  return request({
    url: 'factory/product/listByPage',
    method: 'get',
    params
  })
}

export function listAll(params) {
  return request({
    url: 'factory/product/listAll',
    method: 'get',
    params
  })
}
export function updateProduct(data) {
  return request({
    url: 'factory/product/update',
    method: 'post',
    data
  })
}
