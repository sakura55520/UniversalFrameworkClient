import request from '@/utils/request'
export function loginAsync(data) {
  return request({
    url: '/AuthLoginController/login',
    method: 'post',
    params: {
      loginName: data.username,
      password: data.password,
      teamGroup: data.teamGroup,
      classNo: data.classNo,
      clientType: 'web',
    },
  })
}
export function ssoLogin(params) {
  return request({
    url: 'AuthLoginController/ssoLogin',
    method: 'post',
    params:{
      clientType: 'web',
      ...params
    }
  })
}

export function loginCode(code) {
  return request({
    url: '/auth/sso/access_token/' + code,
    method: 'post',
  })
}

export function getCurrentUserInfoAsync() {
  return request({
    url: 'AuthUserController/getCurrentUserInfo',
    method: 'get',
  })
}
// 获取班次和班组
export function getbanciInfo(params) {
  return request({
    url: 'TelnetController/findClassInfoByLoginName?loginName=' + params,
    method: 'get',
  })
}

export function getPermission(params) {
  return request({
    url: 'AuthPermissionController/getByUserId?userId=' + params,
    method: 'get',
  })
}
//获取班组
export function className(params) {
  return request({
    url: 'TelnetController/getClassName?responseType=json',
    method: 'get',
  })
}
//获取班次
export function classNo(params) {
  return request({
    url: 'TelnetController/getClassNo?responseType=json',
    method: 'get',
  })
}
