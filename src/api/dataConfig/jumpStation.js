import request from '@/utils/request'

// 保存
export function lotSwitchProcess(params) {
  return request({
    url: '/routerx/admin/lotSwitchProcess',
    method: 'get',
    params
  })
}
