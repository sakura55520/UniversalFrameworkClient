<template>
  <div class="admin_wrapper componentConfig">
    <el-form ref="formRef" :model="searchForm" :inline="true" @keyup.native.enter="searchRows">
      <div class="search-header-style" style="display: flex; flex-wrap: wrap">
        <el-form-item :label="$t('messages.craft_productFormula_table_productCode')" prop="code">
          <el-input v-model="searchForm['code']" style="width: 200px" clearable />
        </el-form-item>
        <el-form-item :label="$t('messages.processPath_name')" prop="routeName">
          <el-select v-model="searchForm['routeName']" style="width: 300px" clearable filterable>
            <el-option
              v-for="(item, index) in processList"
              :key="index"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.approvalStatus')" prop="productStatus">
          <el-select
            v-model="searchForm['productStatus']"
            style="width: 150px"
            clearable
            filterable
          >
            <el-option
              v-for="(item, index) in productStatusList"
              :key="index"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item class="form-seach-button">
          <el-button type="primary" @click="searchRows">
            <el-icon><Search></Search></el-icon>
            {{ $t('messages.current_search') }}</el-button
          >
          <el-button @click="clearData">
            <el-icon><RefreshLeft></RefreshLeft></el-icon>
            {{ $t('messages.current_clear') }}</el-button
          >
          <!-- <upload-excel
            :buttonText="$t('messages.commom_upload')"
            :action="getUploadUrl()"
            :callback="searchRows"
            style="margin-left: 10px"
          /> -->
        </el-form-item>
      </div>
    </el-form>
    <div class="admin-table-wrap" style="height: calc(100% - 50px); overflow: hidden">
      <div class="table_body">
        <CurrencyTree
          style="width: 350px; margin-right: 10px"
          @node-click="searchRows"
          type="6"
          v-model="classifyId"
          @updateSelectId="updateSelectId"
          ref="CurrencyTree"
        />
        <div class="right_table">
          <div class="btn-wrap">
            <div style="margin-bottom: 8px">
              <el-button
                v-permission="'productModel_create_button'"
                type="primary"
                @click="handleCreate"
              >
                <el-icon><Plus></Plus></el-icon>
                {{ $t('messages.current_create') }}</el-button
              >
            </div>
          </div>
          <el-table
            :data="tableList"
            ref="commonTableRef"
            :height="tableHeight ? tableHeight - 260 : undefined"
            border
            fit
            highlight-current-row
            class="admin_table"
            style="width: 100%"
            row-key="id"
            @row-click="mainRowClick"
            @selection-change="handleSelectionChange"
            :row-style="rowStyle"
            :cell-style="cellStyle"
            show-overflow-tooltip
          >
            <el-table-column type="index" width="55" fixed="left" />
            <el-table-column :label="$t('messages.craft_productFormula_table_productCode')" prop="productCode" width="100" fixed="left" />
            <el-table-column :label="$t('messages.current_productName')" prop="productName" min-width="160" />
            <el-table-column :label="$t('messages.materialSpecs')" prop="productCode" width="100">
              <template v-slot="scope">
                <span
                  @click="handleViewProductSpec(scope.row)"
                  style="cursor: pointer; color: #409eff"
                >
                {{ $t('messages.Specifications_i18') }}
                  <!-- <span v-if="scope.row.extra?.property?.modelNumber"> {{$t('messages.materialXh')}}:{{ scope.row.extra?.property?.modelNumber }} </span>
                  <span v-if="scope.row.extra?.property?.orientation"> {{$t('messages.OrientationCrystal_i18')}}:{{ scope.row.extra?.property?.orientation }} </span>
                  <span v-if="scope.row.extra?.property?.diameter"> {{$t('messages.current_diameter')}}:{{ scope.row.extra?.property?.diameter }} </span>
                  <span v-if="scope.row.extra?.property?.ddxh"> {{$t('messages.warehouseQuery_stackRecords_WaferStackingCustom_ConductionType')}}1:{{ scope.row.extra?.property?.ddxh }} </span>
                  <span v-if="scope.row.extra?.property?.ddxh2"> {{$t('messages.warehouseQuery_stackRecords_WaferStackingCustom_ConductionType')}}2:{{ scope.row.extra?.property?.ddxh2 }} </span> -->
                </span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('messages.productVersion_i18')" width="120">
              <template v-slot="scope">
                {{ scope.row.productBigCategories }}{{ scope.row.productVersion }}
              </template>
            </el-table-column>
            <el-table-column :label="$t('messages.materialVersion')" prop="materialVersion" width="100"/>
            <el-table-column :label="$t('messages.productType')" prop="productType" width="120" />
            <el-table-column :label="$t('messages.approvalStatus')" width="120">
              <template v-slot="scope">
                <el-tag v-if="scope.row.productStatus == 0" type="warning">{{$t('messages.Draft_i18')}}</el-tag>
                <el-tag v-if="scope.row.productStatus == 1" type="info">{{$t('messages.PendingReview_i18')}}</el-tag>
                <el-tag v-if="scope.row.productStatus == 2" type="success">{{$t('messages.Activate_i18')}}</el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="$t('messages.customerName')" prop="customerName" width="120" />
            <el-table-column :label="$t('messages.MainProcessPath_i18')" prop="mainRoute.routeName" width="120" />
            <el-table-column
              :label="$t('messages.current__operate')"
              :show-overflow-tooltip="false"
              min-width="340"
              fixed="right"
            >
              <template v-slot="scope">
                <div>
                  <el-button
                    v-permission="'productModel_updateData_button'"
                    class="table-rowBtn table-delBtn"
                    type="primary"
                    link
                    @click="handleUpdate(scope.row, 'updateData')"
                    >{{ $t('messages.edit') }}</el-button
                  >
                  <el-button
                    v-permission="'productModel_previewFile_button'"
                    class="table-rowBtn table-delBtn"
                    type="primary"
                    link
                    @click="handlePreviewFileClick(scope.row)"
                    >{{ $t('messages.pageConfig_preview') }}</el-button
                  >
                  <el-button
                    v-permission="'productModel_uploadFile_button'"
                    class="table-rowBtn table-delBtn"
                    type="primary"
                    link
                    @click="handleUploadFileClick(scope.row)"
                    >{{ $t('messages.UploadFile_i18') }}</el-button
                  >
                  <el-button
                    class="table-rowBtn table-delBtn"
                    type="primary"
                    link
                    @click="handleViewMeasureParam(scope.row)"
                    >{{ $t('messages.ViewMeasurementParameters_i18') }}</el-button
                  >
                  <el-button
                    v-permission="'productModel_approval_button'"
                    v-if="scope.row.productStatus == 0"
                    class="table-rowBtn table-delBtn"
                    type="primary"
                    link
                    @click="handleApproval(scope.row)"
                    >{{ $t('messages.SubmitApproval_i18') }}</el-button
                  >
                </div>
                <div>
                  <el-button
                    v-permission="'productModel_warehousConfig_button'"
                    class="table-rowBtn table-delBtn"
                    type="primary"
                    link
                    v-if="monitorId && monitorId !== classifyId"
                    @click="handleWarehousConfig(scope.row)"
                    >{{ $t('messages.InventoryApprovalConfiguration_i18') }}</el-button
                  >
                  <el-button
                    class="table-rowBtn table-delBtn"
                    type="primary"
                    link
                    @click="handleViewHistory(scope.row)"
                    >{{ $t('messages.History_i18') }}</el-button
                  >
                  <el-button
                    v-permission="'productModel_experimental_button'"
                    class="table-rowBtn table-delBtn"
                    link
                    type="primary"
                    v-if="monitorId && monitorId != classifyId"
                    @click="experimentalConfig(scope.row)">
                    {{$t('messages.experimentalDeviationConfig_i18')}}
                  </el-button>
                  <el-button
                    v-permission="'productModel_create_button'"
                    class="table-rowBtn table-delBtn"
                    link
                    type="primary"
                    @click="handleUpdate(scope.row, 'copy')"
                  >
                    {{$t('messages.copy')}}
                  </el-button>
                  <el-button
                    v-permission="'productModel_update_button'"
                    class="table-rowBtn table-delBtn"
                    link
                    type="primary"
                    @click="handleUpdate(scope.row, 'update')"
                  >
                    <el-icon><Edit></Edit></el-icon>
                  </el-button>
                  <el-button
                    v-permission="'productModel_delete_button'"
                    class="table-rowBtn table-delBtn"
                    link
                    type="primary"
                    @click="handleDelete(scope.row)"
                  >
                    <el-icon><Delete></Delete></el-icon>
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            :total="total"
            :current-page="currentPage"
            :page-sizes="[10, 20, 30, 40]"
            :page-size="pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            class="admin_pagination"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
    <ProductAndRoute ref="productAndRoute" @getList="fetchData" audit />
    <PreviewFile ref="previewFile" @getList="fetchData" />
    <UploadFile ref="uploadFile" @getList="fetchData" audit :uploadType="uploadType" />
    <ViewMeasureParam ref="viewMeasureParam" @getList="fetchData" />
    <WarehousConfig ref="warehousConfig" @getList="fetchData" :monitorId="monitorId"/>
    <ProductModelHistory ref="productModelHistory" @getList="fetchData" />
    <ProductSpec ref="productSpec" @getList="fetchData" />
    <ExperimentalDeviationConfig ref="experimentalConfig"></ExperimentalDeviationConfig>
    <el-dialog v-model="previewDialogVisible" :title="$t('messages.SelectPreviewFileType_i18')" width="400px">
      <el-radio-group v-model="previewType" class="radio-group">
        <div v-permission="'productModel_previewCpFile_button'">
          <el-radio value="cp">CP</el-radio>
        </div>
        <div v-permission="'productModel_previewSpecFile_button'">
          <el-radio value="spec">SPEC</el-radio>
        </div>
      </el-radio-group>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="previewDialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="handlePreviewFile">{{ $t('messages.common_confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog v-model="uploadDialogVisible" :title="$t('messages.SelectTypeFileUpload_i18')" width="400px">
      <el-radio-group v-model="uploadType" class="radio-group">
        <div v-permission="'productModel_uploadCpFile_button'">
          <el-radio value="cp">CP</el-radio>
        </div>
        <div v-permission="'productModel_uploadSpecFile_button'">
          <el-radio value="spec">SPEC</el-radio>
        </div>
      </el-radio-group>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="uploadDialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="handleUploadFile">{{ $t('messages.common_confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import * as Api from '@/api/dataConfig/currencyApi'
