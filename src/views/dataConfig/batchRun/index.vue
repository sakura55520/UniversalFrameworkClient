<!-- 批次执行页面 -->
<template>
  <div class="admin_wrapper" style="height: 100%;">
    <el-form :inline="true" :model="searchForm" style="width:100%" @keyup.enter.native="fetchData">
      <div class="search-header-style" style="display: flex;flex-wrap: wrap;">
        <el-form-item :label="$t('messages.LotCode_i18')" prop="lotCode">
          <el-input v-model="searchForm['lotCode']"/>
        </el-form-item>
        <el-form-item :label="$t('messages.EquipmentCode_i18')" prop="eqpIds">
          <el-cascader v-model="searchForm['eqpIds']" :options="equipmentTree" :props="{expandTrigger:'hover',checkStrictly:true,emitPath:false,label:'classifyName',value:'id',disabled:'disabled'}" :show-all-levels="false" clearable filterable></el-cascader>
        </el-form-item>
        <el-form-item :label="$t('messages.productInfo')" prop="productCode">
          <el-select v-model="searchForm.productCodeV" filterable clearable style="width: 350px;" :loading="loading" :filter-method="filterMethod">
            <el-option :label="`${item.productCode}/${item.productName}/${item.productBigCategories || ''}${item.version}/${item.materialVersion}`" :value="item.productCode + '/' +  item.materialVersion" v-for="item in productList" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.jumpStation_station')">
          <el-select style="width: 184px;" v-model="searchForm.processCode" multiple filterable clearable>
            <el-option v-for="item in stiteList" :key="item.id" :disabled="!item.inRoleAuth" :label="item.name" :value="item.code"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.pageConfig_sort')">
          <el-select style="width: 184px;" v-model="searchForm['orderRule']" clearable>
            <el-option v-for="item in lotOrderParamMap" :key="item.id" :label="item.name" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.BlockID_i18')">
          <el-input v-model="searchForm['blockId']"/>
        </el-form-item>
        <el-form-item :label="$t('messages.VehicleCoding_i18')">
          <el-input v-model="searchForm['containCarrierCode']"/>
        </el-form-item>
        <el-form-item :label="$t('messages.craft_weightMatchingPlan_table_ruleName')" prop="recipeCode">
          <el-select v-model="searchForm.recipeCode" filterable clearable style="width: 184px;">
            <el-option :label="item.name" :value="item.code" v-for="item in recipeList" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.BatchStatus_i18')" prop="holdStatus">
          <el-select v-model="searchForm.holdStatus" filterable clearable style="width: 184px;">
            <el-option :label="item.name" :value="item.value" v-for="item in lotStatusMap" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="form-seach-button">
          <el-button type="primary" @click="fetchData">
            <el-icon>
              <Search></Search>
            </el-icon>
            {{$t('messages.common_search')}}
          </el-button>
          <el-button @click="resetData">
            <el-icon>
              <RefreshLeft></RefreshLeft>
            </el-icon>
            {{$t('messages.current_clear')}}
          </el-button>
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap" style="height: calc(100% - 90px);">
      <div style="width: calc(100% - 140px);">
        <el-tabs v-model="tabActiveName" @tab-change="handleTabChange">
          <el-tab-pane :label="$t('messages.AllBatches_i18')" name="all"></el-tab-pane>
          <el-tab-pane :label="$t('messages.SpecialFocus_i18')" name="favorite"></el-tab-pane>
        </el-tabs>
        <div style="height: calc(100% - 90px);">
          <Split v-model="split" mode="vertical" style="width: 100%;height: 100%;position: relative;" min="80px">
            <template #top>
              <div class="demo-split-pane" style="width: 100%;height: 100%;">
              <el-table
                :data="tableData"
                style="width: 100%;height: calc(100% - 40px);"
                border
                stripe
                fit
                table-layout="auto"
                :scrollbar-always-on="true"
                :height="(tableHeight-260) +'px'"
                highlight-current-row
                @current-change="currentChange"
                class="admin_table">
                <el-table-column type="index" width="50"/>
                <el-table-column prop="productCode" :label="$t('messages.productNo')" min-width="100px"/>
                <AllRemark></AllRemark>
                <el-table-column prop="holdStatus" :label="$t('messages.BatchStatus_i18')" min-width="100px">
                  <template #default="{row}">
                    {{ lotStatusMap.find(item => item.value === row.holdStatus)?.name }}
                  </template>
                </el-table-column>
                <el-table-column prop="routerxProcessConfig$name" :label="$t('messages.SiteName_i18')" min-width="150px"/>
                <el-table-column prop="routerxLot$processStatus" :label="$t('messages.ProcessingStatus_i18')" min-width="100px">
                  <template #default="{row}">
                    {{
                      { 0: $t('messages.Processed_i18'), 50: $t('messages.Executed_i18'), 100: $t('messages.UnderExecution_i18'), 150: $t('messages.Outbound_i18'), 200: $t('messages.OutgoingStationCompleted_i18') }[row.routerxLot$processStatus]
                    }}
                  </template>
                </el-table-column>
                <el-table-column prop="waitTime" :label="$t('messages.WaitingTime_i18')" min-width="120px"/>
                <el-table-column prop="priority" :label="$t('messages.Priority_i18')" min-width="80px"/>
                <el-table-column prop="routerxLot$cnt" :label="$t('messages.TotalNumberFilms_i18')" min-width="80px"/>
                <el-table-column prop="routerxLot$okCnt" :label="$t('messages.NumberQualifiedProducts_i18')" min-width="90px"/>
                <el-table-column prop="routerxLot$ngCnt" :label="$t('messages.NumberDefectiveProduct_i18')" min-width="90px"/>
                <el-table-column prop="routerxLot$blockId" :label="$t('messages.BlockID_i18')" min-width="190px">
                  <template #default="{row}">
                    <el-popover
                      placement="left"
                      :title="$t('messages.BlockID_i18')"
                      :width="450"
                      :visible="row.visible"
                      trigger="click"
                      @show="showDatile(row)">
                      <el-button style="position: absolute;top: 10px;right: 10px;" link type="primary" @click="row.visible = false"><el-icon><Close></Close></el-icon></el-button>
                      <el-form label-width="100px" inline>
                        <el-form-item  :label="item.name + ':'" v-for="item in row.formItemList || []" :key="item.id">
                          <div style="width:80px">{{item.value}}</div>
                        </el-form-item>
                      </el-form>
                      <template #reference>
                        <el-button text type="primary" @click="copyBlockId(row.routerxLot$blockId,row)">{{ row.routerxLot$blockId }}</el-button>
                      </template>
                    </el-popover>
                  </template>
                </el-table-column>
                <el-table-column prop="routerxRouterConfig$name" :label="$t('messages.Process_Route')" min-width="120px"/>
                <el-table-column prop="routeType" :label="$t('messages.routerType_i18')" min-width="100px">
                  <template #default="{row}">
                    {{
                      routerTypeMap.find(item => item.value == row.currentRoute.routeType)?.name
                    }}
                  </template>
                </el-table-column>
                <el-table-column prop="productName" :label="$t('messages.current_productName')" min-width="150px"/>
                <el-table-column prop="equipmentCode" :label="$t('messages.EquipmentCode_i18')" min-width="100px"/>
                <el-table-column prop="routerxProcessConfig$recipeCode" :label="$t('messages.FormulaCode_i18')" min-width="100px"/>
                <el-table-column prop="routerxProcessConfig$code" :label="$t('messages.SiteCode_i18')" min-width="120px"/>
                <el-table-column :label="$t('messages.productVersion_i18')" min-width="90px">
                  <template #default="scope">
                    <el-tag>{{ scope.row?.productModel?.productBigCategories }}{{ scope.row?.productModel?.productVersion }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="routerxLot$gmtCreate" :label="$t('messages.OpeningTimeBatch_i18')" min-width="150px"/>
                <el-table-column prop="routerxLot$updateTime" :label="$t('messages.UpdateTime_i18')" width="150px"/>
                <el-table-column prop="systemVersion" :label="$t('messages.SystemVersion_i18')" min-width="100px"/>
                <el-table-column :label="$t('messages.current__operate')" width="60px" fixed="right">
                  <template #default="{ row }">
                    <el-button link @click.stop="hanldeFavoriteChange(row)">
                      <el-icon v-if="row.favorite" color="#E89101"><StarFilled /></el-icon>
                      <el-icon v-else><Star /></el-icon>
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div style="display: flex;justify-content: space-between;margin-bottom: 10px;user-select: none;">
                <el-pagination
                  style="margin-top: 10px;"
                  v-model:current-page="page"
                  v-model:page-size="rows"
                  :page-sizes="[10, 20, 30, 50]"
                  layout="total, sizes, prev, pager, next, jumper"
                  :total="total"
                  @size-change="handleSizeChange"
                  @current-change="handleCurrentChange"
                />
                <el-button style="margin-top: 5px;font-size: medium;" link><span style="font-weight: bold;">{{$t('messages.SubbatchInformation_i18')}}</span>
                </el-button>
              </div>
              </div>
            </template>
            <template #bottom>
              <div class="demo-split-pane">
                <el-table
                  :data="tableDatialData"
                  border
                  fit
                  :height="(tableHeight-130) +'px'"
                  :scrollbar-always-on="true"
                  row-key="id"
                  :row-class-name="tableRowClassName"
                  @selection-change="handleSelectionChange"
                  class="admin_table sublot">
                  <el-table-column type="index" width="50"/>
                  <el-table-column type="selection" :selectable="getSelectable"  width="55"/>
                  <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="150px"/>
                  <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')" min-width="150px"/>
                  <el-table-column prop="carrierCode" :label="$t('messages.VehicleCoding_i18')" min-width="100px"/>
                  <el-table-column prop="cnt" :label="$t('messages.numberPieces_i18')" min-width="80px"/>
                  <el-table-column prop="location" :label="$t('messages.BoxPosition_i18')" min-width="80px"/>
                  <el-table-column prop="ngCnt" :label="$t('messages.NumberDefectiveProduct_i18')" min-width="100px"/>
                  <el-table-column prop="holdStatus" :label="$t('messages.BatchStatus_i18')" min-width="100px">
                    <template #default="{row}">
                      {{ lotStatusMap.find(item => item.value === row.holdStatus)?.name }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="processStatus" :label="$t('messages.ProcessingStatus_i18')" min-width="100px">
                    <template #default="{row}">
                      {{
                        { 0: $t('messages.Processed_i18'), 50: $t('messages.Executed_i18'), 100: $t('messages.UnderExecution_i18'), 150: $t('messages.Outbound_i18'), 200: $t('messages.OutgoingStationCompleted_i18') }[row.processStatus]
                      }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="stationName" :label="$t('messages.CurrentSite_i18')" min-width="150px"/>
                  <el-table-column prop="spotTag" :label="$t('messages.SamplingMark_i18')" min-width="100px">
                    <template #default="{row}">
                      <el-tag v-for="value in (row.extra?.spotTag) || []">{{ value }}</el-tag>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </template>
          </Split>
        </div>
      </div>

      <div class="button_main">
        <el-button style="margin-top: 5px;font-size: large;" link><span style="font-weight: bold;">{{$t('messages.BatchProcess_i18')}}</span></el-button>
        <el-button type="primary" v-permission="'runder_button'" @click="overStation">{{$t('messages.CrossStationExecution_i18')}}</el-button>
        <el-button type="primary" :disabled="lotButtonDisabled" v-permission="'merge_button'" @click="paramsInput('并批操作',undefined,'mergeVisible')">{{$t('messages.BatchOperation_i18')}}</el-button>
        <el-button type="primary" :disabled="lotButtonDisabled" v-permission="'unpack_button'" @click="paramsInput('分批操作',1,'unpackVisible')">{{$t('messages.BatchSplittingOperation_i18')}}</el-button>
        <el-button type="primary" :disabled="subButtonDisabled || selectData?.holdStatus !== 'HOLD'" v-permission="'unpack_button'" @click="paramsInput('攒批',2,'unpackVisible')">{{$t('messages.AccumulateBatches_i18')}}</el-button>
        <el-button type="primary" v-permission="'detain1_button'" @click="paramsInput('批次扣留',1,'detainVisible')">{{$t('messages.BatchDetention_i18')}}</el-button>
        <el-button type="primary" v-permission="'detain2_button'" @click="paramsInput('批次释放',2,'detainVisible')">{{$t('messages.BatchNoRelease_i18')}}</el-button>
        <el-button type="primary" v-permission="'qTime_button'" @click="paramsInput('Q-Time剩余', 1, 'qTimeVisible', true)">{{$t('messages.QTime_i18')}}</el-button>
        <el-button type="primary" v-permission="'defective1_button'" @click="paramsInput('不良品录入', 1, 'defectiveInputVisible')">{{$t('messages.DefectiveProductEntry_i18')}}</el-button>
        <el-button type="primary" v-permission="'defective2_button'" @click="paramsInput('不良品取消录入', 2, 'defectiveVisible')">{{$t('messages.CancelEntryDefectiveProducts_i18')}}</el-button>
        <el-button type="primary" v-permission="'return_button'" @click="lotRrturn()">{{$t('messages.BatchReturn_i18')}}</el-button>
        <el-button type="primary" :disabled="subButtonDisabled" v-permission="'cancel_return_button'" @click="cancelRrturn()">{{$t('messages.CancelRework_i18')}}</el-button>
        <el-button type="primary" v-permission="'carrier_button'" @click="paramsInput('片篮更换', undefined, 'carrierVisible')">{{$t('messages.BasketReplacement_i18')}}</el-button>
        <el-button type="primary" v-permission="'param2_button'" @click="paramsInput('过程参数录入', 2, 'paramVisible')">{{$t('messages.ProcessParameterInput_i18')}}</el-button>
        <el-button type="primary" v-permission="'param1_button'" @click="paramsInput('量测参数录入', 1, 'paramVisible')">{{$t('messages.MeasurementParameterInput_i18')}}</el-button>
        <el-button type="primary" v-permission="'process_button'" @click="paramsInput('查看工艺流程', undefined, 'processVisible')">{{$t('messages.ViewProcessFlow_i18')}}</el-button>
        <el-button type="primary" v-permission="'remark_button'" @click="paramsInput('批次备注',2,'remarkVisible')">{{$t('messages.BatchRemark_i18')}}</el-button>
        <el-button type="primary" :disabled="selectData?.holdStatus !== 'HOLD'" v-permission="'subRoute_button'" @click="paramsInput('切换子路径', undefined, 'subRouteVisible')">{{$t('messages.SwitchSubPath_i18')}}</el-button>
        <el-button type="primary" v-permission="'patch_button'" @click="paramsInput('包装标签补打', undefined, 'patchVisible')">{{$t('messages.SupplementaryPrintPackagLabel_i18')}}</el-button>
        <el-button type="primary" v-permission="'reprint_button'" @click="paramsInput('包装标签重打', undefined, 'reprintVisible')">{{$t('messages.PackagingLabelReprint_i18')}}</el-button>
        <el-button type="primary" v-permission="'transferPrint_button'" @click="paramsInput('流转标签打印', undefined, 'transferPrintVisible')">{{$t('messages.PrintCirculationLabel_i18')}}</el-button>
        <el-button type="primary" :disabled="subButtonDisabled || selectData?.holdStatus !== 'HOLD'" v-permission="'productVersion_button'" @click="paramsInput('批次版本切换',1,'productVersionVisible')">{{$t('messages.BatchVersionSwitch_i18')}}</el-button>
        <el-button type="primary" v-permission="'fileSwitching_button'" @click="paramsInput('转档操作',1,'fileSwitchingVisible')">{{$t('messages.OnlineFileTransfer_i18')}}</el-button>
        <el-button type="primary" v-permission="'uploadFile_button'" @click="paramsInput('文件上传', undefined, 'uploadFileVisible', true)">{{$t('messages.FileUpload_i18')}}</el-button>
        <el-button type="primary" v-permission="'callMaterial_button'" @click="paramsInput('手动叫料', undefined, 'manualCallMaterialVisible', true)">{{$t('messages.ManualMaterialOrder_i18')}}</el-button>
        <el-button type="primary" v-permission="'OrderPrint_button'" @click="paramsInput('随工单打印', undefined, 'orderPrintDialogVisible')">{{$t('messages.OrderPrint_i18')}}</el-button>
        <el-button type="primary" v-permission="'FinalSortingPreview_button'" @click="paramsInput('最终分选预览', undefined, 'finalSortingPreviewVisible')">{{$t('messages.FinalSortingPreview_i18')}}</el-button>
      </div>
    </div>

    <el-dialog v-model="fromDialog" append-to-body fullscreen :modal="false" :title="title"
               :close-on-click-modal="false" class="my-dialog-wrapper" :before-close="handleClose">
      <BatchInformation v-if="fromDialog" ref="pageRun" :title="title"></BatchInformation>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleClose">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="warning" v-permission="'batchRun_verify_button'" @click="configForm(true)">{{$t('messages.Verify_i18')}}</el-button>
          <!-- <el-button type="success" @click="temporaryStorage()">
            暂存
          </el-button> -->
          <el-button type="primary" @click="configForm(false)">
            {{$t('messages.common_confirm')}}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="backDialog" append-to-body :title="$t('messages.BatchReturn_i18')" width="500">
      <el-form ref="backForm" :model="saveFormData" :rules="rules">
        <el-form-item :label="$t('messages.ReasonReturn_i18')" prop="backReason">
          <el-input type="textarea" v-model="saveFormData.backReason" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="backDialog = false">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="lotRdturnConfirm()">
            {{$t('messages.common_confirm')}}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <MeasurementInput v-model:visible="paramVisible" v-if="paramVisible" :type="type" :title="title" :lotInfo="newLotInfo" @fetchData="fetchData"></MeasurementInput>
    <MergeInput v-model:visible="mergeVisible" v-if="mergeVisible" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></MergeInput>
    <UnpackInput v-model:visible="unpackVisible" v-if="unpackVisible" :type="type" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></UnpackInput>
    <BatchRemark v-model:visible="remarkVisible" v-if="remarkVisible" :type="type" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></BatchRemark>
    <DefectiveProductInput v-model:visible="defectiveInputVisible" v-if="defectiveInputVisible" :type="type" :lotButtonDisabled="lotButtonDisabled" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></DefectiveProductInput>
    <DefectiveProduct v-model:visible="defectiveVisible" v-if="defectiveVisible" :lotStatusMap="lotStatusMap" :type="type" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></DefectiveProduct>
    <BatchDetain v-model:visible="detainVisible" v-if="detainVisible" :type="type" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></BatchDetain>
    <CarrierChange v-model:visible="carrierVisible" v-if="carrierVisible" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></CarrierChange>
    <ProcessFlow v-model:visible="processVisible" v-if="processVisible" :productList="productList" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></ProcessFlow>
    <SubRouteSwitch v-model:visible="subRouteVisible" v-if="subRouteVisible" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></SubRouteSwitch>
    <Patch v-model:visible="patchVisible" v-if="patchVisible" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></Patch>
    <Reprint v-model:visible="reprintVisible" v-if="reprintVisible" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></Reprint>
    <ProductVersionSwitch v-model:visible="productVersionVisible" v-if="productVersionVisible" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></ProductVersionSwitch>
    <FileSwitching v-model:visible="fileSwitchingVisible" v-if="fileSwitchingVisible" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></FileSwitching>
    <TransferPrint v-model:visible="transferPrintVisible" v-if="transferPrintVisible" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></TransferPrint>
    <UploadFile v-model:visible="uploadFileVisible" v-if="uploadFileVisible" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></UploadFile>
    <ManualCallMaterial v-model:visible="manualCallMaterialVisible" v-if="manualCallMaterialVisible" :lotInfo="newLotInfo" :title="title" @fetchData="fetchData"></ManualCallMaterial>
    <CarrierDialog v-model:visible="carrierDialogVisible" v-if="carrierDialogVisible" :lotInfo="newLotInfo" @confirm="runderForm"></CarrierDialog>
    <OrderPrint v-model:visible="orderPrintDialogVisible" :title="title" v-if="orderPrintDialogVisible" :lotInfo="newLotInfo" @fetchData="fetchData"></OrderPrint>
    <QTimeRemain v-model:visible="qTimeVisible" :title="title" v-if="qTimeVisible" :lotInfo="newLotInfo" @fetchData="fetchData"></QTimeRemain>
    <FinalSortingPreview v-model:visible="finalSortingPreviewVisible" :title="title" v-if="finalSortingPreviewVisible" :lotInfo="newLotInfo" @fetchData="fetchData" :subLotList="tableDatialData" :tableHeight="tableHeight"></FinalSortingPreview>
  </div>
 </template>
 <script>
 import * as Api from '@/api/dataConfig/passingStation'
 import { getSelecteDatas } from '@/utils/select' //字典接口
 import * as currencyApi from '@/api/currencyApi'
 import BatchInformation from './components/batchInformation'
 import MeasurementInput from './components/measurementInput'
 import MergeInput from './components/mergeInput'
 import UnpackInput from './components/unpackInput'
 import BatchRemark from './components/batchRemark'
 import DefectiveProductInput from './components/defectiveProductInput'
 import DefectiveProduct from './components/defectiveProduct'
 import BatchDetain from './components/batchDetain'
 import CarrierChange from './components/carrierChange'
 import ProcessFlow from './components/processFlow'
 import SubRouteSwitch from './components/subRouteSwitch'
 import ProductVersionSwitch from './components/productVersionSwitch'
 import FileSwitching from './components/fileSwitching'
 import ManualCallMaterial from './components/manualCallMaterial'
 import Patch from './components/patch'
 import Reprint from './components/reprint'
 import TransferPrint from './components/transferPrint'
 import UploadFile from './components/uploadFile'
 import CarrierDialog from './components/carrierDialog'
 import OrderPrint from './components/orderPrint'
 import QTimeRemain from './components/qTimeRemain'
 import AllRemark from './components/allRemark'
 import FinalSortingPreview from './components/finalSortingPreview'
 import { mapState } from 'vuex'
 import 'view-ui-plus/dist/styles/viewuiplus.css';
 import { ElMessageBox } from 'element-plus'

 export default {
  components:{
    BatchInformation,
    MeasurementInput,
    MergeInput,
    UnpackInput,
    BatchRemark,
    DefectiveProductInput,
    DefectiveProduct,
    BatchDetain,
    CarrierChange,
    ProcessFlow,
    SubRouteSwitch,
    Patch,
    Reprint,
    ProductVersionSwitch,
    FileSwitching,
    TransferPrint,
    UploadFile,
    ManualCallMaterial,
    CarrierDialog,
    AllRemark,
    OrderPrint,
    QTimeRemain,
    FinalSortingPreview
  },
  data(){
    return{
      tableHeight:0,
      tableData:[],
      tableDatialData:[],
      globalSwitch:[],
      lotOrderParamMap:[],
      processWhitelistMap:[],
      routerTypeMap:[],
      selectData:undefined,
      searchForm:{orderRule:'waitTime_desc',processCode:[]},
      loading:true,
      fromDialog:false,
      paramVisible:false,
      mergeVisible:false,
      unpackVisible:false,
      remarkVisible:false,
      defectiveInputVisible:false,
      defectiveVisible:false,
      manualCallMaterialVisible:false,
      detainVisible:false,
      carrierVisible:false,
      processVisible:false,
      subRouteVisible:false,
      patchVisible:false,
      reprintVisible:false,
      productVersionVisible:false,
      fileSwitchingVisible:false,
      transferPrintVisible:false,
      uploadFileVisible:false,
      carrierDialogVisible:false,
      orderPrintDialogVisible:false,
      qTimeVisible:false,
      finalSortingPreviewVisible:false,
      processInfo:{},
      equipmentTree:[],
      subSelectList:[],
      recipeList:[],
      productList:[],
      colneProductList:[],
      stiteList:[],
      lotStatusMap:[],
      type:undefined,
      title:'',
      total:0,
      rows:10,
      page:1,
      split:0.5,
      tabActiveName: 'all',
      favorites: [],
      backDialog: false,
      saveFormData: {
        backReason: ''
      },
      rules: {
        backReason: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }]
      }
    }
  },
  computed: {
    ...mapState({
      userId: (state) => Number(state.user.id),
    }),
    newLotInfo(){
      if(this.subSelectList.length > 0)return {
        ...this.subSelectList[0],
        subLots:this.selectData.subLots,
        subLotIds:this.subSelectList.map(item => item.subLotId),
        subSelectList:this.subSelectList,
        id: this.selectData.id,
        type:this.processInfo.type,
        'routerxLot$id':this.selectData.id,
        'routerxLot$currentLotCode':this.selectData.routerxLot$currentLotCode,
        'routerxLot$cnt':this.selectData.routerxLot$cnt,
        'routerxLot$okCnt':this.selectData.routerxLot$okCnt,
        'routerxLot$ngCnt':this.selectData.routerxLot$ngCnt,
        'routerxProcessConfig$code':this.selectData.routerxProcessConfig$code,
      }
      return this.selectData
    },
    lotButtonDisabled() {
      if(!this.selectData) return true
      if(this.processWhitelistMap.length > 0){
        const data = this.processWhitelistMap.find(item => item.name === 'processCode')
        if(data && data.value){
          const codeList = data.value.split(',')
          if(codeList.includes(this.selectData.routerxProcessConfig$code)){
            return this.datialProcessCode.length !== 1
          }
        }
      }
      return this.subButtonDisabled
    },
    datialProcessCode() {
      const list = this.tableDatialData.map(item => item.routerxLot$processStatus)
      const setList = Array.from(new Set(list))
      return setList
    },
    subButtonDisabled(){
      return this.datialProcessCode.length !== 1 || this.datialProcessCode[0] !== 0
    }
  },
  created() {
    this.getFavorites()
  },
  async mounted() {
    getSelecteDatas('global_switch',this.globalSwitch)
    await getSelecteDatas('lotOrderParam',this.lotOrderParamMap)
    await getSelecteDatas('processWhitelist',this.processWhitelistMap)
    await getSelecteDatas('batchLotStatus',this.lotStatusMap)
    getSelecteDatas('subRouteType',this.routerTypeMap)
    const eqpIds = localStorage.getItem('eqpIds') || ''
    const orderRule = localStorage.getItem('orderRule') || ''
    const blockId = localStorage.getItem('blockId') || ''
    const processCode = localStorage.getItem('processCode') || ''
    const recipeCode = localStorage.getItem('recipeCode') || ''
    const productCode = localStorage.getItem('productCode') || ''
    const materialVersion = localStorage.getItem('materialVersion') || ''
    const holdStatus = localStorage.getItem('holdStatus') || ''
    const containCarrierCode = localStorage.getItem('containCarrierCode') || ''
    this.searchForm.eqpIds = eqpIds
    this.searchForm.orderRule = orderRule
    this.searchForm.blockId = blockId
    this.searchForm.processCode = processCode.split(',').filter(item => item) || []
    this.searchForm.recipeCode = recipeCode
    this.searchForm.productCode = productCode
    this.searchForm.materialVersion = materialVersion
    if(productCode && materialVersion) this.searchForm.productCodeV = productCode + '/' +  materialVersion
    this.searchForm.holdStatus = holdStatus
    this.searchForm.containCarrierCode = containCarrierCode
    this.getEquipment()
    this.tableHeight = localStorage.getItem('clientHeight') - 205
  },
  methods: {
    getEquipment(){
      currencyApi.currencyGet(`/core/base/factory/eqp`).then(res => {
        this.handleTree(res.data[0])
        this.equipmentTree = res.data
      })
      currencyApi.currencyGet('routerx/v2/process/listInAuth').then(res => {
        this.stiteList = res.data
        this.fetchData()
      })
      currencyApi.currencyPost('GeneralController/selectList?pageKey=9026e9aa',{pageKey:'9026e9aa'}).then(res => {
        this.recipeList = res.data
      })
      currencyApi.currencyPost(`/ProductModelController/selectLatest?page=1&rows=1000`,
        {productStatus:2}
      ).then(res => {
        this.productList = res.data
        this.colneProductList = JSON.parse(JSON.stringify(res.data))
        this.loading = false
      })
    },
    handleTree(tree){
      const newchildren = tree.children.filter(item => item.children.length !== 0)
      tree.children = newchildren
      tree.children.forEach(element => {
        element.disabled = element.bizName !== 'eqp'
        element.id = element.id + ''
      });
      tree.children.forEach(element => {
        this.handleTree(element)
      });
    },
    fetchData() {
      let params = {}
      try { 
        const productCodeV = this.searchForm.productCodeV || ''
        const [productCode, materialVersion] = productCodeV.split('/')
        this.searchForm.productCode = productCode
        this.searchForm.materialVersion = materialVersion
        const newList = []
        this.searchForm.processCode.forEach(code => {
          const data = this.stiteList.find(item => item.code == code && item.inRoleAuth)
          if(data) newList.push(code)
        })
        this.searchForm.processCode = newList
        params = { ...this.searchForm }
        params.processCode = params.processCode.join(',')
        localStorage.setItem('processCode',newList.join(',') || '')
      }catch(err) { 
      }
      localStorage.setItem('eqpIds',this.searchForm.eqpIds || '')
      localStorage.setItem('orderRule',this.searchForm.orderRule || '')
      localStorage.setItem('blockId',this.searchForm.blockId || '')
      localStorage.setItem('recipeCode',this.searchForm.recipeCode || '')
      localStorage.setItem('productCode',this.searchForm.productCode || '')
      localStorage.setItem('materialVersion',this.searchForm.materialVersion || '')
      localStorage.setItem('holdStatus',this.searchForm.holdStatus || '')
      localStorage.setItem('containCarrierCode',this.searchForm.containCarrierCode || '')
      if(this.tabActiveName == 'favorite') params.lotCodes = this.favorites.join(',') || '0'
      currencyApi.currencyGet(`BizLotController/lot/pageV1New?pageSize=${this.rows}&page=${this.page}`, params).then(res => {
        let list = []
        if (res.data && res.data.records) {
          list = this.handleList(res.data.records)
        }
        this.tableData = list
        this.setFavorite()
        this.total = res.data?.total
        this.tableDatialData = []
      })
    },
    handleList(list){
      return list.map(element => {
        return {
          ...element,
          id: element.id,
          carrierCode: element.carrierCode,
          equipmentCode: element.equipmentCode,
          equipmentId: element.equipmentId,
          equipmentName: element.eqpPageItemRespVo?.eqpName,
          routerxLot$id: element.id,
          routerxLot$productId: element.productModel?.id,
          productCode: element.productModel?.productCode,
          productName: element.productModel?.productName,
          productType: element.productModel?.productType,
          productVersion: `${element.productModel?.productBigCategories || ''}${element.productModel?.productVersion || ''}`,
          systemVersion: element.productModel?.version,
          routerxLot$recipeCode: element.currentProcess?.recipe?.code,
          customerName: element.productModel?.customerName,
          dopants: element.productModel?.dopants,
          currentRoute: element.currentRoute,
          routerxProcessConfig$id: element.currentProcess?.id,
          routerxProcessConfig$code: element.currentProcess?.code,
          routerxProcessConfig$name: element.currentProcess?.name,
          routerxProcessConfig$recipeCode: element.currentProcess?.recipe?.code,
          RouterxLot$extra$projectName: element.currentRoute?.name,
          routerxLot$currentLotCode: element.lotCode?.code,
          routerxLot$gmtCreate: element.gmtCreate,
          routerxLot$updateTime: element.gmtUpdate,
          routerxLot$status: element.status?.key,
          routerxLot$processStatus: element.processStatus?.key,
          routerxLot$createUser: element.createUserId,
          routerxRouterConfig$id: element.currentRoute?.id,
          // routerxRouterConfig$code: element.currentRoute?.name,
          routerxRouterConfig$name: element.currentRoute?.routeName,
          routerxRouterConfig$version: element.currentRoute?.routeVersion,
          routerxLot$extra: element.extra,
          routerxLot$blockId: element.extra?.blockId,
          routerxLot$cnt: element.waferStatistics?.cnt,
          routerxLot$okCnt: element.waferStatistics?.okCnt,
          routerxLot$ngCnt: element.waferStatistics?.ngCnt,
          routerxLot$hold: element.extra?.hold,
          originalData: element,
        }
      });
    },
    overStation() {
      if (!this.selectData) return this.$message.warning(this.$t('messages.PleaseSelectBatchData_i18'))
      const overStationScanCarrier = this.globalSwitch.find(item => item.name == 'overStationScanCarrier')?.value
      let carrierCodes = (this.newLotInfo.subLots || []).map(item => item.carrierCode).filter(item => item)
      if (overStationScanCarrier == '1' && carrierCodes.length != 0)
        this.carrierDialogVisible = true
      else
        this.runderForm()
    },
    //执行批次,获取页面渲染数据
    runderForm() {
      if (!this.selectData) return this.$message.warning(this.$t('messages.PleaseSelectBatchData_i18'))
      const functionObj = {
        50: 'execute',
        100: 'executeCallback',
        200: 'preInStation'
      }
      const functionName = functionObj[this.newLotInfo.routerxLot$processStatus]
      if (functionName) {
        this.$confirm(this.$t('messages.batchInformation_executeTip'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: 'warning'
        }).then(() => {
          this.directRunder(functionName)
        })
      } else {
        //执行进出站逻辑
        this.formRunder(functionName)
      }
    },
    formRunder(functionName) {
      if (!this.selectData.routerxLot$id) return
      Api.renderFrom({lotId: this.selectData.routerxLot$id,subLotIds:this.subSelectList.map(item => item.subLotId)}).then(res => {
        if (!res.data) return this.directRunder(functionName)

        this.processInfo = res.data
        this.title = this.processInfo.type === "InForm" ? this.$t('messages.btn_lotIn') : this.$t('messages.btn_lotOut')
        this.selectData.type = this.processInfo.type
        const data = JSON.parse(res.data.frontConfig)
        const {dynamicPageKey, version} = data
        this.fromDialog = true
        this.$nextTick(() => {
          this.$refs.pageRun.initData(dynamicPageKey, version, res.data.widgetList, this.newLotInfo)
        })
      })
    },
    //直接执行批次
    directRunder(functionName) {
      if (!functionName) return this.$message.warning('执行异常')
      Api[functionName]({lotId: this.selectData.routerxLot$id,processStatus:this.newLotInfo.routerxLot$processStatus,subLotIds:this.subSelectList.map(item => item.subLotId)}).then(res => {
        this.$message.success(this.$t('messages.batchInformation_executionCompleted'))
        this.fetchData()
      })
    },
    //批次退回
    lotRrturn(){
      if (!this.selectData) return this.$message.warning(this.$t('messages.PleaseSelectBatchData_i18'))
      this.backDialog = true
      this.saveFormData = {
        backReason: '',
      }
    },
    //取消返工
    cancelRrturn(){
      if (!this.selectData) return this.$message.warning(this.$t('messages.PleaseSelectBatchData_i18'))
      this.$confirm(this.$t('messages.CancelRework_i18'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.switchCancel({lotId: this.selectData.routerxLot$id}).then(res => {
          this.$message.success(this.$t('messages.CancelReworkSuccess_i18'))
          this.fetchData()
        })
      }).catch();
    },
    //叫料
    callMaterial(){
      if (!this.selectData) return this.$message.warning(this.$t('messages.PleaseSelectBatchData_i18'))
      this.$confirm(this.$t('messages.IsItCalledMaterial_i18'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        Api.switchCancel({lotId: this.selectData.id}).then(res => {
          this.$message.success(this.$t('messages.SuccessfullyOrderedMaterials_i18'))
          this.fetchData()
        })
      }).catch();
    },
    lotRdturnConfirm() {
      this.$refs['backForm'].validate((valid) => {
        if(!valid) return
        Api.cancelExecute({lotId: this.selectData.routerxLot$id,subLotIds:this.subSelectList.map(item => item.subLotId),attr:{reason:this.saveFormData.backReason}}).then(res => {
          this.$message.success(this.$t('messages.ReturnedSuccess_i18'))
          this.backDialog = false
          this.fetchData()
        })
      })
    },
    filterMethod(query) {
      if (!query) this.productList = JSON.parse(JSON.stringify(this.colneProductList))
      this.productList = this.colneProductList.filter(item => {
        return `${item.productName}（${item.productCode}）`.toLowerCase().includes(query.toLowerCase())
      })
    },
    //暂存数据
    temporaryStorage() {
      const list = this.$refs.pageRun.getTemporaryStorageData()
      Promise.all(list).then(res => {
        //调用暂存接口

      })
    },
    //显示晶棒属性
    showDatile(row){
      if(!row.formItemList || row.formItemList.length === 0){
        currencyApi.currencyGet(`core/base/iqc/reportMaterial/findByUniqueCode?uniqueCode=${row.routerxLot$blockId}`).then(res => {
          if(res.data && res.data.length > 0){
            row.formItemList = res.data[0].iqcReportMaterialBatchItemBOList
          }else{
            row.formItemList = []
          }
        })
      }
    },
    //复制BlockId
    copyBlockId(blockId,row){
      row.visible = true
      const textArea = document.createElement('textarea');
      textArea.value = blockId;
      textArea.style.position = 'fixed'; // 避免滚动
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        const successful = document.execCommand('copy');
        if (!successful) {
          throw new Error(this.$t('messages.CopyFailed_i18'));
        }
      } catch (err) {
        throw err;
      } finally {
        document.body.removeChild(textArea);
      }
      this.$message.success(this.$t('messages.CopySuccess_i18'))
    },
    //保存批次数据
    async configForm(mockExecute) {
      const widgetList = await this.$refs.pageRun.getSiteData()
      if (!widgetList) return
      this.processInfo.widgetList = widgetList

      this.$confirm(this.$t(`messages.${mockExecute ? 'VerifyTip_i18' : 'SaveTip_i18'}`), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.current_confirm'),
        cancelButtonText: this.$t('messages.current_close'),
        type: 'warning'
      }).then(() => {
        const funName = this.processInfo.type === 'InForm' ? 'inStation' : 'outStation'
        Api[funName]({lotId: this.selectData.routerxLot$id,subLotIds:this.subSelectList.map(item => item.subLotId),mockExecute,processStatus:this.newLotInfo.routerxLot$processStatus, form: this.processInfo}).then(res => {
          const strObj = {
            0:this.$t('messages.BatchInformation_inStation'),
            150:this.$t('messages.BatchInformation_outStation')
          }
          let str = strObj[this.newLotInfo.routerxLot$processStatus]
          if(!str){
            str = this.$t('messages.ExecutionSuccess_i18')
          }else{
            str +=`${this.$t('messages.current_success')}`
          }
          this.$message.success(str)
          currencyApi.currencyGet(`BizLotController/findParentCodeData?lotCode=${this.newLotInfo.routerxLot$currentLotCode}`).then(res => {
            if (res.data?.length > 0) {
              let message = `<div>${this.$t('messages.RemoveParentBatch_i18')}：</div>`;
              (res.data || []).forEach((item, index) => {
                message += `<div>【${index + 1}】${this.$t('messages.ParentBatchNumber_i18')}：${item.lotCode}</div>`
                message += `<div>【${index + 1}】${this.$t('messages.SubbatchNumber_i18')}：${(item.subLotCodes || []).join('、')}</div>`
              })
              ElMessageBox.alert(message, this.$t('messages.tip'), {
                confirmButtonText: this.$t('messages.common_confirm'),
                dangerouslyUseHTMLString: true,
                callback: () => {
                  this.fromDialog = false
                  this.fetchData()
                },
              })
            }
            else {
              this.fromDialog = false
              this.fetchData()
            }
          })
        })
      })
    },
    //参数录入
    paramsInput(title, type, visible, skipSelect) {
      if (!skipSelect && !this.selectData) return this.$message.warning(this.$t('messages.PleaseSelectBatchData_i18'))
      this.type = type
      this.title = title
      this[visible] = true
    },
    //获取勾选数据
    currentChange(val) {
      this.selectData = val
      if (!val) return
      currencyApi.currencyGet(`BizLotController/subLot/list?parentId=${val.id}`).then(res => {
        if(!res.data || res.data.length === 0)return this.$message.warning(this.$t('messages.SubbatchWithoutData_i18'))
        const list = []
        const subLots = []
        if (res.data) {
          const handleData = this.handleList(res.data)
          handleData.forEach((element, index) => {
            list.push({
              ...element,
              id:element.id,
              subLotId: element.lotCode.lotId,
              subLotCode: element.lotCode.code,
              lotCode: this.selectData.routerxLot$currentLotCode,
              processStatus: element.processStatus.key,
              status: element.status.key,
              holdStatus:this.selectData.holdStatus,
              stationName: element.currentProcess.name,
              carrierCode: element.carrierCode,
              cnt: element.waferStatistics.cnt,
              ngCnt: element.waferStatistics.ngCnt,
              hold: element.extra.hold,
              routeName: element.currentRoute?.routeName,
              routeVersion: element.currentRoute?.routeVersion,
              idx: index + 1,
            })
            subLots.push({
              ...element,
              subLotCode: element.lotCode?.code,
              carrierCode: element.carrierCode,
              cnt: element.waferStatistics?.cnt,
              ngCnt: element.waferStatistics?.ngCnt,
              routeName: element.currentRoute?.routeName,
              routeVersion: element.currentRoute?.routeVersion,
              idx: index + 1,
            })
          });
        }
        this.tableDatialData = list
        this.selectData.subLots = subLots
      })
    },
    handleClose(done){
      this.$confirm(this.$t('messages.ColseTip_i18'))
          .then(_ => {
            this.fromDialog = false
          })
          .catch(_ => {});
    },
    getSelectable(row){
      if(this.subSelectList.length > 0){
        const data = this.subSelectList[0]
        if(row.processStatus !== data.processStatus || row.stationName !== data.stationName || row.equipmentId !== data.equipmentId){
          return false
        }else{
          return true
        }
      }
      return true
    },
    handleSelectionChange(val){
      this.subSelectList = val
      this.selectData && (this.selectData.subLotIds = this.subSelectList.map(item => item.subLotId))
    },
    handleSizeChange(val) {
      this.rows = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.page = val
      this.fetchData()
    },
    resetData() {
      this.searchForm = {processCode:[],orderRule:'waitTime_desc'}
      this.page = 1
      this.rows = 10
      this.fetchData()
    },
    handleTabChange() {
      this.fetchData()
    },
    async getFavorites() {
      const res = await currencyApi.currencyGet('/BizLotController/getFavorites', {
        userId: this.userId,
      })
      this.favorites = (res.data || '').split(',').filter(item => item)
    },
    async hanldeFavoriteChange(row) {
      const res = await currencyApi.currencyGet('/BizLotController/favorites', {
        userId: this.userId,
        lotCode: row.routerxLot$currentLotCode,
        type: row.favorite ? 2 : 1
      })
      this.favorites = (res.data || '').split(',').filter(item => item)
      this.setFavorite()
    },
    setFavorite() {
      this.tableData.forEach(item => {
        item.favorite = this.favorites.includes(item.routerxLot$currentLotCode)
      })
    },
    // 表格行样式
    tableRowClassName({row}){
      if (row.extra && row.extra.spotTag && row.extra.spotTag.length > 0) {
        return 'success-row';
      }
      return '';
    }
  }
}
</script>
<style scoped>
:deep(.sublot .el-table__header-wrapper .el-checkbox) {
  display: none;
}
.button_main {
  width: 140px;
  padding: 0 5px;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(0, 0, 0, .15);
  border-radius: 5px;
  margin-left: 10px;
  height: calc(100% - 10px);
  overflow-y: scroll;
  overflow-x: hidden;
}

/* 将滚动条样式移到全局作用域，但限定在 .button_main 内 */
.button_main::-webkit-scrollbar {
  width: 6px; /* 更窄的滚动条（原8px在130px容器中可能太宽） */
}

.button_main::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 4px;
  margin: 2px 0; /* 增加垂直间距 */
}

.button_main::-webkit-scrollbar-thumb {
  background: #c0c4cc;
  border-radius: 4px;
  transition: background 0.3s;
}

/* 添加悬停效果 */
.button_main::-webkit-scrollbar-thumb:hover {
  background: #909399;
}

.button_main > button {
  width: 120px;
  margin-bottom: 5px;
  margin-left: 0;
}

.admin-table-wrap {
  display: flex;
  height: 100%;
}
.demo-split-pane{
        /* padding: 10px; */
        height: 100%;
    }
</style>
<style lang="scss">
.el-table .success-row {
  background-color: rgb(203, 188, 167) !important;
}
.my-dialog-wrapper .el-dialog__body {
  height: calc(100% - 100px) !important;
  overflow: auto;
}

</style>
