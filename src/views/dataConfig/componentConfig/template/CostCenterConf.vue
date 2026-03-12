<template>
  <!--成本中心配置-->
  <div>
    <el-dialog
      v-model="dialogVisible"
      :title="title"
      width="500"
      :before-close="closeDialog"
    >
       <el-form
          ref="ruleFormRef"
          style="max-width: 400px"
          :model="formData"
          :rules="rules"
          label-width="auto"
          label-position="top"
          :disabled="isDisable"
        >
          <el-form-item :label="t('messages.current_siteName')" prop="siteName">
            <el-select v-model="formData.siteName" @change="changePoint" >
              <el-option v-for="item in pointStationMap" :key="item.id" :label="item.name" :value="item.name" />
            </el-select>
          </el-form-item>
          <el-form-item :label="t('messages.AttributableCostCenter_i18')" prop="costCenterCode">
            <el-select v-model="formData.costCenterCode" @change="changeDimension">
            <el-option v-for="item in costCenterMap" :key="item.id" :label="item.label" :value="item.name" />
          </el-select>
          </el-form-item>
          <!-- <el-form-item v-for="(item, index) in paramsList" :key="index" :label="item.label" prop="name" >
            <el-input-number :min="0" :controls="false" v-model="formData[item.value]" style="width: 400px"/>
          </el-form-item> -->
          <el-form-item
            v-for="(domain, index) in formData.standardWork"
            :key="index"
            :label="domain.label"
            :prop="'standardWork.' + index + '.value'"
          >
            <el-input v-model="domain.value" />
          </el-form-item>
          <el-form-item :label="t('messages.YesNoEnable_i18')" prop="enabled">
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
          <el-button @click="closeDialog">{{ t('messages.sys_button_Cancle') }}</el-button>
          <el-button type="primary" @click="submitData(ruleFormRef)">{{t('messages.sys_button_Confirm')}}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, onMounted } from 'vue'
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const emit = defineEmits(['getList'])
const title = computed(() => {
  return `-${t('messages.CostCenterConfiguration_i18')}`
})
const costCenterMap = ref([])
const pointStationMap = ref([])
const standardWorkConfMap = ref([])
const defaultFormData = {
  siteName: '',
  siteType: '',
  costCenterCode: '',
  costCenterName: '',
  standardWork: [],
  enabled: 0,
}
const formData = ref({
  ...defaultFormData,
  standardWork: standardWorkConfMap.value
})
const ruleFormRef = ref(null)
const rules = ref({})
const dialogVisible = ref(false)
const dialogStatus = ref('')
const isDisable = computed(() => {
  console.log('dialogStatus',dialogStatus.value)
  return dialogStatus.value == 'detail'
})
onMounted(() => {
  getSelecteDatas('costCenter', costCenterMap.value)
  getSelecteDatas('paramsConfDict', standardWorkConfMap.value)
  getStationPoint()
})
const getStationPoint = () => {
  currencyApi.currencyGet('routerx/v2/process/list', {}).then(res => {
    pointStationMap.value = res.data
  })
}
const changePoint = (val) => {
  const temp = pointStationMap.value.find(item => item.name == val)
  if(temp) {
    formData.value.siteType = temp.type
    formData.value.siteCode = temp.code
  }
}
const changeDimension = (val) => {
  const temp = costCenterMap.value.find(item => item.value == val)
  if(temp) {
    formData.value.costCenterName = temp.name
  }
}
const closeDialog = () => {
  emit('getList')
  formData.value = {
    ...defaultFormData,
    standardWork: standardWorkConfMap.value
  }
  dialogVisible.value = false
}
const submitData = async (formEl) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      const requestData = JSON.parse(JSON.stringify(formData.value))
      const tempsStandardWork = formData.value.standardWork.map(el => {
        return {
          label: el.label,
          value: el.value,
          unit: el.valueName
        }
      })
      requestData.standardWork = JSON.stringify(tempsStandardWork)
      let url = ''
      if(formData.value.id) {
        url = '/ReportRuleSiteCostCenterController/update'
      } else {
        url = '/ReportRuleSiteCostCenterController/save'
      }
      currencyApi.currencyPost(url, requestData).then(res => {
        closeDialog()
      })
    } else {
      console.log('error submit!', fields)
    }
  })
}
defineExpose({
  dialogVisible,
  formData,
  dialogStatus
})
</script>

<style lang="less" scoped></style>
