<!--下拉选择器-->
<template>
  <span>
    <span class="labelTextStyle">{{ componentSetting.labelText }}</span>
    <el-select
      v-model="internalValue"
      :style="`width: ${componentSetting.width}px`"
      :disabled="componentSetting.disabled"
      :clearable="componentSetting.clearable"
      :placeholder="componentSetting.placeholder"
      :multiple="componentSetting.multiple"
      @change="inputChange"
      @focus="inputFocus"
    >
      <el-option
        v-for="(item, index) in componentSetting.selectOptions"
        :key="index"
        :label="item[componentSetting.defaultOptions.label]"
        :value="item[componentSetting.defaultOptions.value]"
      />
    </el-select>
  </span>
</template>

<script lang="ts" setup>
import { onMounted, defineProps, onUnmounted, computed, ref } from 'vue'
import { judgeAndFormateFunction } from '@/CoreComponent/utils/judge.js'
import { defaultProps } from '../defaultProps/CcSelect.js'
import { execute } from '@/api/runCode'
import {getSelecteDatas} from '@/utils/select'
function getValue() {
  return internalValue.value
}
function setValue(val) {
  internalValue.value = val
}
interface dragProvideFunction {
  mountedCallback: () => void
  unmountedCallback: () => void
  changeCallback: () => void
  focusCallback: () => void
}
interface property {
  disabled: boolean
  clearable: boolean
  placeholder: string
  componentFunctionConfig: string
  width: number
  labelText: string
  selectOptions: Array<any>
  pageConfig: property
}
interface Props extends dragProvideFunction, property {
  modelValue: string | number
}
const props = defineProps({
  pageConfig: {
    type: Object,
    default: () => {
      return {}
    },
  },
  modelValue: {
    type: [String, Number],
    default: '',
    required: true,
  },
  disabled: {
    type: Boolean,
    default: defaultProps.disabled,
  },
  clearable: {
    type: Boolean,
    default: defaultProps.clearable,
  },
  placeholder: {
    type: String,
    default: defaultProps.placeholder,
  },
  width: {
    type: Number,
    default: defaultProps.width,
  },
  labelText: {
    type: String,
    default: defaultProps.labelText,
  },
  mountedCallback: {
    type: Function,
    default: () => {
      return () => {}
    },
  },
  unmountedCallback: {
    type: Function,
    default: () => {
      return () => {}
    },
  },
  changeCallback: {
    type: Function,
    default: () => {
      return () => {}
    },
  },
  componentFunctionConfig: {
    type: String,
  },
  focusCallback: {
    type: Function,
    default: () => {
      return () => {}
    },
  },
  selectOptions: {
    type: Array,
  },
}) as Props
const dragProvideFunction = ref<dragProvideFunction>(null)
// props数据合并
// const componentSetting = ref({})
const emit = defineEmits(['update:modelValue'])
const internalValue = computed({
  get() {
    return props.modelValue
  },
  set(val) {
    emit('update:modelValue', val)
  },
})
const componentSetting = computed(() => {
  // 将数据拖拽组件配置的参数，放到组件配置中
  const temp = Object.assign({}, defaultProps, props, props.pageConfig)
  // 格式化下拉框候选项
  if (temp.selectOptions) {
    if (typeof temp.selectOptions == 'string') {
      try {
        temp.selectOptions = JSON.parse(temp.selectOptions)
      } catch (error) {
        throw new Error(`下拉选择器数据格式错误${error}`)
      }
    }
  }
  if(temp.dictionaryKey && (!temp.selectOptions || temp.selectOptions.length === 0)){
    getSelecteDatas(temp.dictionaryKey, temp.selectOptions)
  }
  return temp
})
onMounted(() => {
  // 格式化拖拽带来的逻辑
  dragProvideFunction.value = judgeAndFormateFunction(props.componentFunctionConfig)
  if (dragProvideFunction.value.mountedCallback) {
    dragProvideFunction.value.mountedCallback()
  }
  props.mountedCallback()
  // 框架代码
  // 获取数据源
  getOriginData()
})
async function inputFocus() {
  await props.focusCallback()
}
async function inputChange() {
  // 拖动的方法
  console.log('change', internalValue.value)
  if (dragProvideFunction.value.changeCallback) {
    dragProvideFunction.value.changeCallback()
  }
  // await dragProvideFunction.value?.changeCallback()
  // console.log('change', dragProvideFunction.value)
  // 代码写入的方法
  await props.changeCallback()

  // const temp = judgeAndFormateFunction("function test() {alert('123')}")
  // const temp = judgeAndFormateFunction("() => {alert('123')}")
  // const temp = judgeAndFormateFunction("() => alert('123')")
  // const temp = judgeAndFormateFunction(`return {
  //        addCount(){
  // 	        this.sendBroadcast("combination1", '测试发布消息');
  //               this.pageVue['combination1'].vlueSet('value',this.getValue()+1)
  //           },
  //           getValue(){
  //               return this.pageVue['combination1'].vlueGet('value')
  //           },
  //           test(){
  //               console.log('test123')
  //           }
  //     }`)
  // if (temp.test) {
  //   temp.test()
  // }
  // console.log('result', temp)
  // judgeAndFormateFunction(() => console.log('Hello, World!'))
}
onUnmounted(() => {
  props.unmountedCallback()
})
// 调用数据源
function getOriginData() {
  // 请求groovy接口，获取数据源
  // if (
  //   componentSetting.value.requestOriginData &&
  //   componentSetting.value.requestOriginData.codeKey
  // ) {
  //   const { codeKey, version, params } = componentSetting.value.requestOriginData
  //   execute(codeKey, version || '', params || {}).then((res) => {})
  // }
}
</script>

<style lang="less" scoped>
.labelTextStyle {
  color: rgb(96, 98, 102);
  padding: 10px;
  // font-weight: 600;
  font-size: 14px;
}
</style>
