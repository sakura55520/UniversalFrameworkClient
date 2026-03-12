<template>
  <el-dialog
    v-model="dialogVisible"
    :title="$t('messages.CreateLocalLot_i18')"
    :width="showProductBatch ? '1000px' : '700px'"
    destroy-on-close
  >
    <div class="localLot-container">
      <el-form
        class="localLot-left"
        :style="{ width: showProductBatch ? 'calc(50% - 10px)' : '100%' }"
        :model="saveForm"
        ref="saveForm"
        :rules="rules"
        label-width="auto"
      >
      <h3 style="font-weight: bold;margin-left: 12px;">{{$t('messages.pageConfig_baseConfig')}}</h3>
      <el-divider style="margin: 12px 0;"></el-divider>
        <el-form-item :label="$t('messages.BatchCategory_i18')" prop="type">
          <el-select v-model="saveForm.type" filterable style="width: 100%" @change="saveForm = {type:saveForm.type}">
            <el-option
              v-for="item in lotTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.BatchRemark_i18')" prop="batchRemark" v-if="saveForm.type == 1">
          <el-input v-model="saveForm.batchRemark"/>
        </el-form-item>
        <el-form-item :label="$t('messages.ProductInfo_i18')" prop="product">
          <el-select
            v-model="saveForm.product"
            value-key="id"
            style="width: 100%"
            @change="handleProductChange"
            filterable
          >
            <el-option
              v-for="(item, index) in filterProductList"
              :key="index"
              :label="`${item.productCode}/${item.productName}--${$t('messages.current_version')}:${item.productBigCategories || ''}${item.version}/${item.materialVersion}`"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.ProductionWorkOrder_i18')" prop="order" v-if="saveForm.type != 1">
          <el-select v-model="saveForm.order" value-key="id" filterable>
            <el-option
              v-for="(item, index) in orderList"
              :key="index"
              :label="item.workOrderNo"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.Process_Route')" prop="route">
          <el-input
            v-if="saveForm.type != 6"
            :value="
              saveForm.route
                ? `${saveForm.route?.routeName || $t('messages.generateFromConfig_null')}--${$t('messages.current_version')}:${
                    saveForm.route?.routeVersion || $t('messages.generateFromConfig_null')
                  }`
                : ''
            "
            disabled
          />
          <el-select v-else v-model="saveForm.route" @change="getRouteInfo" value-key="id" filterable>
            <el-option
              v-for="(item, index) in subRouteList"
              :key="index"
              :label="`${item.routeName} --${$t('messages.current_version')} ${item.routeVersion}`"
              :value="item"
            />
          </el-select>
          
        </el-form-item>
        <el-form-item :label="$t('messages.StartingStation_i18')" prop="startProcess">
          <el-select v-model="saveForm.startProcess" @change="saveForm.endProcess = undefined" value-key="id" filterable>
            <el-option
              v-for="(item, index) in processList"
              :disabled="selectEndSiteIndex !== -1 && selectEndSiteIndex < index"
              :key="index"
              :label="item.name"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.EndSite_i18')" prop="endProcess">
          <el-select v-model="saveForm.endProcess" value-key="id" filterable>
            <el-option
              v-for="(item, index) in processList"
              :disabled="selectStartSiteIndex !== -1 && selectStartSiteIndex > index"
              :key="index"
              :label="item.name"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <template v-if="saveForm.type != 0">
          <h3 style="font-weight: bold;margin-left: 12px;">{{$t('messages.MaterialSourceAndQuantity_i18')}}</h3>
          <el-divider style="margin: 12px 0;"></el-divider>
        </template>
        <el-form-item v-if="saveForm.type == 1" :label="$t('messages.SourceType_i18')" prop="source">
          <el-select v-model="saveForm.source" filterable style="width: 100%" @change="getNum()">
            <el-option
              v-for="item in sourceTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item v-if="showProductBatch" :label="$t('messages.ProductionBatchNumber_i18')" prop="batchNo">
          <el-input
            :value="saveForm.batchNo?.lotCode?.code"
            @click="handleBatchNoFocus"
            clearable
            readonly
          />
        </el-form-item>
        <el-form-item :label="$t('messages.NumberBatchTargets_i18')" prop="num" v-if="saveForm.type == 1 && saveForm.source == 0">
          <el-input v-model="saveForm.num" disabled />
        </el-form-item>

        <template v-if="showMaterialBatch">
          <el-form-item :label="saveForm.type == 1 && saveForm.source == '1' ? $t(`messages.selectMaterial`) : $t(`messages.ProductInfo_i18`)" prop="material">
            <el-select
              v-model="saveForm.material"
              value-key="id"
              style="width: 100%"
              filterable
              clearable
              remote
              :remote-method="remoteMethod"
              :loading="loading"
            >
              <el-option
                v-for="(item, index) in materialList"
                :key="index"
                :label="`${item.materialName}(${item.materialNo}/${item.materialVersion})`"
                :value="item"
              />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('messages.fillTask_materialBatchCode')" prop="code">
            <el-button type="primary" @click="handleSelectMaterial">{{$t('messages.selectInventory')}}</el-button>
            <div style="margin-top: 10px" class="carrierCodes-container">
              <template v-if="!isEmpty(saveForm.code)">
                <div class="carrierCodes-line" v-for="(item, index) in saveForm.code" :key="index">
                  <el-form-item label="" style="padding: 0px">
                    <el-input style="width: 220px"
                      :value="`${item.materialModelCode}/${item.materialModelName}`"
                      :placeholder="$t('messages.current_materialCode')"
                      readonly
                    />
                  </el-form-item>
                  <el-form-item
                    label=""
                    :prop="'code.' + index + '.requireCount'"
                    :rules="[
                      { required: true, message: $t('messages.current_required'), trigger: 'blur' },
                      {
                        type: 'number',
                        min: 0,
                        max: item.quantity,
                        message: `${$t('messages.CreateLocalLotRule_i18')}【${item.quantity}】`,
                        trigger: 'blur',
                      },
                    ]"
                  >
                    <el-input-number
                      style="width: 110px"
                      :controls="false"
                      v-model="item.requireCount"
                      :placeholder="$t('messages.QuantityDemanded_i18')"
                    />
                  </el-form-item>
                  <el-form-item :label="$t('messages.MainUnit_i18')" style="padding: 0px" label-width="60">
                    <div style="width: 60px;">{{ item.unitName }}</div>
                  </el-form-item>
                  <el-form-item :label="$t('messages.QuantityAuxiliary_i18')" style="padding: 0px" label-width="60">
                    <div>{{ item.subQuantity }}</div>
                  </el-form-item>
                  <el-form-item :label="$t('messages.SecondaryUnit_i18')" style="padding: 0px" label-width="60">
                    <div style="width: 60px;margin-right: 10px;">{{ item.subUnit }}</div>
                  </el-form-item>
                </div>
              </template>
              <div v-else style="color: #ccc; text-align: center">{{$t('messages.noData')}}</div>
            </div>
          </el-form-item>
          <el-form-item :label="$t('messages.NumberBatchTargets_i18')" prop="num">
            <el-input v-model="saveForm.num" disabled />
          </el-form-item>
          <el-form-item :label="$t('messages.VehicleCoding_i18')" prop="carrierCodes">
            <div class="carrierCodes-container">
              <div
                class="carrierCodes-line"
                v-for="(item, index) in saveForm.carrierCodes"
                :key="index"
              >
                <el-form-item
                  label=""
                  :prop="'carrierCodes.' + index + '.carrierCode'"
                  :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
                  style="padding: 0px"
                >
                  <el-input
                    v-model="item.carrierCode"
                    :placeholder="$t('messages.VehicleCoding_i18')"
                    style="width: 210px;"
                    @change="handleCarrierCodeChange(item.carrierCode, index)"
                  />
                </el-form-item>
                <el-form-item
                  label=""
                  :prop="'carrierCodes.' + index + '.num'"
                  :rules="[
                    { required: true, message: $t('messages.current_required'), trigger: 'blur' },
                    {
                      type: 'number',
                      min: 0,
                      max: 25,
                      message: `${$t('messages.CreateLocalLotRule1_i18')}【25】`,
                      trigger: 'blur',
                    },
                  ]"
                >
                  <el-input-number style="width: 160px;" :controls="false" v-model="item.num" :placeholder="$t('messages.NumberPieces_i18')" />
                </el-form-item>
                <el-form-item style="padding: 0px">
                  <div style="width: 60px;">{{ item.capacityUnit }}</div>
                </el-form-item>
                <el-button type="danger" link @click="handleDeleteCarrier(index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
              <el-button type="primary" link @click="handleAddCarrier">
                <el-icon><Plus /></el-icon>
              </el-button>
            </div>
          </el-form-item>
        </template>
      </el-form>
      <div class="localLot-right" v-if="showProductBatch">
        <div style="font-weight: bold; margin-bottom: 10px">{{$t('messages.ProductionBatchInformation_i18')}}</div>
        <el-table :data="holdLotDetailList" border stripe fit class="admin_table">
          <el-table-column type="index" width="50" />
          <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="150px" />
          <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')" min-width="150px" />
          <el-table-column prop="carrierCode" :label="$t('messages.VehicleCoding_i18')" min-width="100px" />
          <el-table-column prop="cnt" :label="$t('messages.cellQuantity')" min-width="80px" />
          <el-table-column prop="ngCnt" :label="$t('messages.NumberDefectiveItems_i18')" min-width="100px" />
          <el-table-column prop="processStatus" :label="$t('messages.ProcessingStatus_i18')" min-width="100px">
            <template #default="{ row }">
              {{
                { 0: $t('messages.Processed_i18'), 50: $t('messages.Executed_i18'), 100: $t('messages.UnderExecution_i18'), 150: $t('messages.Outbound_i18'), 200: $t('messages.OutgoingStationCompleted_i18') }[
                  row.processStatus
                ]
              }}
            </template>
          </el-table-column>
          <el-table-column prop="stationName" :label="$t('messages.CurrentSite_i18')" min-width="150px" />
        </el-table>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{ $t('messages.sys_button_Cancle') }}</el-button>
        <el-button type="primary" @click="saveConfirm"> {{$t('messages.sys_button_Confirm')}} </el-button>
      </div>
    </template>
  </el-dialog>
  <el-dialog v-model="batchNoDialog" :title="$t('messages.ProductionBatchList_i18')" width="800px">
    <el-form inline>
      <el-form-item :label="$t('messages.LotCode_i18')" prop="lotCode">
        <el-input v-model="lotCode" style="width: 200px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="searchHoldLot">{{$t('messages.current_search')}}</el-button>
      </el-form-item>
    </el-form>
    <el-table
      style="width: 100%"
      :data="holdLotList"
      border
      max-height="400"
      stripe
      fit
      highlight-current-row
      @row-click="rowClick"
      class="admin_table"
    >
      <el-table-column type="index" width="50" />
      <el-table-column :label="$t('messages.sys_button_Select')" width="55" fixed>
        <template #default="scope">
          <el-radio v-model="selectedBatchNo" :disabled="scope.row.holdStatus !== 'HOLD'" :label="scope.row"><i /> </el-radio>
        </template>
      </el-table-column>
      <el-table-column prop="lotCode.code" :label="$t('messages.LotCode_i18')" min-width="150" />
      <el-table-column prop="holdStatus" :label="$t('messages.BatchStatus_i18')" min-width="100px"/>
      <el-table-column prop="currentProcess.code" :label="$t('messages.SiteCode_i18')" min-width="100" />
      <el-table-column prop="currentProcess.name" :label="$t('messages.current_siteName')" min-width="100" />
      <el-table-column prop="processStatus.key" :label="$t('messages.ProcessingStatus_i18')" min-width="90">
        <template #default="{ row }">
          {{
            { 0: $t('messages.Processed_i18'), 50: $t('messages.Executed_i18'), 100: $t('messages.UnderExecution_i18'), 150: $t('messages.Outbound_i18'), 200: $t('messages.OutgoingStationCompleted_i18') }[
              row.processStatus.key
            ]
          }}
        </template>
      </el-table-column>
      <el-table-column prop="currentRoute.routeName" :label="$t('messages.Process_Route')" min-width="100" />
      <el-table-column prop="currentRoute.routeVersion" :label="$t('messages.PathVersion_i18')" min-width="90" />
      <el-table-column prop="equipmentCode" :label="$t('messages.EquipmentCode_i18')" min-width="100" />
      <el-table-column prop="productModel.productName" :label="$t('messages.current_productName')" min-width="120" />
      <el-table-column prop="productModel.productCode" :label="$t('messages.productNo')" min-width="100" />
      <el-table-column prop="productModel.version" :label="$t('messages.productVersion_i18')" min-width="90" />
      <el-table-column prop="extra.blockId" :label="$t('messages.BlockID_i18')" min-width="180" />
      <el-table-column prop="waferStatistics.cnt" :label="$t('messages.TotalNumber_i18')" min-width="70" />
      <el-table-column prop="waferStatistics.okCnt" :label="$t('messages.NumberGoodFfilms_i18')" min-width="70" />
      <el-table-column prop="waferStatistics.ngCnt" :label="$t('messages.NumberDefectiveItems_i18')" min-width="90" />
      <el-table-column prop="currentProcess.recipe?.code" :label="$t('messages.FormulaCode_i18')" min-width="90" />
      <el-table-column prop="gmtCreate" :label="$t('messages.OpeningTimeBatch_i18')" min-width="140" />
      <el-table-column prop="gmtUpdate" :label="$t('messages.UpdateTime_i18')" width="140" />
    </el-table>
    <el-pagination
      style="margin-top: 10px"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[10, 20, 30, 50]"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
    <template #footer>
      <el-button @click="handleCancel">{{ $t('messages.sys_button_Cancle') }}</el-button>
      <el-button type="primary" @click="handleConfirm">{{$t('messages.sys_button_Confirm')}}</el-button>
    </template>
  </el-dialog>
  <!--弹窗: 选择库存-->
  <el-dialog
    :title="$t('messages.SelectStock_i18')"
    v-model="materialDialogVisible"
    width="95%"
    top="5vh"
    append-to-body
    destroy-on-close
  >
    <!--选择库存的组件-->
    <InventoryQuery
      v-model:selectCodeList="selectCodeList"
      introduce
      :isTree="false"
      is-batch
      :search="materialSearch"
    />
    <template #footer>
      <el-button @click="materialDialogVisible = false">{{ $t('messages.sys_button_Cancle') }}</el-button>
      <el-button type="primary" @click="selectMaterialConfirm">{{$t('messages.sys_button_Confirm')}}</el-button>
    </template>
  </el-dialog>
