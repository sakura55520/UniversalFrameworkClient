import req from '@/utils/request'

//列表(分页)
export function upload(obj, url='') {
  const requestUrl = url || '/MesStorageController/upload'
  return req.post(requestUrl,obj);
}

//minio下载
export function download(id) {
  return req.get('/MesStorageController/download?id=' + id);
}

//获取用户的拼音名，用于组装个人的workspace
export function usernameToPinyin() {
  return req.get('VesEmbeddingFileController/pinyin');
}

export function createWorkspace() {
  return req.post('VesEmbeddingFileController/personWorkspace')
}

export function getPompt(data) {
  return req.post('/agent/prompt',data)
}
//代替大模型获取数据
export function enhancedChat(data) {
  return req({
    myHideLoading:true,
    url: '/agent/enhancedChat',
    method: 'post',
    data
  })
}
//获取对应空间的历史数据
export function history(data) {
  return req({
    myHideLoading:true,
    url: '/agent/history',
    method: 'post',
    data
  })
}
//清空上下文
export function reset(data) {
  return req({
    myHideLoading:true,
    url: '/agent/reset',
    method: 'post',
    data
  })
}


function embedding(obj) {
  req.post('/VesEmbeddingFileController/embedding', obj)
}