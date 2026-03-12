<template>
  <!-- c0e602a0 -->
  <div>
    <el-dialog
      v-model="dialogVisible"
      :title="title"
      width="1200"
      :before-close="closeDialog"
    >
      <div class="content">
        <div class="titleStyle">{{t('messages.basicInfo')}}</div>
        <!-- <el-form ref="ruleFormRef" :model="formData" :rules="rules" label-width="auto" :inline="true" label-position="top">
          <el-form-item :label="$t('messages.RuleName_i18')" prop="ruleName">
            <el-input v-model="formData.ruleName" class="inputStyle" />
          </el-form-item>
          <el-form-item :label="$t('messages.current_description')" prop="description">
            <el-input v-model="formData.description" class="inputStyle" />
          </el-form-item>
          <el-form-item label="工单类型" prop="workOrderType">
            <el-select v-model="formData.workOrderType" filterable class="inputStyle">
              <el-option v-for="item in workOrderTypeMap" :key="item.id" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('messages.productNo')" prop="productCode">
            <el-select v-model="formData.productCode" filterable class="inputStyle">
              <el-option v-for="item in productCodeMap" :key="item.id" :label="item.materialNo" :value="item.materialNo" />
            </el-select>
          </el-form-item>
        </el-form> -->
        <el-descriptions>
          <el-descriptions-item :label="`${t('messages.WorkReportingStation_i18')}:`">{{formData.reportSite}}</el-descriptions-item>
          <el-descriptions-item :label="`${t('messages.print_batchNo')}:`">{{formData.batchNumber}}</el-descriptions-item>
          <el-descriptions-item :label="`${t('messages.productNo')}:`">{{formData.productCode}}</el-descriptions-item>
          <el-descriptions-item :label="`${t('messages.materialName')}:`">{{formData.productName}}</el-descriptions-item>
          <el-descriptions-item :label="`${t('messages.orderCode')}:`">{{formData.workOrderNo}}</el-descriptions-item>
          <el-descriptions-item :label="`${t('messages.current_status')}:`">
            <el-tag size="small">{{formateStatus(formData.status)}}</el-tag>
          </el-descriptions-item>
        </el-descriptions>
        <div class="titleStyle">{{t('messages.DetailWorkingHour_i18')}}<span class="titleDetailInfo">({{t('messages.total')}}:{{totalWorkHour}}{{t('messages.Hour_i18')}})</span></div>
        <div class="stationPointConf">
          <el-table :data="formData.reportWorkHourDetailList" border style="width: 100%">
            <el-table-column prop="batchNo" :label="t('messages.print_batchNo')" min-width="180" />
            <el-table-column prop="startTime" :label="t('messages.startTime')" min-width="180" />
            <el-table-column prop="endTime" :label="t('messages.endTime')" min-width="180" />
            <el-table-column prop="workHours" :label="t('messages.workingHour_i18')" min-width="100" />
            <el-table-column prop="workType" :label="t('messages.TypeWorkingHour_i18')" min-width="180" />
            <el-table-column prop="updateUser" :label="t('messages.operator')" min-width="180" />
            <el-table-column prop="remark" :label="t('messages.current_notes')" min-width="180" />
          </el-table>
        </div>
        <div class="titleStyle">{{t('messages.MaterialConsumptionDetails_i18')}}<span class="titleDetailInfo">({{t('messages.TotalCost_i18')}}:￥{{totalCost}}{{t('messages.Yuan_i18')}})</span></div>
        <div class="stationPointConf">
          <el-table :data="formData.reportMaterialConsumeDetailList" border style="width: 100%">
            <el-table-column prop="batchNo" :label="t('messages.print_batchNo')" min-width="180" />
            <el-table-column prop="materialCode" :label="t('messages.current_materialCode')" min-width="180" />
            <el-table-column prop="materialName" :label="t('messages.materialName')" min-width="180" />
            <el-table-column prop="actualQty" :label="t('messages.inventoryTransactions_actualQty')" min-width="100" />
            <el-table-column prop="unit" :label="t('messages.unit')" min-width="180" />
            <el-table-column prop="lossQty" :label="t('messages.NumberLosse_i18')" min-width="180" />
            <el-table-column prop="updateUser" :label="t('messages.operator')" min-width="180" />
            <el-table-column prop="reportTime" :label="t('messages.MaterialReportingTime_i18')" min-width="180" />
          </el-table>
        </div>
        <div class="titleStyle">{{t('messages.OutputDetail_i18')}}</div>
        <div class="stationPointConf">
          <el-table :data="formData.reportOutputDetailList" border style="width: 100%">
            <el-table-column prop="batchNo" :label="t('messages.print_batchNo')" min-width="180" />
            <el-table-column prop="qualifiedQty" :label="t('messages.NumberQualifiedProducts_i18')" min-width="180" />
            <el-table-column prop="unqualifiedQty" :label="t('messages.NumberNonconformingProduct_i18')" min-width="180" />
            <el-table-column prop="lossQty" :label="t('messages.NumberLosse_i18')" min-width="180" />
          </el-table>
        </div>
      </div>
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
import { computed, onMounted, ref } from 'vue'
import { getSelecteDatas } from '@/utils/select'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const emit = defineEmits(['getList'])
const dialogVisible = ref(false)
const formData = ref({})
const statusMap = ref([])
const totalWorkHour = ref(0)
const totalCost = ref(0)
onMounted(() => {
  getSelecteDatas('reportWorkStatus', statusMap.value)
})
const title = computed(() => {
  return t('messages.common_detail')
})
const closeDialog = () => {
  emit('getList')
  dialogVisible.value = false
}
const formateStatus = (status) => {
  const temp = statusMap.value.find(item => item.value == status)
  return temp? temp.label : status
}
defineExpose({
  dialogVisible,
  formData,
  totalWorkHour,
  totalCost
})
</script>

<style lang="less" scoped>
.content {
  padding: 10px;
  .titleStyle {
    font-size: 20px;
    margin: 16px 0 16px -10px;
    display: flex;
    align-items: center;
    &::before {
      content: "";
      display: inline-block;
      width: 4px;
      height: 20px;
      border-radius: 2px;
      background: #409eff;
      margin-right: 4px;
    }
    .titleDetailInfo{
      font-size: 14px;
      color: rgb(165, 165, 165);
    }
  }
  .inputStyle{
    width: 550px;
  }
  .stationPointConf{
    width: 100%;
    border-radius: 5px;
    border: 1px solid rgb(221, 221, 221);
    background: #f5f7fa;
    .headOperate{
      width: 100%;
      padding: 10px;
      display: flex;
      justify-content: space-between;
    }
  }
  .checkboxGroup{
    width: 100%;
    .itemContain {
      height: 100px;
      border: 1px solid #ccc;
      border-radius: 5px;
      padding: 10px;
      width: 360px;
      margin-bottom: 10px;
      .itemTitle {
        font-size: 16px;
        font-weight: bold;
        margin-bottom: 10px;
      }
      .itemDesc {
        font-size: 14px;
        color: #666;
      }

    }
    .itemPosition{
      display: flex;
      flex-direction: column;
      &>.itemTitle {
        font-weight: normal;
      }
    }
  }
}
</style>
