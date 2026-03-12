<template>
  <el-table :data="computedTableData" style="width: 100%" max-height="400px">
    <el-table-column type="index" min-width="40"/>
    <el-table-column prop="name" :label="t('messages.current_site')" min-width="100" />
    <el-table-column prop="code" :label="t('messages.current_siteCode')" min-width="100"/>
    <el-table-column prop="version" :label="t('messages.current_version')" width="60"/>
    <el-table-column :label="t('messages.TargetSite_i18')" min-width="110px">
      <template #default="scope">
        <el-select v-model="scope.row.targetProcessModel" style="min-width: 100px;" placeholder="请选择"
        @visible-change="(visible) => getNewSiteInfo(visible, scope.$index)">
          <el-option
            v-for="item in (!!scope.row.targetProcess && Array.isArray(scope.row.targetProcess) && scope.row.targetProcess.length > 0 ? siteList.filter(site => scope.row.targetProcess.includes(site.code)) : [])"
            :key="item.id"
            :label="item.name"
            :value="item.code"
          />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column prop="productEqpGroupList" :label="t('messages.eqpGroup_dir')" min-width="110px">
      <template #default="scope">
        <el-select
          v-model="scope.row.productEqpGroupList"
          multiple
          style="min-width: 100px;"
          :multiple-limit="1"
          :placeholder="t('messages.current_select_placeholder')"
          @change="handleEquipmentGroupChange(scope.$index)"
          @visible-change="(visible) => getNewSiteInfo(visible, scope.$index)">
          <el-option
            v-for="item in (scope.row.equipmentGroupList || [])"
            :key="item.id"
            :label="item.equipmentGroupName"
            :value="item"
          />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column prop="recipe" :label="t('messages.modelConfig$ProductModel$cc_semi_mvp$product_model$recipe')">
      <template #default="scope">
        <el-select
          v-model="scope.row.recipe"
          :placeholder="t('messages.current_select_placeholder')"
          value-key="code"
          @visible-change="(visible) => handleRecipeVisibleChange(visible, scope.$index)"
        >
          <el-option
            v-for="(item, index) in !isEmpty(scope.row.selectRecipeList)
              ? scope.row.selectRecipeList
              : scope.row.recipe && scope.row.recipe.code
              ? [scope.row.recipe]
              : []"
            :key="index"
            :label="item.name"
            :value="item"
          />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column prop="measurementParamList" :label="t('messages.MeasurementParameterEntry_i18')">
      <template #default="scope">
        <MeasurementParameter
          v-model="scope.row.measurementParamList"
          :mainRow="scope.row"
          :paramRuleMap="paramRuleMap"
          :measurementDataGroupList="scope.row.measurementDataGroupList"
        />
      </template>
    </el-table-column>
    <el-table-column prop="processParamList" :label="t('messages.ProcessParameterInput_i18')">
      <template #default="scope">
        <ProcessParameter
          v-model="scope.row.processParamList"
          :mainRow="scope.row"
          :paramRuleMap="paramRuleMap"
          :processDataGroupList="scope.row.processDataGroupList"
        />
      </template>
    </el-table-column>
    <el-table-column prop="spcParamList" :label="`SPC${t('messages.Regulation_i18')}`">
      <template #default="scope">
        <SpcParameter
          v-model="scope.row.spcParamList"
          :originalParamList="scope.row.measurementParamList"
          :paramRuleMap="spcParamRuleMap"
          :dialogStatus="dialogStatus"
        />
      </template>
    </el-table-column>
    <!-- <el-table-column prop="FDCParamList" :label="`FDC${t('messages.Regulation_i18')}`">
      <template #default="scope">
        <el-button type="primary" size="mini" disabled>{{`FDC${t('messages.Regulation_i18')}`}}</el-button>
        <SpcParameter
          v-model="scope.row.fdcParamList"
          :originalParamList="scope.row.processParamList"
          :paramRuleMap="paramRuleMap"
        />
      </template>
    </el-table-column> -->
    <el-table-column prop="address" :label="t('messages.SiteRemark_i18')" width="90px">
      <template #default="scope">
        <RemarkList v-model="scope.row.remarkList" :dialogStatus="dialogStatus" />
      </template>
    </el-table-column>
    <el-table-column prop="address" :label="t('messages.SubpathConfig_i18')" v-if="type !== 'site'" width="100px">
      <template #default="scope">
        <SubRouteConfig :siteList="siteList" :processInfo="props.processInfo" v-model="scope.row.subRoute" :dialogStatus="dialogStatus" :siteName="scope.row.name" :processeId="scope.row.id" :samplingRuleMap="samplingRuleMap" :subRouteTypeList="subRouteTypeList"/>
      </template>
    </el-table-column>
    <el-table-column prop="address" :label="t('messages.AccumulateBatchQuantity_i18')" width="130px">
      <template #default="scope">
        <RuleConfig :row="scope.row"></RuleConfig>
      </template>
    </el-table-column>
  </el-table>
</template>

<script lang="ts" setup>
import MeasurementParameter from './measurementParameter.vue'
import ProcessParameter from './ProcessParameter.vue'
import SpcParameter from './SpcParameter.vue'
import RemarkList from './RemarkList.vue'
import RuleConfig from './RuleConfig.vue'
import SubRouteConfig from './SubRouteConfig.vue'
import { computed, onMounted, reactive, ref } from 'vue'
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'
import { isEmpty } from 'lodash-es'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
// const tableData = ref([{}, {}])
const props = defineProps({
  tableData: {
    type: Array,
    required: true,
  },
  dialogStatus: {
    type: String,
  },
  type: {
    type: String,
  },
  processInfo: {
    type: Array,
    required: true,
  },
})
const computedTableData = computed(() => {
  return props.tableData
})

const unitMap = ref([])
const paramRuleMap = ref([])
const siteList = ref([])
const spcParamRuleMap = ref([])
const subRouteTypeList = ref([])
const samplingRuleMap = ref([])
onMounted(async () => {
  await getSelecteDatas('unit', unitMap.value)
  await getSelecteDatas('paramRule', paramRuleMap.value)
  await getSelecteDatas('spcParamRule', spcParamRuleMap.value)
  await getSelecteDatas('subRouteType', subRouteTypeList.value)
  await getSelecteDatas('samplingRule', samplingRuleMap.value)
  await currencyApi.currencyGet('routerx/v2/process/list').then((res) => {
    siteList.value = res.data || []
  })
})

const handleEquipmentGroupChange = (index) => {
  computedTableData.value[index].recipe = null
}
const getNewSiteInfo = (visible, index) => {
  if (!visible) return
  if(!computedTableData.value[index].newSite){
    currencyApi.currencyGet('routerx/v2/process/get',{id:computedTableData.value[index].id}).then((res) => {
      computedTableData.value[index].targetProcess = res.data.targetProcess
      computedTableData.value[index].equipmentGroupList = res.data.equipmentGroupList
      computedTableData.value[index].newSite = true
    })
  }
}

const handleRecipeVisibleChange = (visible, index) => {
  if (!visible) return
  let val = computedTableData.value[index].productEqpGroupList
  if (isEmpty(val)) computedTableData.value[index].selectRecipeList = []
  else
    currencyApi
      .currencyGet(`/XRecipeController/getRecipeByEquipmentGroupId?equipmentGroupId=${val[0].id}`)
      .then((res) => {
        computedTableData.value[index].selectRecipeList = res.data
      })
}
</script>

<style lang="less" scoped></style>
