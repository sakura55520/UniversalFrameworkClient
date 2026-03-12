<template>
  <div>
    <el-form ref="ruleFormRef" :rules="rules" :model="formData" :inline="true" label-width="auto">
      <el-form-item label="codeKey" prop="codeKey">
        <el-input v-model="formData.codeKey" size="large" class="inputStyle" />
      </el-form-item>
      <el-form-item label="Path" prop="path">
        <el-input v-model="formData.path" size="large" class="inputStyle" />
      </el-form-item>
      <el-form-item label="fileName" prop="file">
        <el-input v-model="formData.file" size="large" class="inputStyle" />
      </el-form-item>
      <el-form-item label="type" prop="type">
        <el-select v-model="formData.type" placeholder="please select code type" size="large" class="inputStyle" >
          <el-option label="vue" value="vue" />
          <el-option label="html" value="html" />
          <el-option label="js" value="js" />
          <el-option label="groovy" value="groovy" />
        </el-select>
      </el-form-item>
      <!-- <el-form-item label="code" size="large" prop="code">
        <el-input v-model="formData.code" type="textarea" />
      </el-form-item> -->
      <!-- <el-form-item>
        <el-button type="primary" @click="submitForm(ruleFormRef)">Create</el-button>
      </el-form-item> -->
    </el-form>
  </div>
</template>

<script lang="ts" setup>
import * as Api from '@/api/codeOperate'
import { ElMessage } from 'element-plus'
import { reactive } from 'vue'
import type { ComponentSize, FormInstance, FormRules } from 'element-plus'
const defaultFormData = {
  codeKey: '',
  type: '',
  code: '',
  path: '',
  file: ''
}
interface RuleForm {
  codeKey: string
  type: string
  code: string,
  path: string,
  file: string
}
const rules = reactive<FormRules<RuleForm>>({
  // codeKey: { required: true, message: 'Please input', trigger: 'blur' },
  type: { required: true, message: 'Please select', trigger: 'change' },
  code: { required: true, message: 'Please input', trigger: 'blur' },
})
const ruleFormRef = ref<FormInstance>()
let formData = reactive(defaultFormData)
const submitForm = async(formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      Api.saveCodeAsync([formData]).then((res) => {
      if(res.code == 200) {
        ElMessage.success('创建成功')
        formData = JSON.parse(JSON.stringify(defaultFormData))
      }
    })
    } else {
      console.log('error submit!', fields)
    }
  })
}
</script>

<style lang="scss" scoped>
.inputStyle{
  width: 200px;
}
</style>
