<template>
  <div>
    <el-dialog v-model="selfDialogVisible" :title="t('messages.add')" width="1200" :before-close="closeDialog">
      <div class="container">
        <div class="treeContainer">
          <CurrencyTreeComponent
            ref="currencyTreeRef"
            v-model:selectIds="selectIds"
            v-model:selectNodes="selectNodes"
            style="width: 260px; margin-right: 10px"
            :checkStrictly="false"
            :showCheckbox="true"
            :defaultProps="defaultProps"
          />
        </div>
        <div class="tableContain">
          <div class="topTableContain">
            <div class="headerContain">
              <span>{{t('messages.Trid_i18')}} :</span>
              <el-button type="primary" size="small" @click="addTrid"> {{t('messages.sys_button_Add')}} {{t('messages.Trid_i18')}}</el-button>
            </div>
            <el-table :data="tridsTableData" style="width: 100%">
              <el-table-column type="selection" width="40">
                <template #default="scope">
                  <el-radio
                    v-model="selectData"
                    :value="scope.$index"
                    @change="handleRadioChange(scope.row, scope.$index)"
                  ></el-radio>
                </template>
              </el-table-column>
              <!-- <el-table-column type="selection" width="55" fixed> </el-table-column> -->
              <el-table-column :label="t('messages.Trid_i18')" prop="trace" />
              <el-table-column :label="t('messages.SamplingPeriod_i18')" prop="samplePeriod" />
              <el-table-column :label="t('messages.ModuleName_i18')" prop="moduleName" />
              <el-table-column :label="t('messages.ModuleHasBeenAllocated_i18')" prop="moduleAssigned" />
              <el-table-column :label="t('messages.Assigned_i18')" prop="assigned" />
              <el-table-column :label="t('messages.Available_i18')" prop="available" />
              <el-table-column :label="t('messages.MaximumParameter_i18')" prop="maximumParam" />
              <el-table-column fixed="right" :label="t('messages.current__operate')" min-width="120">
                <template #default="scope">
                  <el-button
                    link
                    type="primary"
                    size="small"
                    @click.prevent="editRow(scope.row, scope.$index)"
                  >
                    {{t('messages.edit')}}
                  </el-button>
                  <el-button link type="danger" size="small" @click.prevent="deleteRow(scope.row)">
                    {{t('messages.delete')}}
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <Pagination :changePageData="changeTopPageData" />
          </div>
          <div class="bottomTableContain">
            <div class="headerContain">
              <span>{{t('messages.parameter_i18')}} :</span>
            </div>
            <el-table :data="paramsTableData" style="width: 100%">
              <el-table-column label="VID" prop="variableId" />
              <el-table-column :label="t('messages.parameter_i18')" prop="parameterName" />
              <el-table-column :label="t('messages.current_description')" prop="description" />
              <el-table-column :label="t('messages.ParameterType_i18')" prop="parameterTypeName" />
              <el-table-column :label="t('messages.unit')" prop="unit" />
              <el-table-column :label="t('messages.DataType_i18')" prop="dataTypeId" />
            </el-table>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">{{t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="submitData"> {{ t('messages.common_confirm') }} </el-button>
        </div>
      </template>
    </el-dialog>
    <!-- addTrid -->
    <el-dialog
      v-model="addTridDialogVisible"
      title="Tips"
      width="500"
      :before-close="closeTridDialog"
    >
      <el-form
        ref="tridFormRef"
        style="max-width: 600px"
        :model="tridFormData"
        :rules="tridFormDataRule"
        label-width="auto"
      >
        <el-form-item label="TRID" prop="trace">
          <el-input v-model="tridFormData.trace" />
        </el-form-item>
        <el-form-item :label="t('messages.SamplingPeriod_i18')" prop="samplePeriod">
          <el-input v-model="tridFormData.samplePeriod" />
        </el-form-item>
        <el-form-item :label="t('messages.MaximumParameter_i18')" prop="maximumParam">
          <el-input v-model="tridFormData.maximumParam" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeTridDialog">{{ t('messages.common_cancel') }}</el-button>
          <el-button type="primary" @click="submitTridData(tridFormRef)"> {{ t('messages.common_confirm') }} </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, defineComponent, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import Pagination from '../../components/indexPageSize.vue'
