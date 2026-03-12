import { createI18n } from 'vue-i18n'
import zh from './lan/cn'
import en from './lan/en'
import axios from 'axios'
import { fetchLatestUpdate } from '../api/dataConfig/i18nItem.js'
import { ElMessage } from 'element-plus'

const baseUrl = import.meta.env.VITE_BASE_API

export const i18n = createI18n({
  locale: localStorage.getItem('locale') || 'en',
  messages: { en, zh },
  legacy: false,// Vue 3 必须关闭旧模式[8](@ref)
  fallbackWarn: false,
  missingWarn: false,
  silentTranslationWarn: true,
  globalInjection: true,
  missing: (locale, key) => {
    return key;
  }
});

function isEmptyObject(obj) {
  //数据量过少也当成空
  return Object.keys(obj).length <= 10
}

function isInvalidCache(data) {
  try {
    var zh = JSON.parse(data)
    if (!zh || isEmptyObject(zh)) {
      return true
    }
    return false
  } catch (e) {
    console.log(e)
  }
  return true
}

function isLocalCacheEmpty(prefix) {
  //或者数据为空
  if (!localStorage.getItem(prefix + 'locale_zh')) return true
  //或者数据为空
  if (!localStorage.getItem(prefix + 'locale_en')) return true

  if (isInvalidCache(localStorage.getItem(prefix + 'locale_zh'))) {
    return true
  }

  if (isInvalidCache(localStorage.getItem(prefix + 'locale_en'))) {
    return true
  }
  return false
}

// 获取包含最新国际化数据的i18n实例
export async function prepareI18n(prefix, url, timeUrl) {
  //获取数据时间戳
  let remoteTs = undefined
  await fetchLatestUpdate(timeUrl)
    .then((res) => {
      remoteTs = res.data
    })
    .catch((err) => {
      ElMessage({
        message: 'Get i18n data failed, fallback to local cache / 国际化数据请求失败，使用本地缓存',
        type: 'error',
        duration: 5 * 1000,
      })
      console.log(err)
    })

  let localTs = parseInt(localStorage.getItem(prefix + 'i18n_update')) || undefined

  if (
    //如果本地没哟时间戳
    localTs === undefined ||
    //或者远程没有时间戳
    remoteTs === undefined ||
    //或者数据已经过期
    remoteTs > localTs ||
    isLocalCacheEmpty(prefix)
  ) {
    // 获取语言包
    await axios
      .post(`${baseUrl}I18nItemController/` + url, { use_way: 1 })
      .then((responses) => {
        const temp = responses.data.data || []
        let en = {}
        let zh = {}
        temp
          .filter((el) => el.language === 'zh')
          .forEach((el) => {
            zh[el.key] = el.value
          })
        temp
          .filter((el) => el.language === 'en')
          .forEach((el) => {
            en[el.key] = el.value
          })

        localStorage.setItem(prefix + 'locale_zh', JSON.stringify(zh))
        localStorage.setItem(prefix + 'locale_en', JSON.stringify(en))

        if (remoteTs !== undefined) {
          localStorage.setItem(prefix + 'i18n_update', remoteTs)
        }
      })
      .catch((err) => {
        console.log(err)
      })
  }

  return {
    zh: JSON.parse(localStorage.getItem(prefix + 'locale_zh')),
    en: JSON.parse(localStorage.getItem(prefix + 'locale_en')),
  }
}

export async function fetchI18n() {
  //获取数据时间戳

  await Promise.all([
    //基础接口（目前约300K）
    prepareI18n('', 'selectFrontAll', 'fetchLatestUpdate'),
    //模型接口（目前约600K-5M）
    prepareI18n('model_', 'selectModelAll', 'fetchModelLatestUpdate'),
  ])

  let zh = loadStorage('zh')
  let en = loadStorage('en')

  i18n.global.setLocaleMessage('zh', zh)
  i18n.global.setLocaleMessage('en', en)
  return i18n
  // return nextTick()
}

function loadStorage(lang) {
  let en = { messages: {} }
  try {
    en = {
      messages: {
        ...JSON.parse(localStorage.getItem('locale_' + lang)),
        ...JSON.parse(localStorage.getItem('model_locale_' + lang)),
      },
    }
  } catch (e) {}
  return en
}

// 将请求的数据, 塞到i18n实例中
export function formatterI18nData(sourceData = []) {
  const pageEN = {
    messages: {},
  }
  const pageZH = {
    messages: {},
  }
  sourceData
    .filter((el) => el.language === 'zh')
    .map((el) => {
      return {
        [el.key]: el.value,
      }
    })
    .forEach((el) => {
      pageZH.messages = { ...pageZH.messages, ...el }
    })
  // 筛选英文
  sourceData
    .filter((el) => el.language === 'en')
    .map((el) => {
      return {
        [el.key]: el.value,
      }
    })
    .forEach((el) => {
      pageEN.messages = { ...pageEN.messages, ...el }
    })

  let baseZH = loadStorage('zh')
  let baseEN = loadStorage('en')

  var zh1 = { messages: { ...baseZH.messages, ...pageZH.messages } }
  var en1 = { messages: { ...baseEN.messages, ...pageEN.messages } }

  i18n.global.setLocaleMessage('zh', zh1)
  i18n.global.setLocaleMessage('en', en1)
}

fetchI18n()

export default i18n
