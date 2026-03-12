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
        <div class="titleStyle">{{t('messages.current_baseInfo')}}</div>
        <el-form ref="ruleFormRef" :model="formData" :rules="rules" label-width="auto" :inline="true" label-position="top">
          <el-form-item :label="t('messages.craft_weightMatchingPlan_dialog_ruleName')" prop="ruleName">
            <el-input v-model="formData.ruleName" class="inputStyle" />
          </el-form-item>
          <el-form-item :label="t('messages.current_description')" prop="description">
            <el-input v-model="formData.description" class="inputStyle" />
          </el-form-item>
          <el-form-item :label="t('messages.WorkOrderType_i18')" prop="workOrderType">
            <el-select v-model="formData.workOrderType" filterable class="inputStyle">
              <el-option v-for="item in workOrderTypeMap" :key="item.id" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item :label="t('messages.productNo')" prop="productCode">
            <el-select-v2 v-model="formData.productCode" filterable class="inputStyle" :key="productCodeMap.length" :options="productCodeMap" :props="{ label: 'label', value: 'materialNo',}">
              <!-- <el-option v-for="item in productCodeMap" :key="item.id" :label="item.materialNo" :value="item.materialNo" /> -->
            </el-select-v2>
          </el-form-item>
        </el-form>
        <div class="titleStyle">{{t('messages.WorkReportConfig_i18')}}</div>
        <div class="stationPointConf">
          <div class="headOperate">
            <div style="font-size: 16px">{{t('messages.siteConfig_menu')}}</div>
            <el-button type="primary" @click="addPoint">
              <el-icon><Plus /></el-icon>
              {{t('messages.AddStation_i18')}}
            </el-button>
          </div>
          <el-table :data="formData.reportRuleSiteList" style="width: 100%">
            <el-table-column prop="date" :label="t('messages.WorkReportStation_i18')" min-width="180">
              <template #default="scope">
                <el-select filterable v-model="scope.row.reportSiteName" :loading="reportSiteMap.length === 0" @change="e => getReportSiteCode(e, scope.row)">
                  <el-option v-for="item in reportSiteMap" :key="item.id" :label="item.name" :value="item.name" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="date" :label="t('messages.StartingStation_i18')" min-width="180">
              <template #default="scope">
                <el-select filterable v-model="scope.row.startSite" :loading="reportSiteMap.length === 0" @change="getStartSite(scope.row.startSite, scope.row)">
                  <el-option v-for="item in reportSiteMap" :disabled="item.code > scope.row.reportSiteCode" :key="item.id" :label="item.name" :value="item.name" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="date" :label="t('messages.WorkReportMode_i18')" min-width="180">
              <template #default="scope">
                <el-select v-model="scope.row.reportMode">
                  <el-option v-for="item in reportModeMap" :key="item.id" :label="item.label" :value="item.value" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="date" :label="t('messages.ExecutionFrequency_i18')" min-width="180">
              <template #default="scope">
                <el-select v-model="scope.row.executeFrequency" v-if="scope.row.reportMode === 2">
                  <el-option :label="t('messages.Everyday_i18')" value="每日" />
                  <el-option :label="t('messages.Monthly_i18')" value="每月" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="date" :label="t('messages.ExecutionTime_i18')" min-width="180">
              <template #default="scope">
                <el-time-picker
                  v-if="scope.row.executeFrequency === '每日' && scope.row.reportMode === 2"
                  v-model="scope.row.executeTime"
                  style="width: 100%"
                  value-format="HH:mm:ss"
                />
              </template>
            </el-table-column>
            <!-- <el-table-column prop="date" :label="t('messages.WorkReportDimension_i18')" min-width="180">
              <template #default="scope">
                <el-select v-model="scope.row.reportDimension" >
                  <el-option v-for="item in reportDimensionMap" :key="item.id" :label="item.label" :value="item.value" />
                </el-select>
              </template>
            </el-table-column> -->
            <el-table-column prop="date" :label="t('messages.ContentConfig_i18')" min-width="90">
              <template #default="scope">
                <el-tag type="primary" @click="showInnerContext(scope.row)">
                  <el-icon><Setting /></el-icon>
                  {{t('messages.Allocation_i18')}}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="date" :label="t('messages.ObtainWorkHour_i18')" min-width="180">
              <template #default="scope">
                <el-select v-model="scope.row.workTimeMode" >
                  <el-option v-for="item in workTimeModeMap" :key="item.id" :label="item.label" :value="item.value" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="date" :label="t('messages.current__operate')" width="90" fixed="right">
              <template #default="scope">
                <el-button link type="danger" size="small" @click="deleteItem(scope.row, scope.$index)">
                  {{t('messages.common_delete')}}
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="titleStyle">{{t('messages.AdvancedOption_i18')}}</div>
        <div class="checkboxGroup">
          <!-- <el-checkbox v-model="formData.autoSubmit" :true-value="1" :false-value="0" class="itemContain">
            <div class="itemTitle" style="color:#606266;">{{t('messages.AutomaticSubmission_i18')}}</div>
            <div class="itemDesc">{{t('messages.ReportWorkRule_i18')}}</div>
          </el-checkbox> -->
          <el-checkbox v-model="formData.enableDataValidation" :true-value="1" :false-value="0" class="itemContain">
            <div class="itemTitle" style="color:#606266;">{{t('messages.EnableDataValidation_i18')}}</div>
            <div class="itemDesc">{{t('messages.ReportWorkRule1_i18')}}</div>
          </el-checkbox>
          <el-checkbox v-model="formData.retryOnError" :true-value="1" :false-value="0" class="itemContain">
            <div class="itemTitle" style="color:#606266;">{{t('messages.RetryException_i18')}}</div>
            <div class="itemDesc">{{t('messages.ReportWorkRule2_i18')}}</div>
          </el-checkbox>
          <div class="itemContain itemPosition" v-if="formData.retryOnError">
            <div class="itemTitle" style="color:#606266;">{{t('messages.RetryCount_i18')}}</div>
            <div class="itemDesc">
            <el-input-number v-model="formData.retryOnErrorNumber" :min="0" :step="1" step-strictly :controls="false" />
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeDialog">{{t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="submitData(ruleFormRef)">{{t('messages.common_confirm')}}</el-button>
        </div>
      </template>
    </el-dialog>
    <InnerContextConf
      v-model="innerContextVisible"
      v-model:contentIds="propContentIds"
      :sourceData="sourceData"
      @updateContentIds="updateContentIds"
      :contentTypeMap="contentTypeMap"
      :operationTypeMap="operationTypeMap"
    />
  </div>

