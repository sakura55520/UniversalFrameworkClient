import request from '@/utils/request'

export function getOnlineCount() {
  return request({
    url: '/AuthUserController/online',
    method: 'get',
    myHideLoading: true
  })
}

/*
* 分页查询分组
* */
export function groupList() {
  return request({
    url: '/SysQuickAccessController/selectPage',
    method: 'post',
    myHideLoading: true
  })
}

/*
* 查询所有分组
* */
export function groupListAll(data) {
  return request({
    url: '/SysQuickAccessController/selectList',
    method: 'post',
    data,
    myHideLoading: true
  })
}

/*
* 新增分组
* */
export function createData(data) {
  return request({
    url: '/SysQuickAccessController/save',
    method: 'post',
    data
  })
}

/*
* 修改分组
* */
export function editData(data) {
  return request({
    url: '/SysQuickAccessController/update',
    method: 'post',
    data
  })
}

/*
* 删除分组
* */
export function deleteData(id) {
  return request({
    url: '/SysQuickAccessController/' + id,
    method: 'delete'
  })
}

