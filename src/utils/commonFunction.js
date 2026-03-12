// 格式化时间戳
function formateTimestamp(val) {
  if(val) {
    const dateSource = new Date(val)
    const year = dateSource.getFullYear()
    const month = (dateSource.getMonth() > 8 ? '' : '0') + (dateSource.getMonth() + 1)
    const day = (dateSource.getDate() > 9 ? '' : '0') + dateSource.getDate()
    const hour = (dateSource.getHours() > 9 ? '' : '0') + dateSource.getHours()
    const minute = (dateSource.getMinutes() > 9 ? '' : '0') + dateSource.getMinutes()
    const second = (dateSource.getSeconds() > 9 ? '' : '0') + dateSource.getSeconds()
    return `${year}-${month}-${day} ${hour}:${minute}:${second}`
  } else {
    throw new Error('请将时间戳作为参数传入')
  }
}
// 获取当前时间
function getNowDate() {
  const dateSource = new Date()
  const year = dateSource.getFullYear()
  const month = (dateSource.getMonth() > 8 ? '' : '0') + (dateSource.getMonth() + 1)
  const day = (dateSource.getDate() > 9 ? '' : '0') + dateSource.getDate()
  const hour = (dateSource.getHours() > 9 ? '' : '0') + dateSource.getHours()
  const minute = (dateSource.getMinutes() > 9 ? '' : '0') + dateSource.getMinutes()
  const second = (dateSource.getSeconds() > 9 ? '' : '0') + dateSource.getSeconds()
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`
}
//传一个月前的
function getNextYearDate() {
  const dateSource = new Date()
  const year = dateSource.getFullYear()
  const month = (dateSource.getMonth() > 8 ? '' : '0') + (dateSource.getMonth() + 1)
  const day = (dateSource.getDate() > 9 ? '' : '0') + dateSource.getDate()
  // const hour = (dateSource.getHours() > 9 ? '' : '0') + dateSource.getHours()
  // const minute = (dateSource.getMinutes() > 9 ? '' : '0') + dateSource.getMinutes()
  // const second = (dateSource.getSeconds() > 9 ? '' : '0') + dateSource.getSeconds()
  const nextHour = 8
  const nextminute = 30
  if (month == 1) {
    const nextmonth = 12

    return `${year - 1}-${nextmonth}-${day} ${nextHour}:${nextminute}:00`
  }
  const lastmonth =  (month > 8 ? '' : '0') + (month -1 )
  return `${year}-${lastmonth}-${day} ${nextHour}:${nextminute}:00`

}
//传当前时间但时间规定为8：30
function getChangeTimeDate() {
  const dateSource = new Date()
  const year = dateSource.getFullYear()
  const month = (dateSource.getMonth() > 8 ? '' : '0') + (dateSource.getMonth() + 1)
  const day = (dateSource.getDate() > 9 ? '' : '0') + dateSource.getDate()
  // const hour = (dateSource.getHours() > 9 ? '' : '0') + dateSource.getHours()
  // const minute = (dateSource.getMinutes() > 9 ? '' : '0') + dateSource.getMinutes()
  // const second = (dateSource.getSeconds() > 9 ? '' : '0') + dateSource.getSeconds()
  const nextHour = 8
  const nextminute = 30

  return `${year}-${month}-${day} ${nextHour}:${nextminute}:00`
}
//以八点为分界点
function getPointTimeDate() {
  const dateSource = new Date()
  const year = dateSource.getFullYear()
  const month = (dateSource.getMonth() > 8 ? '' : '0') + (dateSource.getMonth() + 1)
  const day = (dateSource.getDate() > 9 ? '' : '0') + dateSource.getDate()
  const hour = (dateSource.getHours() > 9 ? '' : '0') + dateSource.getHours()
  const minute = (dateSource.getMinutes() > 9 ? '' : '0') + dateSource.getMinutes()
  const second = (dateSource.getSeconds() > 9 ? '' : '0') + dateSource.getSeconds()
  if (0 <= hour && hour < 8) {
    return `${year}-${month}-${day-1} ${hour}:${minute}:${second}`
  }
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`
}
// 获取数据字典配置
import {getDictionaryItem} from '@/api/dictionaryItem/dictionaryItem'
/**
 * @auth 王北京
 * @param optionsName [string] 字典key值
 * @param options [Array] 存储返回数据的变量
 * @param optionsTrue [Boolean] 是否启用针对词条,可用否,的筛选
 * @param isSort [Boolean] 是否排序 默认为false
 * @param removeItem [Array] 需要删除的值(传入value组成的数组) 默认是空数组
 */