</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
import InnerContextConf from '../reportWorkComponent/InnerContextConf.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const emit = defineEmits(['getList'])
const defaultTableItem = {
  ruleId: null,
  // reportSite: null,
  productCode:-1,
  workOrderType:-1,
  reportSiteCode: null,
  reportSiteName: null,
  startSite: null,
  reportMode: null,
  executeFrequency: null,
  executeTime: null,
  reportDimension: null,
  workTimeMode: null,
  autoSubmit: 0,
  enableDataValidation: 1,
  retryOnError: 1,
  retryOnErrorNumber: 3,
  reportRuleSiteList: [],
  contentIds: [],
}
const formData = ref(JSON.parse(JSON.stringify(defaultTableItem)))
const dialogStatus = ref('create')
const innerContextVisible = ref(false)
const workOrderTypeMap = ref([])
const productCodeMap = ref([])
const reportSiteMap = ref([])
const reportModeMap = ref([])
const reportDimensionMap = ref([])
const workTimeModeMap = ref([])
const contentTypeMap = ref([])
const operationTypeMap = ref([])
const ruleFormRef = ref(null)
const contentIds = ref([])
const sourceData = ref({
  contentIds: []
})
const propContentIds = ref([])
const rules = ref({
  ruleName: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  workOrderType: [{ required: true, message: t('messages.current_required'), trigger: 'change' }],
  productCode: [{ required: true, message: t('messages.current_required'), trigger: 'change' }],
})
onMounted(() => {
  getSelecteDatas('workOrderType', workOrderTypeMap.value)
  getSelecteDatas('reportMode', reportModeMap.value)
  getSelecteDatas('reportDimension', reportDimensionMap.value)
  getSelecteDatas('workTimeMode', workTimeModeMap.value)
  getSelecteDatas('reportRuleSiteContenContentType', contentTypeMap.value)
  getSelecteDatas('reportRuleSiteContentOperationType', operationTypeMap.value)
  getProductCode()
  getStationPoint()
  getInnerContextConf()
})
const title = computed(() => {
  switch (dialogStatus.value) {
    case 'create':
      return t('messages.common_add')
    case 'edit':
      return t('messages.edit')
    case 'detail':
      return t('messages.common_detail')
    default:
      return t('messages.common_detail')
  }
})
const dialogVisible = ref(false)
const showInnerContext = (row) => {
  sourceData.value = row
  propContentIds.value = row.contentIds || []
  innerContextVisible.value = true
}
const updateContentIds = (val) => {
  sourceData.value.contentIds = val
}
const submitData = async (formEl) => {
  // if (!formEl) return
  // await formEl.validate((valid, fields) => {
  //   if (valid) {
      let url = ''
      if(formData.value.id){
        url = '/ReportRuleController/update'
      } else {
        url = '/ReportRuleController/save'
      }

      currencyApi.currencyPost(url, formData.value).then(res => {
        if (res.code === 200) {
          closeDialog()
        }
      })
  //   } else {
  //     console.log('error submit!', fields)
  //   }
  // })
}
const closeDialog = () => {
  emit('getList')
  formData.value = JSON.parse(JSON.stringify(defaultTableItem))
  dialogVisible.value = false
}
const addPoint = () => {
  const data = JSON.parse(JSON.stringify(defaultTableItem))
  data.contentIds = contentIds.value
  if(!formData.value.reportRuleSiteList){
    formData.value.reportRuleSiteList = [{...data}]
  }else{
    formData.value.reportRuleSiteList.push({...data})
  }
}
const getProductCode = () => {
  currencyApi.currencyPost('GeneralController/selectList?pageKey=productmodel', {pageKey: 'productmodel'}).then(res => {
    res.data.forEach(element => {
      element.label = element.materialNo
    });
    productCodeMap.value = res.data
    productCodeMap.value.unshift({materialNo: -1, label:'全部'})
  })
}
const getInnerContextConf = () => {
  currencyApi.currencyPost('/GeneralController/selectList?pageKey=158a9c88', {}).then(res => {
    if (res.code === 200) {
      contentIds.value = res.data.map(i => i.id)
    }
  })
}
const getStationPoint = () => {
  currencyApi.currencyGet('routerx/v2/process/list', {}).then(res => {
    reportSiteMap.value = res.data
  })
}
const getReportSiteCode = (val, row) => {
  const temp = reportSiteMap.value.find(item => item.name === val)
  if(temp) {
    row.reportSiteCode = temp.code
  }
  row.startSite = undefined
  row.startSiteCode = undefined
}
const getStartSite = (val, row) => {
  const temp = reportSiteMap.value.find(item => item.name === val)
  if(temp) {
    row.startSiteCode = temp.code
  }
}
const deleteItem = (item, index) => {
  formData.value.reportRuleSiteList.splice(index, 1)
}
defineExpose({
  dialogVisible,
  formData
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
