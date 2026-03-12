<template>
  <!-- tag标签 -->
  <div class="tagContain" @click="showDialog">
    <template v-if="tableData && tableData.length > 0">
      <el-tag
        v-for="(item, index) in tableData.slice(0, 2)"
        :key="index"
        :disable-transitions="false"
      >
        <span>{{ item.paramName }}</span>
      </el-tag>
    </template>
    <template v-else>
      <el-tag>+ {{t('messages.current_create')}}</el-tag>
    </template>
    <el-tag v-show="tableData && tableData.length > 2">...</el-tag>
  </div>
  <el-dialog v-model="dialogVisible" :title="t('messages.ConfigProcessParam_i18')" width="1100" :before-close="handleClose">
    <div style="display: flex;margin: 5px 0;">
      <div style="width: 70px;line-height: 30px;">{{t('messages.modelConfig$ParamModel$cc_semi_mvp$param_group$param_group_name')}}</div>
      <el-select v-model="props.mainRow.processParamGroupId" style="width: 200px;" @change="getProcess" clearable>
        <el-option v-for="item in props.processDataGroupList" :key="item.id" :value="`${item.id}`" :label="item.paramGroupName"></el-option>
      </el-select>
    </div>
    <el-table
      ref="multipleTableRef"
      :data="paramList"
      style="width: 100%"
      height="600px"
      border
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column :label="t('messages.crystalReport_processParametersLength_Parameters')" prop="paramName" />
      <!-- <el-table-column :label="t('messages.CollectionMethod_i18')">
        <template #default="scope">
          <el-select
            v-model="scope.row.collectionMethod"
            style="width: 100px"
            :placeholder="t('messages.CollectionMethod_i18')"
            :disabled="!scope.row.input"
          >
            <el-option label="EAP" :value="0" />
            <el-option :label="t('messages.ManualEntry_i18')" :value="1" />
          </el-select>
        </template>
      </el-table-column> -->
      <el-table-column :label="t('messages.SamplingRule_i18')" prop="samplingRule" min-width="220px">
        <template #default="scope">
          <el-select v-model="scope.row.samplingRule" disabled style="width: 100%">
            <el-option v-for="item in paramRuleMap" :key="item.id" :label="item.name" :value="item.value" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column :label="t('messages.ControlRange_i18')" width="400px">
        <template #default="scope">
          <div style="display: flex">
            <el-input
              v-model="scope.row.target"
              style="width: 80px"
              :placeholder="t('messages.TargetValue_i18')"
              @change="calcLimit(scope.$index)"
              :disabled="!scope.row.input"
            />
            <el-input
              v-model="scope.row.tolerance"
              style="width: 80px"
              :placeholder="t('messages.Tolerance_i18')"
              @change="calcLimit(scope.$index)"
              :disabled="!scope.row.input"
            />
            <div style="display: flex">
              <el-input-number
                :controls="false"
                v-model="scope.row.minValue"
                style="width: 80px"
                :disabled="!scope.row.input"
                :placeholder="t('messages.LowerLimit_i18')"
              />~
              <el-input-number
                  v-model="scope.row.maxValue"
                  :controls="false"
                  :min="scope.row.minValue"
                  :disabled="!scope.row.input"
                  style="width: 80px"
                  :placeholder="t('messages.UpperLimit_i18')"
              />
            </div>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleConfirm()">{{
          t('messages.current_confirm')
        }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { computed, ref, nextTick, watch } from 'vue'
import { ElMessageBox,ElMessage } from 'element-plus'
import * as currencyApi from '@/api/currencyApi'
import { cloneDeep, round } from 'lodash-es'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  mainRow: Object,
  paramRuleMap: Array<any>,
  processDataGroupList: Array
})
const emit = defineEmits(['update:modelValue'])

const multipleTableRef = ref<any>()
const multipleSelection = ref([])
const paramList = ref([])
const dialogVisible = ref(false)

const tableData = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value)
  },
})

const getProcess = async () =>{
  const data = (props.processDataGroupList || []).find(item => item.id == props.mainRow.processParamGroupId)
  if(data){
     const res = await currencyApi.currencyGet(`/ParamGroupController/${data.id}`)
     if(res.data){
       const list = res.data.extra.paramList && res.data.extra.paramList.length > 0 ? res.data.extra.paramList : res.data.paramModelList
       paramList.value = list.map((item) => ({
         input: null,
         shipmentDecision: null,
        //  collectionMethod: null,
         target: null,
         tolerance: null,
         maxValue: null,
         minValue: null,
         ...item,
         paramModelId:item.id,
         samplingRule:res.data.samplingStrategy.rule,
         paramName:item.parameterName,
       }))
     }
  }else{
    paramList.value = []
  }
}

const showDialog = async () => {
  await getProcess()
  dialogVisible.value = true
  nextTick(() => {
    paramList.value.forEach((item, index) => {
      let param = tableData.value.find((ele) => item.paramModelId === ele.paramModelId)
      if (param) {
        paramList.value[index] = cloneDeep(param)
        multipleTableRef.value!.toggleRowSelection(paramList.value[index], true)
      } else {
        multipleTableRef.value!.toggleRowSelection(paramList.value[index], false)
      }
    })
    multipleSelection.value = cloneDeep(tableData.value)
  })
}

const handleClose = (done: () => void) => {
  ElMessageBox.confirm(t('messages.sys_$confirm_close_title'))
    .then(() => {
      done()
    })
    .catch(() => {
      // catch error
    })
}

const handleConfirm = () => {
  // const paramModelIdList = multipleSelection.value.map(item => item.paramModelId)
  const samplingRuleList = multipleSelection.value.map(item => item.samplingRule)
  const setSamplingRuleList = Array.from(new Set(samplingRuleList))
  if(setSamplingRuleList.length != 1)return ElMessage.warning(t('messages.MeasurementRule1_i18'))
  // const list = paramList.value.map((item) => paramModelIdList.includes(item.paramModelId) && (item.collectionMethod || item.collectionMethod === 0)).filter(Boolean)
  // if(paramModelIdList.length !== list.length){
  //   return ElMessage.warning(t('messages.ProcessRule_i18'))
  // }
  tableData.value = paramList.value.filter((item) =>
    multipleSelection.value.some((ele) => item.paramModelId === ele.paramModelId)
  )
  dialogVisible.value = false
}

const calcLimit = (index) => {
  const { target, tolerance } = paramList.value[index]
  let minValue = round(Number(target || 0) - Number(tolerance || 0), 3)
  let maxValue = round(Number(target || 0) + Number(tolerance || 0), 3)
  paramList.value[index].minValue = minValue
  paramList.value[index].maxValue = maxValue
}

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

watch(
  () => props.originalParamList,
  (newValue) => {
    paramList.value = cloneDeep(newValue)
  },
  { deep: true, immediate: true }
)
watch(
  multipleSelection,
  (newValue) => {
    paramList.value?.forEach((item, index) => {
      let param = newValue.find((ele) => item.paramModelId === ele.paramModelId)
      paramList.value[index].input = param ? true : false
    })
  },
  { deep: true, immediate: true }
)
</script>

<style lang="less" scoped>
.tagContain {
  display: flex;
  max-width: 80;
}
</style>