</template>
<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'
import { round, cloneDeep, isEmpty } from 'lodash-es'
import InventoryQuery from '@/views/lineSideWare/inventoryQuery/index.vue'
import { ElMessageBox } from 'element-plus'

export default {
  components: { InventoryQuery },
  data() {
    return {
      saveForm: {},
      trackMap: [],
      dialogVisible: false,
      carrierGroupCodeMap: [],
      code1: '',
      carrierId: '',
      search_IN_warehouseId: '',
      warehouseStorageLocationList: [],
      carrierGroupList: [],
      carrierStatusMap: [],
      carrierModelList: [],
      productList: [],
      subRouteList: [],
      orderList: [],
      lotTypeList: [],
      sourceTypeList: [],
      holdLotList: [],
      total: 0,
      batchNoDialog: false,
      selectedBatchNo: null,
      currentPage: 1,
      pageSize: 10,
      lotCode: null,
      holdLotDetailList: [],
      materialList: [],
      materialDialogVisible: false,
      selectCodeList: [],
      monitorIdList: [],
      processList: [],
      isEmpty,
      loading: false,
    }
  },
  computed: {
    rules(){
      return {
        type: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        source: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        material: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        batchNo: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        code: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        num: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        carrierCodes: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        product: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        route: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        startProcess: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        endProcess: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        order: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        batchRemark: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      }
    },
    selectStartSiteIndex() { 
      return this.processList.findIndex(item => item.id === this.saveForm.startProcess?.id)
    },
    selectEndSiteIndex() {
      return this.processList.findIndex(item => item.id === this.saveForm.endProcess?.id)
    },
    filterProductList(){
      if(this.saveForm.type == 1 && this.monitorIdList.length > 0){
        return this.productList.filter(item => item.classifyId == this.monitorIdList[0].value)
      }
      return this.productList
    },
    showProductBatch() {
      return (
        (this.saveForm.type == 1 && this.saveForm.source == 0) ||
        this.saveForm.type == 3 ||
        this.saveForm.type == 6 ||
        this.saveForm.type == 7
      )
    },
    showMaterialBatch() {
      return (
        (this.saveForm.type == 1 && this.saveForm.source == 1) ||
        this.saveForm.type == 2 ||
        this.saveForm.type == 4 ||
        this.saveForm.type == 5
      )
    },
    materialSearch() {
      return {
        search_LIKE_materialModelCode: this.saveForm.material.materialNo,
        search_LIKE_materialModelVersion: this.saveForm.material.materialVersion,
        search_IN_warehouseId:this.search_IN_warehouseId
      }
    }
  },
  methods: {
    valueGet(key) {
      return this.saveForm
    },
    valueSet(value) {
      if (!value) {
        this.saveForm = {}
      } else {
        this.saveForm = value
      }
      this.dialogVisible = true
    },
    subRule() {
      if(this.showProductBatch){
        const list = this.holdLotDetailList.map(item => item.processStatus)
        const setList = Array.from(new Set(list))
        const bol = setList.length === 1 && setList[0] === 0
        if(!bol)this.$message.warning(this.$t('messages.PleaseSelectJumpStation_i18'))
        return bol
      }
      return true
    },
    transform() {
      return {
        type: this.saveForm.type,
        source: this.saveForm.source,
        material: JSON.stringify(this.saveForm.material),
        code: JSON.stringify(this.saveForm.code),
        num: this.saveForm.num,
        productId: this.saveForm.product.id,
        productCode: this.saveForm.product.productCode,
        routeId: this.saveForm.route.id,
        routeName: this.saveForm.route.routeName,
        startProcessId: this.saveForm.startProcess.id,
        startProcessCode: this.saveForm.startProcess.code,
        startProcessCodeName: this.saveForm.startProcess.name,
        endProcessId: this.saveForm.endProcess.id,
        endProcessCode: this.saveForm.endProcess.code,
        endProcessCodeName: this.saveForm.endProcess.name,
        orderId: this.saveForm.order.id,
        orderCode: this.saveForm.order.workOrderNo,
        status: this.saveForm.status,
        batchRemark: this.saveForm.batchRemark,
        batchNo: JSON.stringify(this.saveForm.batchNo || {}),
        carrierCodes: JSON.stringify(this.saveForm.carrierCodes || []),
      }
    },
    saveConfirm() {
      if(!this.subRule())return 
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          if (this.showMaterialBatch) {
            let field
            if(this.saveForm.carrierCodes[0].capacityUnit === this.saveForm.code[0].subUnit){
              // 辅单位进入数量比对
              field = 'subQuantity'
            }
            if(this.saveForm.carrierCodes[0].capacityUnit === this.saveForm.code[0].unitName){
              // 主单位进入数量比对
              field = 'requireCount'
            }
            if(!field)return this.$message.warning(this.$t('messages.CreateLocalLotRule2_i18'))
            let materialRequireCount = round(
              (this.saveForm.code || []).reduce((pre, cur) => {
                return pre + Number(cur[field] || 0)
              }, 0),
              3
            )
            if (materialRequireCount != this.saveForm.num)return this.$message.warning(this.$t('messages.CreateLocalLotRule3_i18'))
          }
          const data = this.transform()
          currencyApi
            .currencyPost(`LocalProductionBatchController/createLocalProductBatch`, data)
            .then((res) => {
              ElMessageBox.alert(`${this.$t('messages.NewBatchCode_i18')}：${res.data || ''}`, this.$t('messages.tip'), {
                confirmButtonText: this.$t('messages.sys_button_Confirm'),
                callback: () => {
                  this.dialogVisible = false
                  this.$message.success(this.$t('messages.sys_$message_success_save'))
                  this.$emit('getList')
                },
              })
            })
        }
      })
    },
    handleAddCarrier() {
      if (!this.saveForm.carrierCodes) this.saveForm.carrierCodes = []
      this.saveForm.carrierCodes.push({
        carrierCode: null,
        num: null,
        capacityUnit: null,
      })
    },
    handleDeleteCarrier(index) {
      this.saveForm.carrierCodes.splice(index, 1)
    },
    getProductList() {
      currencyApi.currencyPost('ProductModelController/selectLatest?page=1&rows=1000',{productStatus:2}).then(res => {
        this.productList = res.data || []
      })
    },
    remoteMethod(query) {
      if (query) {
        this.getMaterialList(query)
      } else {
        this.materialList = []
      }
    },
    getMaterialList(query) {
      this.loading = true
      const params = { 
        pageKey: 'df720eaf',
        'materialNo.LIKE': query,
        page: 1,
        rows: 200,
      }
      if(this.saveForm.type == 1)params['type.LIKE'] = 'monitor'
      currencyApi
        .currencyPost(`GeneralController/selectPage?pageKey=df720eaf&page=1&rows=200`, params)
        .then((res) => {
          this.materialList = res.data
        })
        .finally(() => {
          this.loading = false
        })
    },
    getOrderList() {
      let data = {
        pageKey: 'productionOrder',
        'productNo.EQ': this.saveForm.product.productCode,
        'productVersion.EQ': this.saveForm.product.materialVersion,
      }
      if (this.saveForm.type == 1) {
        data['workOrderTypeNo.EQ'] = 99
        delete data['productNo.EQ']
        delete data['productVersion.EQ']
      }
      currencyApi
        .currencyPost('GeneralController/selectList?pageKey=productionOrder', data)
        .then((res) => {
          this.orderList = res.data || []
          if (this.saveForm.type == 1 && this.orderList.length) {
            this.saveForm.order = this.orderList[0]
          }
        })
    },
    async handleProductChange(product) {
      if(this.saveForm.type == 6){
        const res = await currencyApi.currencyGet(`ProductModelController/detail/${product.id}`)
        if(!res.data.subRoute)return this.$message.warning(this.$t('messages.CreateLocalLotRule4_i18'))
        this.subRouteList = res.data.subRoute || []
        // this.saveForm.route = res.data.subRoute[0]
        // this.processList = res.data.subRoute?.processes
      }else{
        this.saveForm.route = product.mainRoute
        this.processList = product.mainRoute.processes
        this.saveForm.startProcess = null
        this.saveForm.endProcess = this.processList?.[this.processList.length - 1]
        this.getOrderList()
      }
      this.saveForm.order = null
    },
    getRouteInfo(){
      this.processList = this.saveForm.route.processes
      this.saveForm.startProcess = null
      this.saveForm.endProcess = this.processList?.[this.processList.length - 1]
      this.getOrderList()
    },
    async handleCarrierCodeChange(carrierCode, index) {
      if(!carrierCode) return this.$message.warning(this.$t('messages.CreateLocalLotRule5_i18'))
      this.saveForm.carrierCodes[index].carrierCode = carrierCode.toLocaleUpperCase()
      if (
        this.saveForm.carrierCodes.some(
          (item, itemIndex) => itemIndex != index && item.carrierCode == carrierCode
        )
      ) {
        this.saveForm.carrierCodes[index].carrierCode = null
        return this.$message.warning(this.$t('messages.CreateLocalLotRule6_i18'))
      }
      try {
        let res = await currencyApi.currencyGet('BizLotController/getWafersByCarrierCode', {
          carrierCode,
        })
        if (res.data.length > 0) {
          this.saveForm.carrierCodes[index].carrierCode = null
          return this.$message.error(this.$t('messages.CreateLocalLotRule7_i18'))
        }

        let resCheck = await currencyApi.currencyGet('BizStationController/checkCarrierStatus', {
          carrierCodes: carrierCode,
        })
        if (resCheck.code != 200) {
          this.saveForm.carrierCodes[index].carrierCode = null
          return this.$message.error(this.$t('messages.CreateLocalLotRule7_i18'))
        }
        if(!resCheck.data || !resCheck.data[0].capacityUnit){
          this.saveForm.carrierCodes[index].carrierCode = null
          return this.$message.error(this.$t('messages.CreateLocalLotRule8_i18'))
        }
        const list = this.saveForm.carrierCodes.filter(item => item.carrierCode && item.carrierCode != carrierCode)
        if(resCheck.data && resCheck.data[0].capacityUnit && this.saveForm.carrierCodes.length > 1 && list.length > 0 && list[0].capacityUnit != resCheck.data[0].capacityUnit){
          this.saveForm.carrierCodes[index].carrierCode = null
          return this.$message.error(this.$t('messages.CreateLocalLotRule9_i18'))
        }
        this.saveForm.carrierCodes[index].capacityUnit = resCheck.data[0].capacityUnit
      } catch (err) {
        this.saveForm.carrierCodes[index].carrierCode = null
      }
    },
    rowClick(row) {
      if(row.holdStatus === 'HOLD') return
      this.selectedBatchNo = row
    },
    async handleBatchNoFocus() {
      if (this.batchNoDialog) return
      this.batchNoDialog = true
      this.selectedBatchNo = null
      this.lotCode = null
      this.searchHoldLot()
    },
    searchHoldLot() {
      this.currentPage = 1
      this.fetchHoldLot()
    },
    fetchHoldLot() {
      currencyApi
        .currencyGet('BizLotController/lot/pageV1', {
          page: this.currentPage,
          pageSize: this.pageSize,
          orderRule: 'gmtUpdate_desc',
          lotCode: this.lotCode,
          holdStatus: "HOLD"
        })
        .then((res) => {
          this.holdLotList = res.data?.records || []
          this.total = res.data?.total || 0
        })
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.fetchHoldLot()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchHoldLot()
    },
    handleCancel() {
      this.batchNoDialog = false
    },
    async handleConfirm() {
      this.saveForm.batchNo = this.selectedBatchNo
      this.fetchHoldLotDetail()
      this.batchNoDialog = false
    },
    fetchHoldLotDetail() {
      if (!this.saveForm.batchNo?.id) return (this.holdLotDetailList = [])
      currencyApi
        .currencyGet(`BizLotController/subLot/list?parentId=${this.saveForm.batchNo?.id}`)
        .then((res) => {
          const list = []
          const subLots = []
          if (res.data) {
            res.data.forEach((element) => {
              list.push({
                id: element.id,
                subLotId: element.lotCode.lotId,
                subLotCode: element.lotCode.code,
                lotCode: this.saveForm.batchNo?.lotCode?.code,
                processStatus: element.processStatus.key,
                status: element.status.key,
                stationName: element.currentProcess.name,
                carrierCode: element.carrierCode,
                cnt: element.waferStatistics.cnt,
                ngCnt: element.waferStatistics.ngCnt,
                hold: element.extra.hold,
                routeName: element.currentRoute?.routeName,
                routeVersion: element.currentRoute?.routeVersion,
              })
              subLots.push({
                id: element.id,
                wafers: element.wafers,
                waferStatistics: element.waferStatistics,
                carrierCode: element.carrierCode,
              })
            })
          }
          this.holdLotDetailList = list
          this.saveForm.num = list.reduce((a, b) => a + b.cnt, 0)
          this.subRule()
          this.saveForm.batchNo.subLots = subLots
        })
    },
    getNum(){
      this.saveForm.source == 0 && this.holdLotDetailList.length > 0 ? this.saveForm.num = this.holdLotDetailList.reduce((a, b) => a + b.cnt, 0) : this.saveForm.num = 0
    },
    handleSelectMaterial() {
      if (!this.saveForm.material) return this.$message.warning(this.$t('messages.CreateLocalLotRule10_i18'))
      this.materialDialogVisible = true
    },
    // 选择库存弹窗 - 确认
    selectMaterialConfirm() {
      if (this.selectCodeList.length === 0) return this.$message.warning(this.$t('messages.CreateLocalLotRule11_i18'))
      const subList = this.selectCodeList.filter(item => (item.quantity || item.quantity > 0) && item.unitName)
      const batchNoList = this.selectCodeList.filter(item => item.batchNo)
      if(batchNoList.length !== this.selectCodeList.length) return this.$message.warning(this.$t('messages.CreateLocalLotRule24_i18'))
      if(subList.length !== this.selectCodeList.length) return this.$message.warning(this.$t('messages.CreateLocalLotRule12_i18'))
      const ruleList = this.selectCodeList.filter(item => item.unitName === this.selectCodeList[0].unitName && item.subUnit == this.selectCodeList[0].subUnit)
      if(ruleList.length !== this.selectCodeList.length) return this.$message.warning(this.$t('messages.CreateLocalLotRule13_i18'))
      this.materialDialogVisible = false
      this.saveForm.code = cloneDeep(this.selectCodeList)
    },
    resetForm() {
      this.saveForm = {}
      this.selectCodeList = []
    },
  },
  async mounted() {
    getSelecteDatas('LocalProductionType', this.lotTypeList)
    getSelecteDatas('LocalBatchSource', this.sourceTypeList)
    getSelecteDatas('monitorId', this.monitorIdList)
    await getSelecteDatas('warehouseStorageLocation', this.warehouseStorageLocationList)
    const list = this.warehouseStorageLocationList.filter(item => item.name === '包装调拨' || item.name === '不良品库')
    if(list.length > 0){
      const nameList = list.map(item => item.value)
      await currencyApi.currencyGet('warehouse/model/findByNames',{names:nameList.join(',')}).then(res => {
        this.search_IN_warehouseId = res.data.map(item => item.id).join(',')
      })
    }
    this.getProductList()
  },
  watch: {
    'saveForm.carrierCodes': {
      handler(val) {
        this.saveForm.num = round(
          (val || []).reduce((pre, cur) => {
            return pre + Number(cur.num || 0)
          }, 0),
          3
        )
      },
      deep: true,
      immediate: true,
    },
    dialogVisible: {
      handler(val) {
        if (val) {
          this.resetForm()
        }
      },
      deep: true,
      immediate: true,
    },
  },
}
</script>
<style lang="less" scoped>
.row-form {
  display: flex;
}

.carrierCodes-container {
  width: 100%;
  padding: 10px;
  border: 1px dashed #ccc;
  overflow: auto;

  .carrierCodes-line {
    display: flex;
    gap: 5px;
    align-items: flex-start;
  }
}

.localLot-container {
  display: flex;
  gap: 20px;
  .localLot-left {
  }
  .localLot-right {
    width: calc(50% - 10px);
  }
}
</style>