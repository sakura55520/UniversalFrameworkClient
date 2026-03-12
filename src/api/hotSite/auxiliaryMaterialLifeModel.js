import request from '@/utils/request'

export function listByPage(data) {
  return request({
    url: '/AccyLifeModelController/selectByPage',
    method: 'post',
    data
  })
}

export function create(data) {
  return request({
    url: '/AccyLifeModelController/createAccyLifeModel',
    method: 'post',
    data
  })
}

export function update(data) {
  return request({
    url: '/AccyLifeModelController/updateAccyLifeModel',
    method: 'post',
    data
  })
}

export function getDetail(id) {
  return request({
    url: `/AccyLifeModelController/info/${id}`,
    method: 'get',
  })
}

export function deleteById(id) {
  return request({
    url: `/AccyLifeModelController/deleted/${id}`,
    method: 'delete',
  })
}