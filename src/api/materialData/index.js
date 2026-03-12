import request from '@/utils/request'

export function fetchSlicingList(params,data) {
    return request({
      url: 'GeneralController/selectPage',
      method: 'post',
      params,
      data
    })
}