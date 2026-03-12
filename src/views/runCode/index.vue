<template>
  <div id="display" ref="display" v-if="runElement.official != 1" />
  <component
    v-else
    :is="props.runElement.name"
    v-model="modelValue"
    ref="CCcomponent"
    :componentFunctionConfig="props.componentFunctionConfig"
    :currencyConfigForm="props.currencyConfigForm"
    :pageConfig="newPageConfig"
  ></component>
</template>

<script setup>
import { createApp, getCurrentInstance, onBeforeUnmount, ref, onMounted, defineEmits } from 'vue'
import { getToken } from '@/utils/auth'
import { getSelecteDatas } from '@/utils/select'
import { isMobile, tableHeight } from '@/utils'
import { randomStr } from '@/utils/random_str.js'
import { execute } from '@/api/runCode'
import * as currencyApi from '@/api/currencyApi'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { round } from 'lodash-es'
import ElementPlus from 'element-plus';
import dayjs from 'dayjs'

const store = useStore()
const props = defineProps({
  code: {
    type: String,
  },
  pageVue: {
    //共享操作节点
    type: Object, //传空对象
  },
  pageConfig: {
    //组件配置
    type: String, // 传config
  },
  currencyConfigForm: {
    //组件配置
    type: Object,
  },
  componentFunctionConfig: {
    //替代函数
    type: String, // componentFunctionConfig
  },
  runElement: {
    type: Object, // 可以不传
  },
  lotInfo:{
    type:Object,
    default:()=>{}
  },
  getList:{
    type: Function,
    default:()=>{}
  },
  preview: {
    //是否是预览
    type: Boolean,
    default: false,
  },
  errorMessage: {
    type: String,
  },
})

const modelValue = ref(undefined)
const display = ref(null)
const id = ref(randomStr())
const html = ref('')
const js = ref('')
const css = ref('')
const newPageConfig = ref({})
const component = ref(null)
const CCcomponent = ref(null)
import i18n from 'vue-i18n'
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import en from 'element-plus/es/locale/lang/en';
const emits = defineEmits(['update:errorMessage'])
// 获取当前应用实例
const { appContext } = getCurrentInstance()

const getSource = (source, type) => {
  const regex = new RegExp(`<${type}[^>]*>`)
  let openingTag = source.match(regex)

  if (!openingTag) return ''
  else openingTag = openingTag[0]

  return source.slice(
    source.indexOf(openingTag) + openingTag.length,
    source.lastIndexOf(`</${type}>`),
  )
}

const splitCode = () => {
  js.value = getSource(props.code, 'script').replace(/export default/, 'return ')
  css.value = getSource(props.code, 'style')
  html.value = getSource(props.code, 'template')
}

const destroyCode = () => {
  // 先卸载组件
  if (component.value) {
    // 只卸载特定容器内的组件
    const container = display.value
    if (container) {
      component.value.unmount()
      container.innerHTML = '' // 清空容器内容
    }
    component.value = null
  }
  // 移除样式
  // try{
  //   const $style = document.querySelector(`#${id.value}`);
  //   if ($style && $style.parentNode) {
  //     $style.remove();
  //   }
  // }catch(e){
  //   console.log(e);

  // }
}

