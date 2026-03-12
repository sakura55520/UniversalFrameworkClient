<template>
  <el-dialog v-model="dialogVisible" :title="t('messages.measdata_model_menu')" fullscreen>
    <el-table :data="tableData" :span-method="spanMethod" style="width: 100%" max-height="700px">
      <el-table-column prop="index" :label="t('messages.SiteSerialNumber_i18')" width="80" />
      <el-table-column prop="name" :label="t('messages.current_siteName')" min-width="140" />
      <el-table-column prop="code" :label="t('messages.current_siteCode')" min-width="140" />
      <el-table-column prop="paramName" :label="t('messages.ParameterName_i18')" min-width="130" />
      <el-table-column prop="shipmentDecision" :label="t('messages.ShippingJudgment_i18')" min-width="100">
        <template #default="{ row }">
          <el-switch
            v-if="row.shipmentDecision || row.shipmentDecision == 0"
            v-model="row.shipmentDecision"
            disabled
          />
        </template>
      </el-table-column>
      <el-table-column
        prop="collectionMethod"
        :label="t('messages.CollectionMethod_i18')"
        min-width="100"
        :formatter="formatCollectionMethod"
      />
      <el-table-column
        prop="samplingRule"
        :label="t('messages.SamplingRule_i18')"
        min-width="100"
        :formatter="formatParamRule"
      />
      <el-table-column prop="target" :label="t('messages.TargetValue_i18')" min-width="100" />
      <el-table-column prop="tolerance" :label="t('messages.Tolerance_i18')" min-width="100" />
      <el-table-column prop="minValue" :label="t('messages.LowerLimit_i18')" min-width="100" />
      <el-table-column prop="maxValue" :label="t('messages.UpperLimit_i18')" min-width="100" />
    </el-table>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">{{t('messages.common_cancel')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref, computed } from 'vue'
import { getSelecteDatas } from '@/utils/select'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const paramRuleMap = ref([])
const collectionMethodMap = ref([
  { label: 'EAP', value: 0 },
  { label: '人工录入', value: 1 },
])
const spanArr = ref([])
const colFields = ref(['index', 'name', 'code'])
const row = ref<any>({})
const dialogVisible = ref(false)

defineExpose({
  dialogVisible,
  row,
})

const tableData = computed(() => {
  let data = []
  let processes = row.value.mainRoute?.processes || []
  processes.forEach((item, index) => {
    let measurementParamList = item.measurementParamList || []
    if (measurementParamList.length == 0)
      data.push({
        index: index + 1,
        name: item.name,
        code: item.code,
      })
    else
      measurementParamList.forEach((ele) => {
        data.push({
          index: index + 1,
          name: item.name,
          code: item.code,
          paramName: ele.paramName,
          shipmentDecision: ele.shipmentDecision,
          collectionMethod: ele.collectionMethod,
          samplingRule: ele.samplingRule,
          target: ele.target,
          tolerance: ele.tolerance,
          minValue: ele.minValue,
          maxValue: ele.maxValue,
        })
      })
  })
  getSpanArr(data)
  return data
})

function closeDialog() {
  dialogVisible.value = false
}

const formatCollectionMethod = (row, column, val) => {
  const matched = collectionMethodMap.value.find((item) => item.value == val)
  return matched ? matched.label : val
}

const formatParamRule = (row, column, val) => {
  const matched = paramRuleMap.value.find((item) => item.value == val)
  return matched ? matched.label : val
}

const getSpanArr = (data) => {
  spanArr.value = []
  for (let i = 0; i < data.length; i++) {
    let row = i
    // let col = i % this.colCount;
    if (row === 0) {
      // i 表示行 j表示列
      for (let j = 0; j < colFields.value.length; j++) {
        spanArr.value[i * colFields.value.length + j] = {
          rowspan: 1,
          colspan: 1,
        }
      }
    } else {
      for (let j = 0; j < colFields.value.length; j++) {
        // 当前和上一次的一样
        //  合并所有列的相同数据单元格

        // 指定合并哪些列
        if (data[row][colFields.value[j]] === data[row - 1][colFields.value[j]]) {
          let beforeItem = spanArr.value[(row - 1) * colFields.value.length + j]
          spanArr.value[row * colFields.value.length + j] = {
            rowspan: 1 + beforeItem.rowspan,
            colspan: 1,
          }
          beforeItem.rowspan = 0
          beforeItem.colspan = 0
        } else {
          // rowspan 和 colspan 都为1表格此单元格不合并
          spanArr.value[row * colFields.value.length + j] = {
            rowspan: 1,
            colspan: 1,
          }
        }
      }
    }
  }
  // 对数据进行倒序
  let stack = []
  for (let i = 0; i < colFields.value.length; i++) {
    for (let j = 0; j < data.length; j++) {
      // i 表示列 j表示行
      if (j === 0) {
        if (spanArr.value[j * colFields.value.length + i].rowspan === 0) {
          stack.push(spanArr.value[j * colFields.value.length + i])
        }
      } else {
        if (spanArr.value[j * colFields.value.length + i].rowspan === 0) {
          stack.push(spanArr.value[j * colFields.value.length + i])
        } else {
          stack.push(spanArr.value[j * colFields.value.length + i])
          while (stack.length > 0) {
            let pop = stack.pop()
            let len = stack.length
            spanArr.value[(j - len) * colFields.value.length + i] = pop
          }
        }
      }
    }
  }
}

const spanMethod = ({ row, column, rowIndex, columnIndex }) => {
  if (columnIndex == 0 || columnIndex == 1 || columnIndex == 2)
    return spanArr.value[rowIndex * colFields.value.length]
  else return { rowspan: 1, colspan: 1 }
}

onMounted(() => {
  getSelecteDatas('paramRule', paramRuleMap.value)
})
</script>

<style lang="less" scoped>
.el-upload__text {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
}

.el-upload__tip {
  text-align: center;
  margin-top: 10px;
}
</style>
