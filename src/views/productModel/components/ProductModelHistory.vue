<template>
  <el-dialog
    v-model="dialogVisible"
    :title="`${t('messages.login_product')}【${row.productCode}】${t('messages.HistoryRevisionHistory_i18')}`"
    fullscreen
  >
    <el-table
      :data="tableData"
      border
      fit
      highlight-current-row
      style="width: 100%"
      max-height="700px"
    >
      <el-table-column type="index" width="50" fixed="left" />
      <el-table-column :label="t('messages.craft_productFormula_table_productCode')" prop="productCode" min-width="120" fixed="left" />
      <el-table-column :label="t('messages.materialName')" prop="productName" min-width="200" />
      <el-table-column
        :label="t('messages.materialSpecs')"
        prop="productCode"
        min-width="200"
        :show-overflow-tooltip="true"
      >
        <template #default="scope">
          <span style="cursor: pointer; color: #409eff">
            <span> {{t('messages.materialXh')}}:{{ scope.row.extra?.property?.modelNumber }} </span>
            <span> {{t('messages.SystemVersion_i18')}}:{{ scope.row.extra?.property?.orientation }} </span>
            <span> {{t('messages.current_diameter')}}:{{ scope.row.extra?.property?.diameter }} </span>
            <span> {{t('messages.warehouseQuery_stackRecords_WaferStackingCustom_ConductionType')}}1:{{ scope.row.extra?.property?.ddxh }} </span>
            <span> {{t('messages.warehouseQuery_stackRecords_WaferStackingCustom_ConductionType')}}2:{{ scope.row.extra?.property?.ddxh2 }} </span>
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="t('messages.materialVersion')" width="90" prop="materialVersion"/>
      <el-table-column :label="t('messages.productVersion_i18')" width="90">
        <template #default="scope">
          {{ scope.row.productBigCategories }}{{ scope.row.productVersion }}
        </template>
      </el-table-column>
      <el-table-column :label="t('messages.SystemVersion_i18')" prop="version" width="90" />
      <el-table-column :label="t('messages.productType')" prop="productType" width="120" />
      <el-table-column :label="t('messages.customerName')" prop="customerName" width="120" />
      <el-table-column :label="t('messages.modelConfig$productionOrder$cc_semi_mvp$routerx_router_config$name')" width="120">
        <template #default="scope">
          {{ JSON.parse(scope.row.mainRoute || '{}')?.routeName }}
        </template>
      </el-table-column>
      <el-table-column :label="t('messages.childrenProcessRoute_i18')" min-width="120">
        <template #default="scope">
          {{
            JSON.parse(scope.row.subRoute || '[]')
              ?.map((item) => item.routeName)
              .join(',')
          }}
        </template>
      </el-table-column>
      <el-table-column :label="t('messages.ViewRevisionHistory_i18')" min-width="120" fixed="right">
        <template #default="scope">
          <el-button type="primary" link @click="handleViewChange(scope.row)"
            >{{t('messages.ViewRevisionHistory_i18')}}</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">{{t('messages.common_cancel')}}</el-button>
      </div>
    </template>
  </el-dialog>
  <el-dialog
    v-model="changeDialogVisible"
    :title="`${t('messages.productVersion_i18')}【${changeRow.version}】${t('messages.RevisionRecord_i18')}`"
    fullscreen
  >
    <el-table
      :data="changeTableData"
      border
      fit
      highlight-current-row
      style="width: 100%"
      max-height="700px"
    >
      <el-table-column type="index" width="50" fixed="left" />
      <el-table-column :label="t('messages.SystemVersion_i18')" prop="version" min-width="120" />
      <el-table-column :label="t('messages.UpdateTime_i18')" prop="gmtUpdate" min-width="120" />
      <el-table-column :label="t('messages.UpdatedBy_i18')" prop="updateUser" min-width="120" />
      <el-table-column :label="t('messages.ContentModification_i18')" prop="" width="150">
        <template #default="scope">
          <el-button type="primary" link @click="handleView(scope.row)">
            <el-icon><View /></el-icon>{{t('messages.filedRole_seach')}}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="changeCloseDialog">{{t('messages.common_cancel')}}</el-button>
      </div>
    </template>
  </el-dialog>
  <ProductAndRoute ref="productAndRoute" controller="ProductModelLogController" />
</template>

<script lang="ts" setup>
import { onMounted, ref, watch } from 'vue'
import * as currencyApi from '@/api/currencyApi'
import ProductAndRoute from '@/views/dataConfig/componentConfig/template/productAndRoute.vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const row = ref<any>({})
const changeRow = ref<any>({})
const dialogVisible = ref(false)
const changeDialogVisible = ref(false)
const tableData = ref([])
const changeTableData = ref([])
const productAndRoute = ref()

defineExpose({
  dialogVisible,
  row,
})

function closeDialog() {
  dialogVisible.value = false
}

function changeCloseDialog() {
  changeDialogVisible.value = false
}

const fetchData = () => {
  currencyApi
    .currencyPost('ProductModelController/selectList', {
      'productCode.EQ': row.value.productCode,
      'materialVersion.EQ': row.value.materialVersion,
    })
    .then((res) => {
      tableData.value = res.data
    })
}

const handleViewChange = (row) => {
  changeDialogVisible.value = true
  changeRow.value = row
  currencyApi
    .currencyGet(`ProductModelLogController/getByProductId?productId=${row.id}`)
    .then((res) => {
      changeTableData.value = res.data
    })
}

const handleView = (row) => {
  productAndRoute.value.classifyId = row.classifyId
  const temp = JSON.parse(
    JSON.stringify({ ...row, productStatus: null })
  )
  if (!temp.mainRoute) {
    temp.mainRoute = {}
  }
  if (!temp.subRoute) {
    temp.subRoute = []
  }
  if (!temp.extra) {
    temp.extra = {}
  }
  if (typeof temp.mainRoute === 'string') {
    temp.mainRoute = JSON.parse(temp.mainRoute || '{}')
  }
  if (typeof temp.subRoute === 'string') {
    temp.subRoute = JSON.parse(temp.subRoute || '[]')
  }
  productAndRoute.value.dialogVisible = true
  productAndRoute.value.giveFormData(temp)
  productAndRoute.value.ruleData = row.extra ? row.extra.ruleId : ''
  productAndRoute.value.dialogStatus = 'view'
}

onMounted(() => {})

watch(
  () => dialogVisible.value,
  (val) => {
    if (val) {
      fetchData()
    }
  }
)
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
