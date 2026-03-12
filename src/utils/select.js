import { getDictionaryItem, batchQueryTheme } from '../api/dictionaryItem/dictionaryItem.js'
import { getEnumDict } from '@/api/basic/dictionary'

// 获取数据字典配置
// 返回Promise对象
export function getSelecteDatas(key, options) {
  return getDictionaryItem({
    key,
    // search_EQ_enable: true
  }).then((data) => {
    options.length = 0
    for (var i = 0; i < (data.data.dictionaryItemVOS || []).length; i++) {
      const o = data.data.dictionaryItemVOS[i]
      if (o.enable) {
        if (o.itemType == 1 && !isNaN(o.value)) {
          o.value = parseFloat(o.value)
        }
        options.push({
          ...o,
          extendValue: o.valueName,
          extendValue1: o.entityField,
          extendValue2: o.valueType,
          name: o.key,
          label: o.key,
        })
      }
    }
    return options
    // options.sort((a, b) => a.priority - b.priority)
  })
}

// 获取枚举值
// 返回Promise对象
export function getEnumDatas(enumName, options) {
  return getEnumDict(enumName).then((data) => {
    options.length = 0
    for (var i = 0; i < (data?.data?.length || 0); i++) {
      const o = data.data[i]
      options.push(o)
    }
  })
}

export function getSelectList(keys, dictionary) {
  return batchQueryTheme(keys).then((res) => {
    if (!res.data || res.data.length === 0) return dictionary
    res.data.forEach((element) => {
      dictionary[element.key] = (element.dictionaryItemVOS || []).map((o) => {
        return {
          ...o,
          extendValue: o.valueName,
          extendValue1: o.entityField,
          extendValue2: o.valueType,
          isNumber: o.itemType,
          label: o.key,
          name: o.key,
        }
      })
    })
  })
}
// 批量获取数据字典配置并set进组件的selectOptions内
export function setComponentDictionary(keys, componentList) {
  batchQueryTheme(keys).then((res) => {
    if (!res.data || res.data.length === 0) return
    const itemObj = {}
    res.data.forEach((element) => {
      const list = (element.dictionaryItemVOS || []).map((o) => {
        return {
          ...o,
          extendValue: o.valueName,
          extendValue1: o.entityField,
          extendValue2: o.valueType,
          isNumber: o.itemType,
          label: o.key,
          name: o.key,
        }
      })
      itemObj[element.key] = list
    })
    setDictionary(itemObj, componentList)
  })
}
function setDictionary(dictionaryItemObj, componentList) {
  componentList.forEach((element) => {
    if (element.componentType === 'component') {
      if (element.dictionaryKey)
        element.selectOptions = dictionaryItemObj[element.dictionaryKey] || []
    } else if (element.componentType === 'container') {
      this.setDictionary(dictionaryItemObj, element.frameList)
    }
  })
}

export function getSeleteAgainNums(optionsName, options, filterArray = []) {
  if (Object.prototype.toString.call(filterArray).slice(8, -1) !== 'Array') {
    return []
  }
  return getDictionaryItem({ 'search_EQ_theme.value': optionsName }).then((data) => {
    options.length = 0
    for (var i = 0; i < data.data.length; i++) {
      const o = data.data[i]
      // if (o.enable && o.name!="初始装料") {
      console.log('test', o.name, filterArray.indexOf(o.name) === -1)
      if (o.enable && filterArray.indexOf(o.name) === -1) {
        options.push({
          ...o,
          label: o.name,
        })
      }
    }
  })
}
