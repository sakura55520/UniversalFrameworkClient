import request from "@/utils/requestStream";

/**
 * 页面配置*/
const RequestURL = '/DataTableController/'


export async function syncAll() {
  return request({
    url: RequestURL + 'syncAll',
    method: 'get',
    myHideLoading: true,
    responseType: 'stream',
    adapter: "fetch",
    Accept: 'text/event-stream',
    isJson: false,
    headers: {Accept: "text/event-stream"}
  })
}

export async function syncFromV1() {
  return request({
    url: RequestURL + 'syncFromV1',
    method: 'get',
    myHideLoading: true,
    responseType: 'stream',
    adapter: "fetch",
    Accept: 'text/event-stream',
    isJson: false,
    headers: {Accept: "text/event-stream"}
  })
}
