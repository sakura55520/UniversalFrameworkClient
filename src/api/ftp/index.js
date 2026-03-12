import requestJSON from '@/utils/requestJson'
import axios from 'axios'
import { getToken } from '@/utils/auth'

export const download = (data) => {
  return axios({
    url: import.meta.env.VITE_BASE_API + '/ftp/download',
    method: 'post',
    data,
    responseType: 'blob',
    config: {
      headers: {
        token: getToken(),
      },
    }
  })
}

export const fetchData = (data) => {
  return requestJSON({
    url: '/ftp/list',
    method: 'post',
    data
  })
}

export const deleteData = (data) => {
  return requestJSON({
    url: '/ftp/delete',
    method: 'post',
    data
  })
}

export const uploadUrl = import.meta.env.VITE_BASE_API + 'ftp/upload'