import { defineStore } from 'pinia'
import { store } from '../index'
import { ref } from 'vue'
// @ts-ignore
// import { DictDataVO } from '@/api/system/dict/types'
// import { DictDataVO } from '@/views/integrations/apiTemplate/dict/dictType'
import { CACHE_KEY, useCache } from '@/hooks/web/useCache'
const { wsCache } = useCache('sessionStorage')
// import { listSimpleDictData } from '@/api/system/dict/dict.data'
import { listSimpleDictData } from '@/views/integrations/apiTemplate/dict/dictData'

export interface DictValueType {
  value: any
  label: string
  clorType?: string
  cssClass?: string
}
export interface DictTypeType {
  dictType: string
  dictValue: DictValueType[]
}
export interface DictState {
  dictMap: Map<string, any>
  isSetDict: boolean
}

export const useDictStore = defineStore('dict', {
  state: (): DictState => ({
    dictMap: new Map<string, any>(),
    isSetDict: false,
  }),
  getters: {
    getDictMap(): Recordable {
      const dictMap = wsCache.get(CACHE_KEY.DICT_CACHE)
      if (dictMap) {
        this.dictMap = dictMap
      }
      return this.dictMap
    },
    getIsSetDict(): boolean {
      return this.isSetDict
    },
  },
  actions: {
    async setDictMap() {
      const dictMap = wsCache.get(CACHE_KEY.DICT_CACHE)
      console.log('dictMap', dictMap)
      if (dictMap) {
        this.dictMap = dictMap
        this.isSetDict = true
      } else {
        /**
         * 接下来的代码是同步操作
         * 如果不在首行设置wsCache.set(CACHE_KEY.DICT_CACHE, {}, { exp: 60 })
         * 等到接口请求再设置时，接口会阻塞设置
         * 由于getDictLabel会不间断的调用这个方法，就会造成该接口泛洪
         * 因此先设置CACHE_KEY.DICT_CACHE，证明这个接口已经在请求的路上了
         * 结果随后返回，在结果返回时，重新设置该存储值
         */
        wsCache.set(CACHE_KEY.DICT_CACHE, {}, { exp: 60 })
        const res = await listSimpleDictData()
        // 设置数据
        const dictDataMap = new Map<string, any>()
        // res.forEach((dictData: DictDataVO) => {
        res.data.forEach((dictData) => {
          // 获得 dictType 层级
          const enumValueObj = dictDataMap[dictData.dictType]
          if (!enumValueObj) {
            dictDataMap[dictData.dictType] = []
          }
          // 处理 dictValue 层级
          dictDataMap[dictData.dictType].push({
            value: dictData.value,
            label: dictData.label,
            colorType: dictData.colorType,
            cssClass: dictData.cssClass,
            id: dictData.id,
          })
        })
        this.dictMap = dictDataMap
        this.isSetDict = true
        wsCache.set(CACHE_KEY.DICT_CACHE, dictDataMap, { exp: 60 }) // 60 秒 过期
        console.log('cached....dictDataMap', dictDataMap)
      }
    },
    getDictByType(type: string) {
      if (!this.isSetDict) {
        this.setDictMap()
      }
      return this.dictMap[type]
    },
    async resetDict() {
      wsCache.delete(CACHE_KEY.DICT_CACHE)
      const res = await listSimpleDictData()
      // 设置数据
      console.log('res22', res)
      const dictDataMap = new Map<string, any>()
      // res.forEach((dictData: DictDataVO) => {
      res.data.forEach((dictData) => {
        // 获得 dictType 层级
        const enumValueObj = dictDataMap[dictData.dictType]
        if (!enumValueObj) {
          dictDataMap[dictData.dictType] = []
        }
        // 处理 dictValue 层级
        dictDataMap[dictData.dictType].push({
          value: dictData.value,
          label: dictData.label,
          colorType: dictData.colorType,
          cssClass: dictData.cssClass,
          id: dictData.id,
        })
      })
      this.dictMap = dictDataMap
      this.isSetDict = true
      wsCache.set(CACHE_KEY.DICT_CACHE, dictDataMap, { exp: 60 }) // 60 秒 过期
    },
  },
})

export const useDictStoreWithOut = () => {
  return useDictStore(store)
}
