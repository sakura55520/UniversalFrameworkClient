import axios from 'axios'

import {getToken} from '@/utils/auth'
import {showLoading, closeLoading} from '@/utils/showOrHideLoading'
import {requestUse} from "@/utils/request";

// 创建axios实例
const service = axios.create({
    baseURL: import.meta.env.VITE_BASE_API, // api 的 base_url
    timeout: 0 // 请求超时时间
})

// request拦截器
service.interceptors.request.use(
    config => {
        return requestUse(config)
    },
    error => {
        closeLoading()
        // Do something with request error
        console.log(error) // for debug
        Promise.reject(error)
    }
)

export default service
