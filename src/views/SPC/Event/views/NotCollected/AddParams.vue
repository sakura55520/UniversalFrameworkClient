<template>
  <div>
    <el-dialog v-model="selfDialogVisible" title="Context" width="1000" :before-close="closeDialog">
      <div class="container">
        <div class="formContain">
          <el-form
            ref="ruleFormRef"
            style="max-width: 1000px"
            :model="formData"
            :rules="rules"
            label-width="auto"
          >
            <el-form-item :label="t('messages.EventID_i18')" prop="eventId">
              <el-input
                v-model="formData.eventId"
                class="inputStyle"
                :disabled="Boolean(formData.id)"
              />
            </el-form-item>
            <el-form-item :label="t('messages.EventName_i18')" prop="eventName">
              <el-input
                v-model="formData.eventName"
                class="inputStyle"
                :disabled="Boolean(formData.id)"
              />
            </el-form-item>
            <el-form-item :label="t('messages.current_description')" prop="description">
              <el-input v-model="formData.description" class="inputStyle" />
            </el-form-item>
            <el-form-item :label="t('messages.Activate_i18')" prop="modelName">
              <div style="width: 100%">
                <Codemirror
                  v-model="formData.templateValue"
                  :options="options"
                  :extensions="[oneDark, javascript(), xml(), css()]"
                  class="code"
                  style="height: 400px"
                />
              </div>
            </el-form-item>
          </el-form>
        </div>
        <div class="treeContainer">
          <CurrencyTreeComponent
            ref="currencyTreeRef"
            v-model:selectIds="selectIds"
            v-model:selectNodes="selectNodes"
            style="width: 260px; margin-right: 10px"
            :checkStrictly="false"
            :showCheckbox="true"
            :defaultProps="defaultProps"
            :needReShowDatas="props.needReShowDatas"
          />
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">{{t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="submitData(ruleFormRef)">{{ t('messages.common_confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { Codemirror } from 'vue-codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { xml } from '@codemirror/lang-xml'
import { css } from '@codemirror/lang-css'
import { oneDark } from '@codemirror/theme-one-dark'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as Api from '../../api/service'
import CurrencyTreeComponent from '@/components/SpcTree/newTreeComponent.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
import { cloneDeep } from 'lodash-es'
const defaultFormData = {
  detailList: [
    { contextId: '', contextName: 'product', disabled: true },
    { contextId: '', contextName: 'recipe', disabled: true },
    { contextId: '', contextName: 'lotId', disabled: true },
    { contextId: '', contextName: 'waferId', disabled: true },
    { contextId: '', contextName: 'step', disabled: true },
  ],
  modelName: '',
  description: '',
  eqpList: [],
}
const props = defineProps({
  dialogVisible: {
    type: Boolean,
    required: true,
  },
  dataType: {
    type: Array,
    required: true,
  },
  paramType: {
    type: Array,
    required: true,
  },
  showFlagItemMap: {
    type: Array,
    required: true,
  },
  sourceData: {
    type: Object,
    required: true,
  },
  needReShowDatas: {
    type: Array,
    required: true,
  },
})
const formData = ref(cloneDeep(defaultFormData))
const ruleFormRef = ref()
const selectIds = ref([])
const selectNodes = ref([])
const rules = ref({
  eventId: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  eventName: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
})
const defaultProps = {
  children: 'children',
  label: 'classifyName',
}
watch(
  () => props.dialogVisible,
  () => {
    if (props.sourceData.id) {
      formData.value = props.sourceData
    } else {
      formData.value = JSON.parse(JSON.stringify(defaultFormData))
    }
  },
)
const emit = defineEmits(['update:dialogVisible', 'searchTopData'])
const selfDialogVisible = computed({
  get() {
    return props.dialogVisible
  },
  set(visible) {
    emit('update:dialogVisible', visible)
  },
})
const removeDomain = (sourceData, index) => {
  ElMessageBox.confirm(t('messages.SaveTip_i18'), t('messages.tip'), {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      sourceData.splice(index, 1)
      ElMessage({
        type: 'success',
        message: t('messages.sys_$message_success_save'),
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: t('messages.deleteCancelled'),
      })
    })
}
const submitData = async (ruleFormRef) => {
  if (!ruleFormRef) return
  await ruleFormRef.validate((valid, fields) => {
    if (valid) {
      if (
        selectNodes.value.length === 0
        // &&
        // (!formData.value.eqpList || formData.value.eqpList.length == 0)
      ) {
        return ElMessage.warning(t('messages.PleaseSelectDeviceModule_i18'))
      }
      const eqpList = selectNodes.value
        .filter((el) => el.bizName == 'chamber')
        .map((el) => {
          return {
            eqpId: el.parentId,
            eqpName: el.parentClassifyName,
            moduleId: el.id,
            moduleName: el.classifyName,
          }
        })
      if (formData.value.eqpList) {
        delete formData.value.eqpList
      }
      const requestData = Object.assign(formData.value, { eqpList, paramConfigType: 'process' })
      if (formData.value && formData.value.id) {
        Api.updateParam(requestData).then((res) => {
          if (res.code == 200) {
            ElMessage.success(t('messages.sys_$message_success_save'))
            closeDialog()
          }
        })
      } else {
        Api.createParam(requestData).then((res) => {
          if (res.code == 200) {
            ElMessage.success(t('messages.sys_$message_success_save'))
            closeDialog()
          }
        })
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}
const closeDialog = () => {
  formData.value = JSON.parse(JSON.stringify(defaultFormData))
  selfDialogVisible.value = false
  emit('searchTopData')
}
</script>

<style lang="less" scoped>
.container {
  display: flex;
  justify-content: space-around;
}
.inputStyle {
  width: 260px;
}
.circulationInputStyle {
  width: 180px;
}
</style>