export function getDictData(optionsName, options, optionsTrue, isSort = false, removeItem=[]) {
  const params ={
    "search_EQ_theme.value": optionsName,
  }
  if(optionsTrue !== undefined){
    params.search_EQ_enable = optionsTrue
  }
  getDictionaryItem(params).then(data => {
    // options.length = 0;
    for (let i = 0; i < data.data.length; i++) {
      let o = data.data[i]
      if(removeItem.indexOf(data.data[i].value) !== -1) continue
      options.push({
        ...o,
        value: o.value,
        label: o.name
      })
      if(isSort) {
        options.sort((a, b) => {
          return a.priority - b.priority
        })
      }
    }
  })
}
// 遍历树状结构
/**
 * @auth 王北京
 * @param [Array] nodes 树状结构数据
 * @param [string] nodeId 需要置灰的单个树状结构
 * @param [string] locationType 置灰库位还是库别, 默认是库位
 */
  function readNodes (nodes = [], nodeId, locationType='库位') {
    for (let item of nodes) {
      if(item.classification===locationType) {
        // this.$set(item, 'disabled', true)
        item.disabled = true
      }
      // 未启用的置灰
      if(item.locationStatus === 0) {
        item.disabled = true
      }
      if(nodeId === item.id) {
        // this.$set(item, 'disabled', true)
        item.disabled = true
        return
      } else if(item.children && item.children.length) {
        readNodes(item.children, nodeId, locationType)
      }
    }
  }
/**
 *
 * @param [String] 需要转换成大写的字符串
 * @returns [String] 大写转换之后的字符串
 */
  // 小写转换成大写
function formateToUpper(val) {
  return val.toUpperCase()
}
// 对象拼接成params
function objectToParams(val) {
  const type = Object.prototype.toString.call(val).slice(8, -1)
  if(type !== 'Object') {
    throw new Error('转换成params的参数必须是对象')
  }
  const keys = Object.keys(val)
  let result = '?'
  keys.forEach(el => {
    if(val[el] || val[el] === 0) {
      result += `${el}=${val[el]}&`
    }
  })
  return result.slice(0, -1)
}

// 获取ip地址
/**
 *
 */
function getIP() {
  return new Promise((resolve, reject) => {
  if(typeof window != 'undefined'){
    var RTCPeerConnection = window.RTCPeerConnection || window.mozRTCPeerConnection || window.webkitRTCPeerConnection;
    if (RTCPeerConnection) (()=>{
        var rtc = new RTCPeerConnection()
        rtc.createDataChannel(''); //创建一个可以发送任意数据的数据通道
        rtc.createOffer( offerDesc => { //创建并存储一个sdp数据
        rtc.setLocalDescription(offerDesc)
      }, e => { reject(e)})

      rtc.onicecandidate =(evt) => { //监听candidate事件
          if (evt.candidate) {
              console.log('evt:',evt.candidate)
              let ip_rule = /([0-9]{1,3}(\.[0-9]{1,3}){3}|[a-f0-9]{1,4}(:[a-f0-9]{1,4}){7})/
              resolve(ip_rule.exec(evt.candidate.candidate)[1])
          }}
      })()
      else{console.log("没有找到")}
    }else{
      resolve('')
    }
  })
}

export { getNowDate, readNodes, getPointTimeDate, getNextYearDate, getChangeTimeDate, formateToUpper, objectToParams, formateTimestamp, getIP }
