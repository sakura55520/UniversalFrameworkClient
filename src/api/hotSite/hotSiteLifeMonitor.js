import request from '@/utils/request'

export function listByPage(params) {
  return request({
    url: '/equipmentAccessory/listByPage',
    method: 'get',
    params
  })
}

export function create(data) {
  return request({
    url: '/equipmentAccessory/applyAccessory',
    method: 'post',
    data
  })
}

export function applyAccessory(data) {
  return request({
    url: '/equipmentAccessory/applyAccessory',
    method: 'post',
    data
  })
}

export function batchApplyAccessory(data) {
  return request({
    url: '/equipmentAccessory/applyAccessoryBatch',
    method: 'post',
    data
  })
}

export function detail(params,id) {
  return request({
    url: `/equipmentAccessory/getAccessoryDetailsById/${id}`,
    method: 'get',
    params
  })
}

export function detailByEquipmentCode(equipmentCode) {
  return request({
    url: `/equipmentAccessory/equipmentCode/${equipmentCode || ''}`,
    method: 'get'
  })
}

export function back(data) {
  return request({
    url: `/equipmentAccessory/stockReturn`,
    method: 'post',
    data
  })
}

export function batchBack(data) {
  return request({
    url: `/equipmentAccessory/stockReturnBatch`,
    method: 'post',
    data
  })
}

export function cancleBack(id) {
  return request({
    url: `/equipmentAccessory/cancelStockReturn/${id}`,
    method: 'post'
  })
}

// 上机, 传辅材Id
export function upper(id) {
  return request({
    url: `/equipmentAccessory/upper/${id}`,
    method: 'post'
  })
}

// 批量上机
export function batchUpperByEQP(data) {
  return request({
    url: `/equipmentAccessory/upper`,
    method: 'post',
    data
  })
}

// 上机, 传辅材Id 设备编号
export function upperByEQP(id, equipmentCode) {
  return request({
    url: `/equipmentAccessory/upper/${id}/${equipmentCode}`,
    method: 'post'
  })
}

export function down(id) {
  return request({
    url: `/equipmentAccessory/down/${id}`,
    method: 'post'
  })
}


export function cancleApply(id) {
  return request({
    url: `/equipmentAccessory/cancelApplyAccessory/${id}`,
    method: 'post'
  })
}




export function getMaterialType(params) {
  return request({
    url: '/accessoryMaterial/listByPage',
    method: 'get',
    params
  })
}

export function batchSwitch(data) {
  return request({
    url: '/accessory/batchSwitching',
    method: 'post',
    data
  })
}

export function batchAllot(data) {
  return request({
    url: '/accessory/batchChangeEquipment',
    method: 'post',
    data
  })
}
