<!--级联选择器-->
<template>
  <span>
    <span class="labelTextStyle">{{ componentSetting.labelText }}</span>
    <el-cascader
      v-model="internalValue"
      :style="`width: ${componentSetting.width}px`"
      :disabled="componentSetting.disabled"
      :clearable="componentSetting.clearable"
      :options="componentSetting.selectOptions"
      :placeholder="componentSetting.placeholder"
      :filterable="componentSetting.filterable"
      :props="componentSetting.cascaderProps"
      @change="inputChange"
      @focus="inputFocus"
    />
  </span>
</template>

<script lang="ts" setup>
import { onMounted, defineProps, onUnmounted, computed, ref } from 'vue'
import { judgeAndFormateFunction } from '@/CoreComponent/utils/judge.js'
import { defaultProps } from '../defaultProps/CcCascader.js'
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
  filterable: boolean
  componentFunctionConfig: string
  width: number
  labelText: string
  selectOptions: Array<any>
  cascaderProps: object
  pageConfig: property
}
interface Props<T> extends dragProvideFunction, property {
  modelValue: string | Array<T>
}
const props = defineProps({
  pageConfig: {
    type: Object,
    default: () => {
      return {}
    },
  },
  modelValue: {
    type: [String, Array],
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
  filterable: {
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
  cascaderProps: {
    type: Object,
    default: () => {
      return {}
    },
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
  // 格式化候选项
  if (temp.selectOptions) {
    if (typeof temp.selectOptions == 'string') {
      try {
        temp.selectOptions = JSON.parse(temp.selectOptions)
      } catch (error) {
        throw new Error(`级联选择器数据格式错误${error}`)
      }
    }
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
})
async function inputFocus() {
  await props.focusCallback()
}
async function inputChange() {
  if (dragProvideFunction.value.changeCallback) {
    await dragProvideFunction.value?.changeCallback()
  }
  // console.log('change', dragProvideFunction.value)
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
</script>

<style lang="less" scoped>
.labelTextStyle {
  color: rgb(96, 98, 102);
  padding: 10px;
  // font-weight: 600;
  font-size: 14px;
}
</style>
