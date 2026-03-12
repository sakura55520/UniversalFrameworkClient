<template>
  <div>
    <el-dialog v-model="selfDialogVisible" :title="t('messages.Event_i18')" width="1300" :before-close="closeDialog">
      <div class="container">
        <div class="formContain">
          <el-form
            ref="ruleFormRef"
            style="max-width: 1000px"
            :model="formData"
            :rules="rules"
            label-width="auto"
            :inline="true"
          >
            <el-form-item :label="t('messages.ModelName_I18')" prop="modelName">
              <el-input
                v-model="formData.modelName"
                class="inputStyle"
                :disabled="Boolean(formData.id)"
              />
            </el-form-item>
            <el-form-item :label="t('messages.current_description')" prop="description">
              <el-input v-model="formData.description" class="inputStyle" />
            </el-form-item>
            <div v-for="(item, index) in formData.detailList" :key="index">
              <el-form-item
                :label="`${t('messages.ContextID_i18')}` + (index + 1)"
                :prop="'detailList.' + index + '.contextId'"
                :rules="{
                  required: true,
                  message: t('messages.required'),
                  trigger: 'blur',
                }"
              >
                <el-input v-model="item.contextId" class="circulationInputStyle" />
              </el-form-item>
              <el-form-item
                :label="`${t('messages.ContextName_i18')}` + (index + 1)"
                :prop="'detailList.' + index + '.contextName'"
                :rules="{
                  required: true,
                  message: t('messages.required'),
                  trigger: 'blur',
                }"
              >
                <el-input
                  v-model="item.contextName"
                  class="circulationInputStyle"
                  :disabled="Boolean((formData.id && item.id) || item.disabled)"
                />
              </el-form-item>
              <el-form-item
                :label="`${t('messages.ContextDescription_i18')}` + (index + 1)"
                :prop="'detailList.' + index + '.contextDescription'"
                :rules="{
                  required: true,
                  message: t('messages.required'),
                  trigger: 'blur',
                }"
              >
                <el-input
                  v-model="item.contextDescription"
                  class="circulationInputStyle"
                />
                <el-button
                  @click.prevent="removeDomain(formData.detailList, index)"
                  type="danger"
                  :icon="Delete"
                  circle
                />
              </el-form-item>
            </div>
          </el-form>
          <div>
            <el-button @click.prevent="addItem" :icon="Plus" type="primary" link>
              {{t('messages.AddContext_i18')}}
            </el-button>
          </div>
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
import { computed, defineComponent, reactive, ref, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, Plus } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
import * as Api from '../../api/service'
import CurrencyTreeComponent from '@/components/SpcTree/newTreeComponent.vue'
import { cloneDeep } from 'lodash-es'

const defaultFormData = {
  detailList: [
    { contextId: '', contextName: 'product', contextDescription: '', disabled: true },
    { contextId: '', contextName: 'recipe', contextDescription: '', disabled: true },
    { contextId: '', contextName: 'lotId', contextDescription: '', disabled: true },
    { contextId: '', contextName: 'waferId', contextDescription: '', disabled: true },
    { contextId: '', contextName: 'step', contextDescription: '', disabled: true },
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
  modelName: [{ required: true, message: t('messages.required'), trigger: 'blur' }],
})

const defaultProps = {
  children: 'children',
  label: 'classifyName',
}

// 自动填充ContextDescription的函数
const autoFillContextDescription = (data) => {
  if (!data.detailList || !Array.isArray(data.detailList)) return data;

  const filledData = cloneDeep(data);

  filledData.detailList.forEach(item => {
    // 如果contextDescription为空且contextName有值，则用contextName填充
    if ((!item.contextDescription || item.contextDescription.trim() === '') &&
      item.contextName && item.contextName.trim() !== '') {
      item.contextDescription = item.contextName;
    }
  });

  return filledData;
}

watch(
  () => props.dialogVisible,
  async (newVal) => {
    if (newVal) {
      // 对话框打开时处理数据
      await nextTick();

      if (props.sourceData.id) {
        // 编辑模式：自动填充ContextDescription
        formData.value = autoFillContextDescription(props.sourceData);
      } else {
        // 新建模式：使用默认数据并自动填充
        const newFormData = JSON.parse(JSON.stringify(defaultFormData));
        formData.value = autoFillContextDescription(newFormData);
      }
    }
  },
  { immediate: true }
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

const addItem = () => {
  formData.value.detailList = formData.value.detailList || []
  const newItem = {
    contextId: '',
    contextName: '',
    contextDescription: '' // 新增字段
  }
  formData.value.detailList.push(newItem)
}

const removeDomain = (sourceData, index) => {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.tip'), {
    confirmButtonText: t('messages.current_confirm'),
    cancelButtonText: t('messages.current_close'),
    type: 'warning',
  })
    .then(() => {
      sourceData.splice(index, 1)
      ElMessage({
        type: 'success',
        message: t('messages.current_page_del_success'),
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: t('messages.current_page_del_clear'),
      })
    })
}

// 验证上下文字段
const validateContextFields = () => {
  if (!formData.value.detailList || formData.value.detailList.length === 0) {
    return { valid: true };
  }

  for (let i = 0; i < formData.value.detailList.length; i++) {
    const item = formData.value.detailList[i];

    // 如果 contextDescription 包含点号，检查 contextName 也必须包含点号
    if (item.contextDescription && item.contextDescription.includes('$')) {
      if (!item.contextName || !item.contextName.includes('$')) {
        return {
          valid: false,
          message: t('messages.context_name_dollar_mismatch', { index: i + 1 })
        };
      }

      // 检查点号数量是否一致
      const descriptionDotCount = (item.contextDescription.match(/\$/g) || []).length;
      const nameDotCount = (item.contextName.match(/\$/g) || []).length;

      if (descriptionDotCount !== nameDotCount) {
        return {
          valid: false,
          message: t('messages.context_name_dollar_mismatch')
        };
      }
    }

    // 如果 contextName 包含点号，检查 contextDescription 也必须包含点号
    if (item.contextName && item.contextName.includes('$')) {
      if (!item.contextDescription || !item.contextDescription.includes('$')) {
        return {
          valid: false,
          message: t('messages.context_name_dollar_mismatch')
        };
      }
    }
  }

  return { valid: true };
};

const submitData = async (ruleFormRef) => {
  if (!ruleFormRef) return
  await ruleFormRef.validate((valid, fields) => {
    if (valid) {
      const contextValidation = validateContextFields();
      if (!contextValidation.valid) {
        ElMessage.warning(contextValidation.message);
        return;
      }

      if (selectNodes.value.length === 0) {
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
  width: 180px;
}
.circulationInputStyle {
  width: 180px;
}
</style>
