<template>
  <!-- 报工规则配置 -->
  <div>
    <el-dialog v-model="dialogVisible" :title="title" width="500" :before-close="closeDialog">
      <el-form
        ref="ruleFormRef"
        style="max-width: 400px"
        :model="formData"
        :rules="rules"
        label-width="auto"
        label-position="top"
      >
        <el-form-item :label="t('messages.ContentType_i18')" prop="contentType">
          <el-select v-model="formData.contentType">
            <el-option
              v-for="item in contentTypeMap"
              :key="item.id"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="详情类型" prop="operationType">
          <el-select v-model="formData.operationType">
            <el-option
              v-for="item in operationTypeMap"
              :key="item.id"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('messages.YesNoEnable_i18')" prop="enabled">
          <!-- <el-select v-model="formDataenabled" >
              <el-option v-for="item in costCenterMap" :key="item.id" :label="item.label" :value="item.value" />
            </el-select> -->
          <el-switch
            v-model="formData.enabled"
            :active-text="t('messages.sys_$confirm_confirm')"
            :inactive-text="t('messages.sys_$confirm_cancel')"
            :active-value="1"
            :inactive-value="0"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">{{t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="submitData(ruleFormRef)">{{t('messages.common_confirm')}}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, defineComponent, reactive, ref, onMounted } from 'vue'
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const contentTypeMap = ref([])
const operationTypeMap = ref([])
onMounted(() => {
  getSelecteDatas('reportRuleSiteContenContentType', contentTypeMap.value)
  getSelecteDatas('reportRuleSiteContentOperationType', operationTypeMap.value)
})
const title = computed(() => {
  return t('messages.reportContentConf_menu')
})
const defaultFormData = {
  contentType: '',
  operationType: '',
  enabled: 0,
}
const formData = ref(JSON.parse(JSON.stringify(defaultFormData)))
const ruleFormRef = ref(null)
const rules = ref({})
const emit = defineEmits(['getList'])
const dialogVisible = ref(false)

const closeDialog = () => {
  emit('getList')
  formData.value = JSON.parse(JSON.stringify(defaultFormData))
  dialogVisible.value = false
}
const submitData = () => {
  let url = ''
  if (formData.value.id) {
    url = '/ReportRuleSiteContentController/update'
  } else {
    url = '/ReportRuleSiteContentController/save'
  }
  currencyApi.currencyPost(url, formData.value).then((res) => {
    if (res.code == 200) ElMessage.success(t('messages.sys_$message_success_save'))
  })
  closeDialog()
}
defineExpose({
  dialogVisible,
  formData,
})
</script>

<style lang="less" scoped></style>
