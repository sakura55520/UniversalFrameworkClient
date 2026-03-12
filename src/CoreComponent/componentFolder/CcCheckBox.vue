<!--单选选择器-->
<template>
  <span>
    <span class="labelTextStyle">{{ componentSetting.labelText }}</span>
    <el-checkbox-group
      v-model="internalValue"
      @change="checkChange"
      :style="`width: ${componentSetting.width}px`"
    >
      <!-- @change="inputChange" -->
      <!-- <el-checkbox
        v-for="(item, index) in componentSetting.checkOptions"
        :key="index"
        :label="item[componentSetting.defaultOptions.label]"
        :value="item[componentSetting.defaultOptions.value]"
        :disabled="item[componentSetting.defaultOptions.disabled]"
      /> -->
      <el-checkbox
        v-for="(item, index) in componentSetting.checkOptions"
        :key="index"
        :label="item.label"
        :value="item.value"
      />
      <!-- <el-checkbox label="Option 1" value="Value 1" /> -->
    </el-checkbox-group>
  </span>
</template>

<script lang="ts" setup>
import { onMounted, defineProps, onUnmounted, computed, ref } from 'vue'
import { judgeAndFormateFunction } from '@/CoreComponent/utils/judge.js'
import { defaultProps } from '../defaultProps/CcCheckBox.js'
import { execute } from '@/api/runCode'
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
  // disabled: boolean
  // clearable: boolean
  // placeholder: string
  componentFunctionConfig: string
  width: number
  labelText: string
  checkOptions: Array<any>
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
  checkOptions: {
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
  if (temp.checkOptions) {
    if (typeof temp.checkOptions == 'string') {
      try {
        temp.checkOptions = JSON.parse(temp.checkOptions)
      } catch (error) {
        throw new Error(`多选框数据格式错误${error}`)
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
  // 获取数据源
  getOriginData()
})
async function checkChange() {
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
