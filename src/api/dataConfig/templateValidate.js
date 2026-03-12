import request from '@/utils/request'
import requestJson from "@/utils/requestJson";

/**
 * 模版校验*/
const RequestURL = '/routerxxx/station/'

// 模版校验
export function save(data) {
  return requestJson({
    url: RequestURL + 'templateTest',
    method: 'post',
    data
  })
}