import * as currencyApi from '@/api/currencyApi'
import CurrencyTree from '@/components/selectTree/newTree'
import UploadExcel from '@/components/File/UploadExcel'
import ProductAndRoute from '@/views/dataConfig/componentConfig/template/productAndRoute.vue'
import PreviewFile from '@/views/dataConfig/componentConfig/template/PreviewFile'
import UploadFile from '@/views/dataConfig/componentConfig/template/UploadFile'
import ViewMeasureParam from './components/ViewMeasureParam.vue'
import WarehousConfig from './components/WarehousConfig.vue'
import ProductModelHistory from './components/ProductModelHistory.vue'
import ProductSpec from './components/ProductSpec.vue'
import ExperimentalDeviationConfig from './components/experimentalDeviationConfig.vue'
import { getSelecteDatas } from '@/utils/select'

export default {
  components: {
    CurrencyTree,
    UploadExcel,
    ProductAndRoute,
    PreviewFile,
    UploadFile,
    ViewMeasureParam,
    WarehousConfig,
    ProductModelHistory,
    ProductSpec,
    ExperimentalDeviationConfig,
  },
  data() {
    return {
      tableHeight: 0,
      searchForm: {},
      processList: [],
      tableList: [],
      monitorIdList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      classifyId: '',
      productStatusList: [
        { label: this.$t('messages.Draft_i18'), value: 0 },
        { label: this.$t('messages.PendingReview_i18'), value: 1 },
        { label: this.$t('messages.Activate_i18'), value: 2 },
      ],
      previewDialogVisible: false,
      uploadDialogVisible: false,
      previewType: null,
      uploadType: null,
      selectedRow: null,
    }
  },
  methods: {
    async getProcessList() {
      let res = await currencyApi.currencyGet('/routerx/v2/route/list')
      this.processList = res.data
    },
    searchRows() {
      this.currentPage = 1
      this.fetchData()
    },
    clearData() {
      this.searchForm = {}
      this.searchRows()
    },
    async fetchData() {
      const ids = this.$refs.CurrencyTree.getCheckedKeys()
      let data = {
        ...this.searchForm,
        classifyId: ids.join(','),
      }
      let res = await currencyApi.currencyPost(
        `/ProductModelController/selectLatest?page=${this.currentPage}&rows=${this.pageSize}`,
        data
      )
      this.tableList = res.data
      this.total = res.total
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData()
    },
    getUploadUrl() {
      return `${import.meta.env.VITE_BASE_API}ProductionSchedulingController/import`
    },
    updateSelectId(val) {
      this.classifyId = val
    },
    handleCreate() {
      if (this.classifyId !== 0 && !this.classifyId) {
        return this.$message.warning(this.$t('messages.current_page_tip1'))
      }
      const ids = this.$refs.CurrencyTree.getCheckedKeys()
      if (ids && ids.length > 1)
        return this.$message.warning(this.$t('messages.current_tree_select_tip'))

      this.$refs.productAndRoute.classifyId = this.classifyId
      this.$refs.productAndRoute.dialogStatus = 'create'
      this.$refs.productAndRoute.showDialog()
    },
    handleUpdate(row, titleStatus) {
      this.$refs.productAndRoute.classifyId = row.classifyId
      const temp = JSON.parse(JSON.stringify(row))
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
      this.$refs.productAndRoute.dialogVisible = true
      this.$refs.productAndRoute.giveFormData(temp)
      this.$refs.productAndRoute.ruleData = row.extra ? row.extra.ruleId : ''
      this.$refs.productAndRoute.dialogStatus = titleStatus
    },
    experimentalConfig(row){
      this.$refs.experimentalConfig.init(row)
    },
    handlePreviewFileClick(row) {
      this.previewDialogVisible = true
      this.previewType = null
      this.selectedRow = row
    },
    handlePreviewFile() {
      if (!this.previewType) return this.$message.warning(this.$t('messages.SelectTypeFileUpload_i18'))
      this.previewDialogVisible = false
      this.$refs.previewFile.url =
        this.previewType == 'cp' ? this.selectedRow.extra?.fileUrl : this.selectedRow.extra?.specUrl
      this.$refs.previewFile.dialogVisible = true
    },
    handleUploadFileClick(row) {
      this.uploadDialogVisible = true
      this.uploadType = null
      this.selectedRow = row
    },
    handleUploadFile() {
      if (!this.uploadType) return this.$message.warning(this.$t('messages.SelectTypeFileUpload_i18'))
      this.uploadDialogVisible = false
      this.$refs.uploadFile.fileList = []
      this.$refs.uploadFile.row = JSON.parse(JSON.stringify(this.selectedRow))
      this.$refs.uploadFile.dialogVisible = true
    },
    handleViewMeasureParam(row) {
      this.$refs.viewMeasureParam.row = JSON.parse(JSON.stringify(row))
      this.$refs.viewMeasureParam.dialogVisible = true
    },
    async handleApproval(row) {
      await this.$confirm(this.$t('messages.SaveTip_i18'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning',
      })
      currencyApi
        .currencyPost(`/ProductModelApproveController/submitApproval/${row.id}`)
        .then(() => {
          this.$message.success(this.$t('messages.sys_$message_success_save'))
        })
    },
    handleWarehousConfig(row) {
      if (this.$refs.warehousConfig) this.$refs.warehousConfig.init(row)
    },
    handleViewHistory(row) {
      this.$refs.productModelHistory.row = JSON.parse(JSON.stringify(row))
      this.$refs.productModelHistory.dialogVisible = true
    },
    handleViewProductSpec(row) {
      this.$refs.productSpec.row = JSON.parse(JSON.stringify(row))
      this.$refs.productSpec.dialogVisible = true
    },
    handleDelete(row) {
      this.$confirm(
        this.$t('messages.current_page_del_alert'),
        this.$t('messages.current_message_box'),
        {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: 'warning',
        }
      )
        .then(() => {
          Api.deleteByIds(
            'ProductModelController',
            row,
            { pageKey: 'productmodel' },
            'VITE_BASE_API'
          ).then((res) => {
            this.$message({
              type: 'success',
              message: this.$t('messages.current_page_del_success'),
            })
            // 删除最后一页的最后一条，需要页码减一
            if (this.tableList && this.tableList.length === 1 && this.currentPage > 1) {
              this.currentPage--
            }
            this.fetchData()
          })
        })
        .catch(() => {
          this.$message({ type: 'info', message: this.$t('messages.current_page_del_clear') })
        })
    },
  },
  computed: { 
    monitorId(){
      return this.monitorIdList.length > 0 ? this.monitorIdList[0].value : null
    },
  },
  mounted() {
    this.tableHeight = localStorage.getItem('clientHeight')
    getSelecteDatas('monitorId', this.monitorIdList)
    this.getProcessList()
    this.fetchData()
  },
}
</script>
<style lang="less" scoped>
.componentConfig {
  overflow-x: hidden !important;
  height: 100%;
  .table_body {
    display: flex;
    min-height: 568px;
    margin: 0 -14px;
    padding: 8px 12px;
    background: #fff;
    .aside {
      padding-right: 10px;
    }

    .right_table {
      width: 300px;
      flex: 1;
    }
  }
  .components-item {
    display: flex;
    :deep(.el-form-item__content) {
      flex: 1;
    }
  }
  :deep(.el-form-item) {
    margin-right: 0px;
    // margin-right: 10px;
    padding-left: 10px;
    padding-right: 10px;
  }
  .choose-model-btn {
    float: right;
  }
  .model-icon-selected {
    color: #409eff;
  }
}

.radio-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: flex-start;
  padding-left: 50px;
}
</style>
