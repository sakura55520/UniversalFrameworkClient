<template>
  <div>
    <el-dialog
      v-model="selfDialogVisible"
      :title="t('messages.peocessParamModel_menu')"
      width="1000"
      :before-close="closeDialog"
    >
      <div class="container">
        <div class="formContain">
          <el-form
            ref="ruleFormRef"
            style="max-width: 600px"
            :model="formData"
            :rules="rules"
            label-width="auto"
          >
            <el-form-item :label="t('messages.VariableID_i18')" prop="variableId">
              <el-input v-model="formData.variableId" class="inputStyle" />
            </el-form-item>
            <el-form-item :label="t('messages.parameter_i18')" prop="parameterName">
              <el-input v-model="formData.parameterName" class="inputStyle" />
            </el-form-item>
            <el-form-item :label="t('messages.ParameterType_i18')" prop="parameterTypeId">
              <el-select
                v-model="formData.parameterTypeId"
                class="inputStyle"
              >
                <el-option
                  v-for="item in paramType"
                  :key="item.id"
                  :label="item.description"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item :label="t('messages.ParameterBusinessType_i18')" prop="paramConfigType">
              <el-select
                v-model="formData.paramConfigType"
                class="inputStyle"
              >
                <el-option key="process" value="process" />
                <el-option key="measure" value="measure" />
              </el-select>
            </el-form-item>
            <el-form-item :label="t('messages.current_description')" prop="description">
              <el-input v-model="formData.description" class="inputStyle" />
            </el-form-item>
            <el-form-item :label="t('messages.unit')"prop="unit">
              <el-input v-model="formData.unit" class="inputStyle" />
            </el-form-item>
            <el-form-item :label="t('messages.DecimalPlaces_i18')"prop="decimalPlaces">
              <el-input v-model="formData.decimalPlaces" class="inputStyle" />
            </el-form-item>
            <el-form-item :label="t('messages.DataType_i18')" prop="dataTypeId">
              <el-select v-model="formData.dataTypeId" class="inputStyle">
                <el-option
                  v-for="item in dataType"
                  :key="item.id"
                  :label="item.description"
                  :value="item.id"
                />
              </el-select>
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
            :needReShowDatas="needReShowDatas"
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
import { ElMessage } from 'element-plus'
import * as Api from '../../api/service'
import CurrencyTreeComponent from '@/components/SpcTree/newTreeComponent.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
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
})
const formData = ref({})
const ruleFormRef = ref()
const selectIds = ref([])
const selectNodes = ref([])
const needReShowDatas = ref([])
const rules = ref({
  name: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  variableId: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  paramConfigType: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  parameterName: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  parameterTypeId: [{ required: true, message: t('messages.current_required'), trigger: 'change' }],
  dataTypeId: [{ required: true, message: t('messages.current_required'), trigger: 'change' }],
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
      // 回显树
      needReShowDatas.value = props.sourceData.eqpList.map((el) => `chamber-${el.moduleId}`)
    } else {
      formData.value = {}
      needReShowDatas.value = []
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
const submitData = async (ruleFormRef) => {
  if (!ruleFormRef) return
  await ruleFormRef.validate((valid, fields) => {
    if (valid) {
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
      const requestData = {}
      Object.assign(requestData, formData.value, { eqpList })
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
  formData.value = {}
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
  width: 200px;
}
</style>
