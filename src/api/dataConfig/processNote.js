import request from '@/utils/request'

// const RequestURL = '/IngotProductionOrderScheduleController/'
const RequestURL = '/SignalController/'
/*
* 查询
* */
export function handleSignalAsync(data) {
  return request({
    url: RequestURL + 'handleSignal',
    method: 'post',
    data
  })
}
