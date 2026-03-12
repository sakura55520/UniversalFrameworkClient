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
  <el-dialog v-model="dialogVisible" :title="t('messages.configMeasurementParams_i18')" width="1100" :before-close="handleClose">
    <div style="display: flex;margin: 5px 0;">
      <div style="width: 50px;line-height: 30px;">{{t('messages.modelConfig$ParamModel$cc_semi_mvp$param_group$param_group_name')}}</div>
      <el-select v-model="props.mainRow.measurementParamGroupId" style="width: 200px;" @change="getMeasurement" clearable>
        <el-option v-for="item in props.measurementDataGroupList" :key="item.id" :value="`${item.id}`" :label="item.paramGroupName"></el-option>
      </el-select>
      <div style="width: 70px;line-height: 30px;text-align: center;">{{t('messages.SamplingRule_i18')}}</div>
      <el-select v-model="samplingRule" @change="changeParamList" style="width: 200px;">
        <el-option v-for="item in paramRuleMap" :key="item.id" :label="item.name" :value="item.value" />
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
      <el-table-column :label="t('messages.crystalReport_processParametersLength_Parameters')" prop="paramName" min-width="120px"/>
      <el-table-column :label="t('messages.ShippingJudgment_i18')" min-width="70px">
        <template #default="scope">
          <el-switch
            v-model="scope.row.shipmentDecision"
            :active-value="1"
            :inactive-value="0"
            :disabled="!scope.row.input"
          />
        </template>
      </el-table-column>
      <!-- <el-table-column :label="t('messages.CollectionMethod_i18')" min-width="110px">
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
      <el-table-column :label="t('messages.ControlRange_i18')" width="350px">
        <template #default="scope">
          <div style="display: flex">
            <el-input
              v-model="scope.row.target"
              style="width: 80px"
              :placeholder="t('messages.TargetValue_i18')"
              type="number"
              @change="calcLimit(scope.$index)"
              :disabled="!scope.row.input"
            />
            <el-input
              v-model="scope.row.tolerance"
              style="width: 80px"
              :placeholder="t('messages.Tolerance_i18')"
              type="number"
              @change="calcLimit(scope.$index)"
              :disabled="!scope.row.input"
            />
            <div style="display: flex">
              <el-input-number
                :controls="false"
                v-model="scope.row.minValue"
                style="width: 80px"
                :placeholder="t('messages.LowerLimit_i18')"
                :disabled="!scope.row.input"
              />~
              <el-input-number
                v-model="scope.row.maxValue"
                :controls="false"
                :min="scope.row.minValue"
                style="width: 80px"
                :placeholder="t('messages.UpperLimit_i18')"
                :disabled="!scope.row.input"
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
import { computed, defineComponent, onMounted, reactive, ref, nextTick, watch } from 'vue'
import { ElMessageBox,ElMessage } from 'element-plus'
import * as currencyApi from '@/api/currencyApi'
import {subtract} from '@/utils'
import { cloneDeep } from 'lodash-es'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  mainRow: Object,
  paramRuleMap: Array<any>,
  measurementDataGroupList: Array
})
const emit = defineEmits(['update:modelValue','update:mainRow'])

const multipleTableRef = ref<any>()
const multipleSelection = ref([])
const paramList = ref([])
const dialogVisible = ref(false)
const samplingRule = ref()

const tableData = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value)
  },
})
const changeParamList = () => {
  paramList.value.forEach(item =>{
    item.samplingRule = samplingRule.value
  })
}
const getMeasurement = async () =>{
  const data = (props.measurementDataGroupList || []).find(item => item.id == props.mainRow.measurementParamGroupId)
  if(data){
    const res = await currencyApi.currencyGet(`/ParamGroupController/${data.id}`)
    if(res.data){
      // props.measurementDataGroupList[i] = res.data
      const list = res.data.extra.paramList && res.data.extra.paramList.length > 0 ? res.data.extra.paramList : res.data.paramModelList
      paramList.value = list.map((item) => ({
        input: null,
        shipmentDecision: null,
        // collectionMethod: null,
        target: null,
        tolerance: null,
        maxValue: null,
        minValue: null,
        ...item,
        samplingRule:res.data.samplingStrategy.rule,
        paramModelId:item.id,
        paramName:item.parameterName,
      }))
    }
  }else{
    paramList.value = []
  }
}
const showDialog = async() => {
  await getMeasurement()
  dialogVisible.value = true
  nextTick(() => {
    paramList.value.forEach((item, index) => {
      let param = (tableData.value || []).find((ele) => item.paramModelId === ele.paramModelId)
      if (param) {
        paramList.value[index] = cloneDeep(param)
        multipleTableRef.value!.toggleRowSelection(paramList.value[index], true)
      } else {
        multipleTableRef.value!.toggleRowSelection(paramList.value[index], false)
      }
    })
    multipleSelection.value = cloneDeep(tableData.value || [])
  })
//   if (props.mainRow?.id) {
//     currencyApi.currencyGet(`/routerx/v2/process/getByIdAndType?paramConfigType=measure&id=${props.mainRow.id}`).then((res) => {
//     paramList.value = (res.data || []).map((item) => ({
//       ...item,
//       input: null,
//       shipmentDecision: null,
//       collectionMethod: null,
//       target: null,
//       tolerance: null,
//       maxValue: null,
//       minValue: null,
//     }))
//     nextTick(() => {
//       paramList.value.forEach((item, index) => {
//         let param = tableData.value.find((ele) => item.paramModelId === ele.paramModelId)
//         if (param) {
//           paramList.value[index] = cloneDeep(param)
//           multipleTableRef.value!.toggleRowSelection(paramList.value[index], true)
//         } else {
//           multipleTableRef.value!.toggleRowSelection(paramList.value[index], false)
//         }
//       })
//       multipleSelection.value = cloneDeep(tableData.value)
//     })
//   })
// }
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
  //   return ElMessage.warning(t('messages.MeasurementRule_i18'))
  // }
  tableData.value = paramList.value.filter((item) =>
    multipleSelection.value.some((ele) => item.paramModelId === ele.paramModelId)
  )
  dialogVisible.value = false
}

const calcLimit = (index) => {
  const { target, tolerance } = paramList.value[index]
  if(target && tolerance){
    let minValue = subtract(target,tolerance,'-')
    let maxValue = subtract(target,tolerance,'+')
    paramList.value[index].minValue = minValue
    paramList.value[index].maxValue = maxValue
  }
}

const handleSelectionChange = (val) => {
  multipleSelection.value = val
}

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