import * as Api from '../../api/service'
import CurrencyTreeComponent from '@/components/SpcTree/newTreeComponent.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const props = defineProps({
  dialogVisible: {
    type: Boolean,
    required: true,
  },
  paramsTableData: {
    type: Array,
    required: true,
  },
})
watch(
  () => props.dialogVisible,
  () => {
    getTridsList()
  },
)
const addTridDialogVisible = ref(false)
const currencyTreeRef = ref(null)
const selectData = ref(-1)
const selectIds = ref([])
const selectNodes = ref([])
const tridFormRef = ref()
const tridFormData = ref({})
const tridFormDataRule = ref({
  trace: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  samplePeriod: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  maximumParam: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
})
const tridsTableData = ref([])
const defaultProps = {
  children: 'children',
  label: 'classifyName',
  // disabled: (data, node) => {
  //   return data.bizName !== 'chamber'
  // },
}
const emit = defineEmits(['update:dialogVisible'])
const selfDialogVisible = computed({
  get() {
    return props.dialogVisible
  },
  set(visible) {
    emit('update:dialogVisible', visible)
  },
})
const editRow = (row) => {
  tridFormData.value = JSON.parse(JSON.stringify(row))
  addTridDialogVisible.value = true
}
const deleteRow = (row) => {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), 'Warning', {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteTrace([row]).then((res) => {
        if (res.code == 200) {
          ElMessage.success(t('messages.current_page_del_success'))
          getTridsList()
        }
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: t('messages.current_page_del_clear'),
      })
    })
}
const singleSelectedData = ref({})
const handleRadioChange = (val, index) => {
  singleSelectedData.value = val
}
const changeTopPageData = () => {
  getTridsList()
}
const getTridsList = () => {
  Api.queryTrace().then((res) => {
    if (res.code == 200) {
      tridsTableData.value = res.data
    }
  })
}
const submitData = () => {
  // console.log('test123', selectIds.value)
  // console.log('testNodes', selectNodes.value[0])
  // console.log('getNode', currencyTreeRef.value.getNodeData(selectNodes.value[0].uniqueId))
  if (!singleSelectedData.value.trace) {
    return ElMessage.warning('请选择Trids参数')
  }
  ElMessageBox.confirm(t('messages.sys_$confirm_save_title'), 'Warning', {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      const relations = selectNodes.value
        .filter((item) => item.bizName == 'chamber')
        .map((el) => {
          return {
            eqpId: el.parentId,
            eqpName: el.parentClassifyName,
            moduleId: el.id,
          }
        })
      const requestData = props.paramsTableData.map((el) => {
        const paramId = el.id
        return {
          // ...el,
          paramId,
          parameter: el.parameterName,
          trace: singleSelectedData.value.trace,
          // traceId: singleSelectedData.value.id,
          sendTraceId: singleSelectedData.value.id,
          relations: relations,
        }
      })
      Api.addDCPlan(requestData).then((res) => {
        if (res.code == 200) {
          ElMessage.success(t('messages.sys_$message_success_save'))
          getTridsList()
        }
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '取消删除',
      })
    })
}
const addTrid = () => {
  addTridDialogVisible.value = true
}
const closeDialog = () => {
  selfDialogVisible.value = false
}
const submitTridData = async (tridFormRef) => {
  if (!tridFormRef) return
  await tridFormRef.validate((valid, fields) => {
    if (valid) {
      if (tridFormData.value?.id) {
        Api.updateTrace(tridFormData.value).then((res) => {
          if (res.code == 200) {
            ElMessage.success(t('messages.sys_$message_success_save'))
            getTridsList()
            closeTridDialog()
          }
        })
      } else {
        Api.reviseTrace(tridFormData.value).then((res) => {
          if (res.code == 200) {
            ElMessage.success(t('messages.sys_$message_success_save'))
            getTridsList()
            closeTridDialog()
          }
        })
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}
const closeTridDialog = () => {
  tridFormData.value = {}
  addTridDialogVisible.value = false
}
</script>

<style lang="less" scoped>
.container {
  // width: 1000px;
  display: flex;
  flex-direction: row;
  .treeContainer {
    width: 350px;
    height: 100%;
  }
  .tableContain {
    flex: 1;
    .topTableContain {
      /deep/.el-checkbox__inner {
        display: none;
      }
    }
    .bottomTableContain {
    }
    .headerContain {
    }
  }
}
</style>
