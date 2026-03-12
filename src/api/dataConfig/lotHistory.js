import request from '@/utils/request'
import requestJSON from '@/utils/requestJson'

/**
 * 过站*/
const RequestURL = '/routerx/wip/'

//批次数据
export function selectPage(data, lotId) {
    // console.log(data);
    // if (data.lotId === '' || data.lotId == null) {
    //     return;
    // }
    // return request({
    //     url: RequestURL + 'lot/extend/id/' + data.lotId,
    //     method: 'get'
    // })
    return request({
      url: RequestURL + 'lot/extend/id/' + lotId,
      method: 'get'
    })
}
