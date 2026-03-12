<template>
  <el-dialog
    v-model="dialogVisible"
    title="创建本地批次"
    :width="showProductBatch ? '1000px' : '600px'"
    destroy-on-close
  >
    <div class="localLot-container">
      <el-form
        class="localLot-left"
        :style="{ width: showProductBatch ? 'calc(50% - 10px)' : '100%' }"
        :model="saveForm"
        ref="saveForm"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="批次类别" prop="type">
          <el-select v-model="saveForm.type" filterable style="width: 100%">
            <el-option
              v-for="item in lotTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item v-if="saveForm.type == 1" label="来源类型" prop="source">
          <el-select v-model="saveForm.source" filterable style="width: 100%">
            <el-option
              v-for="item in sourceTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item v-if="showProductBatch" label="生产批次" prop="batchNo">
          <el-input
            :value="saveForm.batchNo?.lotCode?.code"
            @click="handleBatchNoFocus"
            clearable
            readonly
          />
        </el-form-item>

        <template v-if="showMaterialBatch">
          <el-form-item :label="$t('messages.current_materialCode')" prop="material">
            <el-select
              v-model="saveForm.material"
              value-key="id"
              style="width: 100%"
              filterable
              clearable
            >
              <el-option
                v-for="(item, index) in materialList"
                :key="index"
                :label="`${item.materialName}（${item.materialNo}:${item.materialVersion}）`"
                :value="item"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="物料批次号" prop="code">
            <el-button>选择库存</el-button>
            <div class="carrierCodes-container">
              <div
                class="carrierCodes-line"
                v-for="(item, index) in saveForm.carrierCodes"
                :key="index"
              >
                <el-form-item
                  label=""
                  :prop="'carrierCodes.' + index + '.carrierCode'"
                  :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                  style="padding: 0px"
                >
                  <el-input
                    v-model="item.carrierCode"
                    placeholder="载具编码"
                    @change="handleCarrierCodeChange(item.carrierCode, index)"
                  />
                </el-form-item>
                <el-form-item
                  label=""
                  :prop="'carrierCodes.' + index + '.num'"
                  :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                >
                  <el-input v-model="item.num" placeholder="片子数量" />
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
          <el-form-item label="批次目标数量" prop="num">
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
                  :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                  style="padding: 0px"
                >
                  <el-input
                    v-model="item.carrierCode"
                    placeholder="载具编码"
                    @change="handleCarrierCodeChange(item.carrierCode, index)"
                  />
                </el-form-item>
                <el-form-item
                  label=""
                  :prop="'carrierCodes.' + index + '.num'"
                  :rules="[{ required: true, message: '必填项', trigger: 'blur' }]"
                >
                  <el-input v-model="item.num" placeholder="片子数量" />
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

        <el-form-item :label="$t('messages.productNo')" prop="product">
          <el-select
            v-model="saveForm.product"
            value-key="id"
            style="width: 100%"
            @change="handleProductChange"
            filterable
          >
            <el-option
              v-for="(item, index) in productList"
              :key="index"
              :label="`${item.productName}--版本:${item.version}`"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.Process_Route')" prop="route">
          <el-input
            :value="
              saveForm.route
                ? `${saveForm.route?.routeName || '无'}--版本:${
                    saveForm.route?.routeVersion || '无'
                  }`
                : ''
            "
            disabled
          />
        </el-form-item>
        <el-form-item label="起始站点" prop="startProcess">
          <el-select v-model="saveForm.startProcess" value-key="id" filterable>
            <el-option
              v-for="(item, index) in processList"
              :key="index"
              :label="item.name"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="结束站点" prop="endProcess">
          <el-select v-model="saveForm.endProcess" value-key="id" filterable>
            <el-option
              v-for="(item, index) in processList"
              :key="index"
              :label="item.name"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="生产工单" prop="order">
          <el-select v-model="saveForm.order" value-key="id" filterable>
            <el-option
              v-for="(item, index) in orderList"
              :key="index"
              :label="item.workOrderNo"
              :value="item"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <div class="localLot-right" v-if="showProductBatch">
        <div style="font-weight: bold; margin-bottom: 10px">{{$t('messages.ProductionBatchInfo_i18')}}</div>
        <el-table :data="holdLotDetailList" border stripe fit class="admin_table">
          <el-table-column type="index" width="50" />
          <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="150px" />
          <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')" min-width="150px" />
          <el-table-column prop="carrierCode" :label="$t('messages.VehicleCoding_i18')" min-width="100px" />
          <el-table-column prop="cnt" :label="$t('messages.numberPieces_i18')" min-width="80px" />
          <el-table-column prop="ngCnt" :label="$t('messages.NumberDefectiveProduct_i18')" min-width="100px" />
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
      <el-form-item :label="$t('messages.LotCode_i18')">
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
      <el-table-column :label="$t('messages.craft_materialMatchingPlan_dialog_SelectDataDialog_select')" width="55" fixed>
        <template #default="scope">
          <el-radio v-model="selectedBatchNo" :label="scope.row"><i /> </el-radio>
        </template>
      </el-table-column>
      <el-table-column prop="lotCode.code" :label="$t('messages.LotCode_i18')" min-width="150" />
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
      <el-table-column prop="waferStatistics.cnt" :label="$t('messages.TotalNumberFilms_i18')" min-width="70" />
      <el-table-column prop="waferStatistics.okCnt" :label="$t('messages.QualifiedQuantity_i18')" min-width="70" />
      <el-table-column prop="waferStatistics.ngCnt" :label="$t('messages.NumberDefectiveProduct_i18')" min-width="90" />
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
      <el-button @click="handleCancel">{{$t('messages.current_close')}}</el-button>
      <el-button type="primary" @click="handleConfirm">确 定</el-button>
    </template>
  </el-dialog>
