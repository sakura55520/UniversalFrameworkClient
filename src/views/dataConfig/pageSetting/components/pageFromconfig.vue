<!-- 配置增改弹窗的字段 -->
<template>
  <el-dialog
    v-model="dialogVisible"
    :fullscreen="dialogConfig.fullscreen"
    :title="$t('messages.pageConfig_pageFormConfig')"
    append-to-body
    :show-close="false"
    :width="`${dialogConfig.dialogWidth || 800}px`"
  >
    <GenerateFromConfig
      v-if="dialogVisible"
      ref="generateFromConfigRef"
      :pageFiledList="fieldList"
    ></GenerateFromConfig>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="saveFromConfig()">{{
          $t('messages.current_confirm')
        }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import GenerateFromConfig from '@/views/dataConfig/generateFromConfig'
import { cloneDeep } from 'lodash-es'
import { computed, watch, ref, defineProps, nextTick, defineEmits } from 'vue'
// export default {
//   name: 'PageFromconfig',
//   components: {
//     GenerateFromConfig,
//   },
const generateFromConfigRef = ref(null)
const props = defineProps({
  pageFormDiaolog: {
    type: Boolean,
    require: true,
  },
  fieldList: {
    type: Array,
    require: true,
  },
  pageTemp: {
    type: Object,
    require: true,
  },
})
const dialogConfig = computed(() => {
  if (props.pageTemp.pageBaseConfig) {
    const { fullscreen, dialogWidth } = props.pageTemp.pageBaseConfig
    return {
      fullscreen,
      dialogWidth,
    }
  }
})
const emit = defineEmits(['update:pageFormDiaolog'])
const dialogVisible = computed({
  get() {
    return props.pageFormDiaolog
  },
  set(visible) {
    emit('update:pageFormDiaolog', visible)
  },
})
watch(dialogVisible, (visible) => {
  if (visible) {
    nextTick(() => {
      generateFromConfigRef.value.setComponentList(cloneDeep(props.pageTemp.pageLayout))
    })
  }
})
// methods: {
function getComponentByFiled(list, valueList) {
  props.pageTemp.pageLayout.componentList.forEach((element) => {
    if (element.componentType === 'component' && valueList.includes(element.field)) {
      list.push(element)
    } else if (element.componentType === 'container') {
      const containerData = cloneDeep(element)
      containerData.frameList.length = 0
      getComponentByFiled(element.frameList, valueList)
      list.push(containerData)
    } else if (element.componentType === 'custom') {
      list.push(element)
    }
  })
}
//保存页面表单配置
function saveFromConfig() {
  const fromData = generateFromConfigRef.value.getReturnData()
  const bol = true
  ruleComponentList(fromData.componentList, bol)
  if (!bol) return ElMessage.warning(this.$t('messages.pageConfig_tip8'))
  props.pageTemp.pageLayout = cloneDeep(fromData)
  dialogVisible.value = false
}
//验证所有普通组件是否绑定关联字段
function ruleComponentList(componentList, bol) {
  componentList.forEach((element) => {
    if (element.componentType === 'component' && !element.field) {
      bol = false
    } else if (element.componentType === 'container') {
      ruleComponentList(element.frameList, bol)
    }
  })
}
//   },
// }
</script>
