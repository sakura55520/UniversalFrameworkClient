<!--下拉选择器-->
<template>
  <el-form :model="formData" ref="ruleFormRef" :rules="rules" label-width="auto">
    <el-form-item label="宽度" props="width">
      <el-input-number
        v-model="formData.width"
        :min="0"
        :step="1"
        step-strictly
        class="inputStyle"
      />
    </el-form-item>
    <el-form-item label="可清空" props="clearable">
      <el-radio-group v-model="formData.clearable">
        <el-radio :value="true">True</el-radio>
        <el-radio :value="false">False</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item label="是否禁用" props="disabled">
      <el-radio-group v-model="formData.disabled">
        <el-radio :value="true">True</el-radio>
        <el-radio :value="false">False</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item label="是否多选" props="disabled">
      <el-radio-group v-model="formData.multiple">
        <el-radio :value="true">True</el-radio>
        <el-radio :value="false">False</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item label="Placeholder" props="placeholder">
      <el-input v-model="formData.placeholder" class="inputStyle" />
    </el-form-item>
    <el-form-item label="候选项" props="selectOptions">
      <el-input v-model="formData.selectOptions" class="inputStyle" />
    </el-form-item>
    <el-form-item label="label文字" props="labelText">
      <el-input v-model="formData.labelText" class="inputStyle" />
    </el-form-item>
    <el-form-item label="字典key" props="dictionaryKey">
      <el-input v-model="formData.dictionaryKey" class="inputStyle" />
    </el-form-item>
  </el-form>
</template>

<script lang="ts" setup>
import { reactive, ref, watch, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { defaultProps } from '../defaultProps/CcSelect.js'
const defaultForm = {
  // clearable: true,
  // disabled: true,
  // placeholder: '',
  // width: 120,
  ...defaultProps,
}
interface RuleForm {
  width: string
  region: string
}
const props = defineProps({
  modelValue: {
    type: Object,
    default: () => {
      return {}
    },
    required: true,
  },
})
const ruleFormRef = ref<FormInstance>()
const rules = reactive<FormRules<RuleForm>>({
  // width: { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
})
const emit = defineEmits(['update:modelValue'])
// 合并默认值和父组件传递的 modelValue
const formData = reactive({
  ...defaultForm,
  ...props.modelValue,
})

// 监听 formData 的变化，并将新的值传递给父组件
watch(
  formData,
  (newValue) => {
    emit('update:modelValue', newValue)
  },
  { deep: true },
)

onMounted(() => {
  emit('update:modelValue', { ...defaultForm })
})
</script>

<style lang="less" scoped>
.inputStyle {
  width: 200px;
}
</style>
