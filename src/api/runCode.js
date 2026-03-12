import axiosReq from '@/utils/request'
//获取vue字符串
export const getVueCode = (params) => {
  return axiosReq({
    url: '/CodeController/getCode',
    params,
    method: 'get',
  })
}

//通过
export const execute = (codeKey, version, data) => {
  if (String(version).includes('.')) {
    return axiosReq({
      url: `/CodeController/executeSemanticVersion/${codeKey}/${version}`,
      method: 'post',
      data: data || {},
    })
  } else {
    return axiosReq({
      url: `/CodeController/execute/${codeKey}/${version}`,
      method: 'post',
      data: data || {},
    })
  }
}
