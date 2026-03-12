import request from '@/utils/request'

/*
* 分页查询
* */
export function fetchNotice(data) {
  return request({
    url: '/SysNoticeController/selectPage',
    method: 'post',
    data,
    myHideLoading: true
  })
}

/*
* 新增
* */
export function createNotice(data) {
  return request({
    url: '/SysNoticeController/save',
    method: 'post',
    data
  })
}

/*
* 修改
* */
export function editNotice(data) {
  return request({
    url: '/SysNoticeController/update',
    method: 'post',
    data
  })
}

/*
* 删除
* */
export function deleteNotice(id) {
  return request({
    url: '/SysNoticeController/' + id,
    method: 'delte'
  })
}

