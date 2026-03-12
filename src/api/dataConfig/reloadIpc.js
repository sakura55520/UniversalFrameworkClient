import request from '@/utils/request'

const RequestURL = '/IPCUpdateController/'


/**
 * 新增一条数据
 */
export function ipcRefresh(params) {
  return request({
    url: RequestURL + 'IPCUpdate',
    method: 'get',
    params
  })
}
