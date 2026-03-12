import request from '@/utils/request'
/**
 * 数据字典*/
const RequestURL = '/DictionaryThemeController/'
export function getDictionaryItem(params) {
  return request({
    url: RequestURL + 'getInfo',
    method: 'get',
    params
  })
}
/**
 * 批量数据字典*/
export function batchQueryTheme(data) {
  return request({
    url: RequestURL + 'batchQueryTheme',
    method: 'post',
    data
  })
}
