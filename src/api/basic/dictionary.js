import req from '@/utils/request'

const MODULE_URL = '/Dictionary/listAll'

// 根据类型查询所有枚举值
export function getList(obj) {
  return req.get(MODULE_URL, obj)
}

// 字典获取原因
export function dicListAll(type) {
  // return req.get('/dictionaryItem/listAll?search_EQ_theme.value=' + type)
  return req.get('/dictionaryItem/findByThemeValue?themeValue=' + type)
}

// 获取枚举值
export function getEnumDict(enumName) {
  return req.get('/coreTool/getEnumDict?enumName=' + enumName)
}
