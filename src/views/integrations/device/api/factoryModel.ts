import request from '@/utils/packageRequest.ts'

// 查询工厂模型节点
export const getFactory = () => {
  return request.get({ url: '/core/base/factory/tree' })
}

// 修改工厂模型节点
export const updateFactory = (data) => {
  return request.put({ url: '/system/factory/' + data.id, data })
}

// 创建工厂模型节点
export const createFactory = (data) => {
  return request.post({ url: '/system/factory', data })
}

// 删除工厂模型节点
export const deleteFactory = (id: number) => {
  return request.delete({ url: '/system/factory/' + id })
}

// 获取eqp/module节点
export const getEqpTree = (type: number) => {
  return request.get({ url: '/system/factory/eqp?type=' + type })
}
