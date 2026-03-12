import request from '@/utils/request'
export function login(username, password, teamGroup, classNo) {
  return request({
    url: '/AuthLoginController/login',
    method: 'post',
    params: {
      loginName: username,
      password: password,
      teamGroup: teamGroup,
      classNo: classNo,
      clientType: 'web_mes',
    },
  })
}

export function ssoLogin(params) {
  return request({
    url: 'AuthLoginController/ssoLogin',
    method: 'post',
    params:{
      clientType: 'web_mes',
      ...params
    }
  })
}

export function getCurrentUserInfo() {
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
