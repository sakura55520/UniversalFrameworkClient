import request from '@/utils/request'

const RequestURL = '/routerx/wip/log/'
/*
* 查询
* */
export function queryByProcess(routeId, processIds) {
  return request({
    url: '/routerx/wip/log/queryByProcess/'+routeId + `?processIds=${processIds}`,
    method: 'get'
  })
}

// 保存
export function updateProcessInRoute(routeId,oldProcessIds,newProcessIds) {
  return request({
    url: '/routerx/admin/updateProcessInRoute/' + routeId + `?oldProcessIds=${oldProcessIds}&newProcessIds=${newProcessIds}`,
    method: 'post'
  })
}
