import axiosReq from '@/utils/request'
//获取vue字符串
export const selectList = (params) => {
  return axiosReq({
    url: 'CodeController/selectList',
    params,
    method: 'post'
  })
}