import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

//通用查询
export const usernameToPinyin = () => {
  return request({
    baseUrl:'VITE_BASE_VES_API',
    token:'mes_token_admin',
    url:'VesEmbeddingFileController/pinyin',
    method: 'get'
  })
}
//清空上下文
export function reset(data) {
  return request({
    baseUrl:'VITE_BASE_VES_API',
    token:'mes_token_admin',
    myHideLoading:true,
    url: '/agent/reset',
    method: 'post',
    data
  })
}
//获取历史记录
export function history(data) {
  return request({
    baseUrl:'VITE_BASE_VES_API',
    token:'mes_token_admin',
    myHideLoading:true,
    url: 'agent/history',
    method: 'post',
    data
  })
}