const renderCode = async () => {
  try {
    newPageConfig.value = JSON.parse(props.pageConfig)
    if (props.runElement && props.runElement.official == 1 && props.currencyConfigForm && props.currencyConfigForm.componentKey) {
      props.pageVue[props.currencyConfigForm.componentKey] = {
        valueGet: () => {
          return modelValue.value
        },
        valueSet: (val) => {
          modelValue.value = val
        },
        valueRule: () => {
          if(CCcomponent.value.valueRule){
            return CCcomponent.value.valueRule()
          }else{
            return true
          }
        }
      }
    }
  } catch {}

  if (!props.code) return
  try {
    destroyCode() // 确保在创建新实例前清理旧实例
    splitCode()
    const parseStrToFunc = new Function(js.value)()
    if (props.runElement && props.runElement.official == 0 && props.componentFunctionConfig) {
      const fuData = new Function(props.componentFunctionConfig)()
      //判断为自定义组件,直接替换组件内函数
      parseStrToFunc.methods = {
        ...(parseStrToFunc.methods || {}),
        ...fuData,
      }
    }
    const componentConfig = {
      ...parseStrToFunc,
      template: html.value,
      props: {
        ...parseStrToFunc.props,
        execute: {
          type: Function,
          default: () => execute,
        },
        currencyApi: {
          type: Object,
          default: () => currencyApi,
        },
        pageConfig: {
          type: Object,
          default: () => newPageConfig.value,
        },
        currencyConfigForm: {
          type: Object,
          default: () => props.currencyConfigForm,
        },
        pageVue: {
          type: Object,
          default: () => props.pageVue,
        },
        lotInfo: {
          type: Object,
          default: () => props.lotInfo,
        },
        getList:{
          type: Function,
          default:()=>props.getList
        },
        getSelecteDatas:{
          type: Function,
          default:() => getSelecteDatas,
        },
        isMobile: {
          type: Boolean,
          default: () => isMobile,
        },
        tableHeight: {
          default: () => tableHeight,
        },
        round: {
          type: Function,
          default: () => round,
        },
        dayjs: {
          type: Function,
          default: () => dayjs,
        },
        VITE_BASE_API: {
          type: String,
          default: import.meta.env.VITE_BASE_API,
        },
        token: {
          type: String,
          default: getToken(),
        },
      },
    }
    const app = createApp(componentConfig, {
      execute,
      getSelecteDatas,
      getList:props.getList,
      round,
      dayjs,
      VITE_BASE_API:import.meta.env.VITE_BASE_API,
      token:getToken(),
    })
    app.use(i18n)
    // if(app.)pageVue
    // 从主应用复制全局组件和配置
    Object.assign(app._context.components, appContext.components)
    Object.assign(app._context.directives, appContext.directives)
    Object.assign(app._context.provides, appContext.provides)
    // 复制全局挂载的方法
    Object.assign(app._context.config.globalProperties, appContext.config.globalProperties)
    const lang = store.getters.currentLang
    app.use(ElementPlus, { locale: lang === 'en' ? en : zhCn }); // 初始语言设置

    component.value = app
    const currentRoute = useRoute()
    const componentAppMap = store.getters.componentAppMap
    const key = `${props.preview ? 'test' : 'page'}_${currentRoute ? currentRoute.meta.code : 'null'}`
    const componentAppMapList = componentAppMap[key] || []
    componentAppMapList.push(app)
    componentAppMap[key] = componentAppMapList
    store.dispatch('SetcomponentAppMap', componentAppMap)
    const vm = app.mount(display.value)
    if (css.value !== '') {
      const style = document.createElement('style')
      style.id = id.value
      style.innerHTML = css.value
      document.querySelectorAll('head')[0].appendChild(style)
    }
    //统一挂载自定义组件传值
    if (
      app._component.methods &&
      props.currencyConfigForm &&
      props.currencyConfigForm.componentKey
    ) {
      props.pageVue[props.currencyConfigForm.componentKey] = {
        valueGet: vm.valueGet,
        valueSet: vm.valueSet,
        valueRule: vm.valueRule
      }
    }
  } catch (error) {
    console.error('渲染组件时出错:', error)
    emits('update:errorMessage', error.message)
    props.runElement.errorMessage = error.message
    // 显示错误信息到显示区域
    if (display.value) {
      display.value.innerHTML = `
        <div style="color: red; padding: 10px; border: 1px solid red; border-radius: 4px; margin: 10px;">
          <h3>渲染错误</h3>
          <pre style="white-space: pre-wrap; word-break: break-all;">${error.message}</pre>
        </div>
      `
    }
  }
}

onMounted(() => {
  renderCode()
})
defineExpose({
  renderCode
})
</script>

<style scoped>
#display {
  position: relative;
  width: 100%;
}
</style>
