// import request from '@/utils/requestFdc'
import request from '@/utils/request'
export function getTreeData(params) {
  return request({
    url: '/core/base/factory/eqp',
    method: 'get',
    params,
  })
}
