import request from '@/utils/request'

export function getNowServicerDate() {
  return request.get('/TelnetController/getNowServiceDate')
}