</template>
<script>
export default {
  data() {
    return {
      saveForm: {},
      trackMap: [],
      dialogVisible: false,
      carrierGroupCodeMap: [],
      code1: '',
      carrierId: '',
      carrierGroupList: [],
      carrierStatusMap: [],
      carrierModelList: [],
      rules: {
        type: [{ required: true, message: '必填项', trigger: 'blur' }],
        source: [{ required: true, message: '必填项', trigger: 'blur' }],
        batchNo: [{ required: true, message: '必填项', trigger: 'blur' }],
        code: [{ required: true, message: '必填项', trigger: 'blur' }],
        num: [{ required: true, message: '必填项', trigger: 'blur' }],
        carrierCodes: [{ required: true, message: '必填项', trigger: 'blur' }],
        product: [{ required: true, message: '必填项', trigger: 'blur' }],
        route: [{ required: true, message: '必填项', trigger: 'blur' }],
        startProcess: [{ required: true, message: '必填项', trigger: 'blur' }],
        endProcess: [{ required: true, message: '必填项', trigger: 'blur' }],
        order: [{ required: true, message: '必填项', trigger: 'blur' }],
      },
      productList: [],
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
    }
  },
  computed: {
    showProductBatch() {
      return (
        (this.saveForm.type == 1 && this.saveForm.source == 0) ||
        this.saveForm.type == 3 ||
        this.saveForm.type == 6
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
    transform() {
      return {
        type: this.saveForm.type,
        source: this.saveForm.source,
        code: this.saveForm.code,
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
        batchNo: JSON.stringify(this.saveForm.batchNo || {}),
        carrierCodes: JSON.stringify(this.saveForm.carrierCodes || []),
      }
    },
    saveConfirm() {
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          const data = this.transform()
          this.currencyApi
            .currencyPost(`LocalProductionBatchController/createLocalProductBatch`, data)
            .then((res) => {
              this.dialogVisible = false
              this.$message.success(this.$t('messages.sys_$message_success_save'))
              this.getList()
            })
        }
      })
    },
    handleAddCarrier() {
      if (!this.saveForm.carrierCodes) this.saveForm.carrierCodes = []
      this.saveForm.carrierCodes.push({
        carrierCode: null,
        num: null,
      })
    },
    handleDeleteCarrier(index) {
      this.saveForm.carrierCodes.splice(index, 1)
    },
    getProductList() {
      this.currencyApi
        .currencyPost('GeneralController/selectList?pageKey=productmodel', {
          pageKey: 'productmodel',
          "productStatus.EQ": 2
        })
        .then((res) => {
          this.productList = res.data || []
        })
    },
    getMaterialList() {
      this.currencyApi
        .currencyPost(`GeneralController/selectList?pageKey=df720eaf`, {
          pageKey: 'df720eaf',
          'type.NE': 'product',
        })
        .then((res) => {
          this.materialList = res.data
        })
    },
    getOrderList() {
      let data = {
        pageKey: 'productionOrder',
        'productNo.EQ': this.saveForm.product.productCode,
        'productVersion.EQ': this.saveForm.product.materialVersion,
      }
      if (this.saveForm.type == 1) data['workOrderTypeNo.EQ'] = 99
      this.currencyApi
        .currencyPost('GeneralController/selectList?pageKey=productionOrder', data)
        .then((res) => {
          this.orderList = res.data || []
        })
    },
    handleProductChange(product) {
      this.saveForm.route = product.mainRoute
      this.processList = product.mainRoute.processes
      this.saveForm.startProcess = null
      this.saveForm.endProcess = null
      this.getOrderList()
      this.saveForm.order = null
    },
    async handleCarrierCodeChange(carrierCode, index) {
      if(!carrierCode) return this.$message.warning('请输入片篮编码')
      this.saveForm.carrierCodes[index].carrierCode = carrierCode.toLocaleUpperCase()
      if (
        this.saveForm.carrierCodes.some(
          (item, itemIndex) => itemIndex != index && item.carrierCode == carrierCode
        )
      ) {
        this.saveForm.carrierCodes[index].carrierCode = null
        return this.$message.warning('片篮不能重复')
      }
      try {
        let res = await this.currencyApi.currencyGet('BizLotController/getWafersByCarrierCode', {
          carrierCode,
        })
        if (res.data.length > 0) {
          this.saveForm.carrierCodes[index].carrierCode = null
          return this.$message.error('当前片篮不为空')
        }

        let resCheck = await this.currencyApi.currencyGet(
          'BizStationController/checkCarrierUsable',
          {
            carrierCodes: carrierCode,
          }
        )
        if (resCheck.code != 200) {
          this.saveForm.carrierCodes[index].carrierCode = null
          return this.$message.error('当前片篮不为空')
        }
      } catch (err) {
        this.saveForm.carrierCodes[index].carrierCode = null
      }
    },
    rowClick(row) {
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
      this.currencyApi
        .currencyGet('BizLotController/getHoldLot', {
          page: this.currentPage,
          rows: this.pageSize,
          orderRule: 'gmtUpdate_desc',
          lotCode: this.lotCode,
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
      this.currencyApi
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
          this.saveForm.batchNo.subLots = subLots
        })
    },
  },
  mounted() {
    this.getSelecteDatas('LocalProductionType', this.lotTypeList)
    this.getSelecteDatas('LocalBatchSource', this.sourceTypeList)
    this.getProductList()
    this.getMaterialList()
  },
  watch: {
    'saveForm.carrierCodes': {
      handler(val) {
        this.saveForm.num = this.round(
          (val || []).reduce((pre, cur) => {
            return pre + Number(cur.num || 0)
          }, 0),
          3
        )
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