<template>
  <div class="admin_wrapper" style="height: 100%">
    <el-form :inline="true" :model="searchForm" style="width: 100%" @keyup.enter.native="fetchData" @submit.native.prevent>
      <div class="search-header-style">
        <el-form-item :label="$t('messages.LotCode_i18')">
          <el-input v-model="searchForm['lotCode']" />
        </el-form-item>
        <el-form-item class="form-seach-button">
          <el-button type="primary" @click="fetchData">
            <el-icon>
              <Search></Search>
            </el-icon>
            {{$t('messages.current_search')}}
          </el-button>
        </el-form-item>
      </div>
    </el-form>
    <div class="admin-table-wrap">
      <div
        :style="{
          backgroundColor: color,
          fontSize: '18px',
          textAlign: 'right',
          padding: '0px 10px',
        }"
      >
        {{ lotInfo?.dopants }}
      </div>
      <div class="measurement-input">
        <el-row>
          <el-col>
            <fieldset class="batch-border">
              <legend>{{$t('messages.batchInfo')}}</legend>
              <el-table
                :data="isEmpty(lotInfo) ? [] : [lotInfo]"
                auto-fit-column
                border
                stripe
                fit
                height="67x"
                style="width: 100%"
                highlight-current-row
              >
                <el-table-column :label="$t('messages.print_batchNo')" prop="routerxLot$currentLotCode" min-width="120" />
                <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="120" />
                <el-table-column :label="$t('messages.numberPieces_i18')" prop="routerxLot$cnt" min-width="100" />
                <el-table-column :label="$t('messages.current_productCode')" prop="productCode" min-width="120" />
                <el-table-column :label="$t('messages.productType')" prop="productType" min-width="100" />
                <el-table-column :label="$t('messages.customerName')" prop="customerName" min-width="100" />
                <el-table-column :label="$t('messages.current_dopant')" prop="dopants" min-width="100" />
                <el-table-column :label="$t('messages.Process_Route')" prop="routerxRouterConfig$name" min-width="140">
                  <template #default="scope">
                    <el-tag
                      >{{ scope.row.routerxRouterConfig$name }}:{{
                        scope.row.routerxRouterConfig$version
                      }}</el-tag
                    >
                  </template>
                </el-table-column>
              </el-table>
            </fieldset>
          </el-col>
          <el-col>
            <fieldset class="batch-border">
              <legend>{{$t('messages.ProcessTraceability_i18')}}</legend>
              <div class="flow-header">
                <el-select
                  v-model="processId"
                  style="width: 250px"
                  @change="handleRouteChange"
                  :placeholder="$t('messages.PleaseSelectSite_i18')"
                >
                  <el-option
                    v-for="(item, index) in routes"
                    :key="index"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
                <div class="tags">
                  <el-tag class="ef-node-switch1" style="background-color: #ffffff">{{$t('messages.processFlowText_i18')}}</el-tag>
                  <el-tag class="ef-node-switch2" style="background-color: #ffffff">{{$t('messages.processFlowText1_i18')}}</el-tag>
                  <el-tag style="background-color: #d7d7d7; color: #565758">{{$t('messages.ProcessedSites_i18')}}</el-tag>
                  <el-tag style="background-color: #82cfff; color: #565758">{{$t('messages.CurrentSite_i18')}}</el-tag>
                  <el-tag style="background-color: #ffffff; color: #565758">{{$t('messages.UnprocessedSite_i18')}}</el-tag>
                </div>
              </div>
              <PreviewFlow
                ref="previewFlow"
                v-show="flowData.nodeList.length"
                :show-data="flowData"
                :height="300"
                @clickNode="handleChangeIndex"
              />
              <el-divider></el-divider>
              <el-tabs v-if="processId" v-model="activeName">
                <el-tab-pane label="站点加工记录" name="process">
                  <h3 style="font-weight: bold">子批次</h3>
                  <div style="padding: 20px">
                    <el-table
                      :data="subLotData"
                      auto-fit-column
                      border
                      stripe
                      fit
                      style="width: 100%"
                      highlight-current-row
                      @row-click="handleRowClick"
                    >
                      <el-table-column type="index" width="60" />
                      <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="currentLotCode" min-width="180" />
                      <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="100" />
                      <el-table-column :label="$t('messages.numberPieces_i18')" prop="waferStatistics.cnt" min-width="80" />
                      <el-table-column :label="$t('messages.jumpStation_station')" prop="processCode" min-width="100" />
                      <el-table-column :label="$t('messages.Equipment_i18')" prop="equipmentCode" min-width="100" />
                      <el-table-column :label="$t('messages.ProcessFormula_i18')" prop="recipeCode" min-width="100" />
                      <!-- <el-table-column :label="$t('messages.ProcessingStatus_i18')" prop="status" min-width="80">
                      <template #default="{ row }">
                        {{
                          {
                            0: '待加工',
                            50: '待执行',
                            100: '执行中',
                            150: '待出站',
                            200: '已出站',
                          }[row.status]
                        }}
                      </template>
                    </el-table-column> -->
                      <el-table-column :label="$t('messages.ArrivalTime_i18')" prop="inStationTime" min-width="140" />
                      <el-table-column :label="$t('messages.DepartureTime_i18')" prop="outStationTime" min-width="140" />
                      <el-table-column :label="$t('messages.updateUser')" prop="createUser" min-width="80" />
                    </el-table>
                  </div>
                  <MeasureParamComponent ref="measureParamComponent" />
                  <ProcessParamComponent ref="processParamComponent" />
                  <RemarkComponent ref="remarkComponent" />
                </el-tab-pane>
                <el-tab-pane :label="$t('messages.BillMaterials_i18')" name="bom">
                  <el-empty />
                </el-tab-pane>
                <el-tab-pane :label="$t('messages.BatchOperationHistory_i18')" name="operate">
                  <el-empty />
                </el-tab-pane>
                <el-tab-pane :label="$t('messages.ProcessOperationSpecifications_i18')" name="sop">
                  <el-table
                    :data="remarkTableData"
                    style="width: 100%"
                    height="600px"
                    border
                  >
                    <el-table-column :label="$t('messages.Theme_i18')" prop="theme"/>
                    <el-table-column :label="$t('messages.Content_i18')" prop="value"/>
                  </el-table>
                </el-tab-pane>
              </el-tabs>
            </fieldset>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import StationComponent from '@/views/dataConfig/batchRun/components/stationComponent'
import CarrierComponent from '@/views/dataConfig/batchRun/components/carrierComponent'
import RemarkComponent from '@/views/dataConfig/batchRun/components/remarkComponent'
import MeasureParamComponent from '@/views/dataConfig/batchRun/components/measureParamComponent'
import ProcessParamComponent from '@/views/dataConfig/batchRun/components/processParamComponent'
import PreviewFlow from '@/components/ef/preview_flow'
import { getSelecteDatas } from '@/utils/select' //字典接口
import { isEmpty } from 'lodash-es'

const flowColumnNum = 7
const flowCoulumnInterval = 220
const flowRowInterval = 70

export default {
  name: 'MeasurementInput',
  components: {
    StationComponent,
    CarrierComponent,
    RemarkComponent,
    MeasureParamComponent,
    ProcessParamComponent,
    PreviewFlow,
  },
  data() {
    return {
      tableData: [],
      remarkTableData: [],
      lotCode: '',
      tableDataList: [],
      selectTableList: [],
      rules: {
        reverseMode: [{ required: true, message: '请选择换卡模式', trigger: 'blur' }],
      },
      activeName: null,
      flowData: {
        nodeList: [],
        lineList: [],
      },
      processId: null,
      routes: [],
      subLotData: [],
      measurementParameterData: [],
      ERecordColorList: [],
      color: '#fff',
      originalMeasureList: [],
      originalProcessList: [],
      searchForm: {},
      lotInfo: {},
      isEmpty,
      productData: {},
    }
  },
  computed: {
    visibleDialog: {
      get() {
        return this.visible
      },
      set(value) {
        this.$emit('update:visible', value)
      },
    },
  },
  mounted() {
    this.init()
  },
  methods: {
    async init() {
      await getSelecteDatas('ERecordColor', this.ERecordColorList)
    },
    getTableInfo(params, key = 'tableData') {
      currencyApi.currencyGet('BizLotController/subLot/list', params).then((res) => {
        (res.data || []).forEach((item) => {
          item.lotId = this.lotInfo.routerxLot$currentLotCode
          item.selctTableList = []
          item.cnt = item.waferStatistics.cnt
          item.ngCnt = item.waferStatistics.ngCnt
        })
        this[key] = res.data
      })
    },
    async handleChangeIndex(i) {
      let lotId = this.flowData.nodeList[i].lotId || this.lotInfo.routerxLot$id
      this.processId = this.flowData.nodeList[i].id
      let processCode = this.flowData.nodeList[i].code
      this.activeName = 'process'

      const processData = this.productData?.mainRoute?.processes?.find(item => item.code === processCode)
      this.remarkTableData = processData?.remarkList || []

      const resGetFormData = await currencyApi.currencyPost('BizERecordController/getFormData', {
        processCode,
        formType: 1,
        lotId,
      })
      let data = resGetFormData.data?.[0]
      let measure = JSON.parse(data?.measure || '{}')
      let process = JSON.parse(data?.process || '{}')
      let remark = JSON.parse(data?.remark || '{}')
      let batch = JSON.parse(data?.batch || '{}')
      this.originalMeasureList = measure.paramsList || []
      this.originalProcessList = process.paramsList || []
      this.$refs['remarkComponent']?.valueSet(remark)
      this.$refs['measureParamComponent']?.valueSet(measure.paramsList)
      this.$refs['processParamComponent']?.valueSet(process.paramsList)

      const resGetSubLotData = await currencyApi.currencyPost(
        'BizERecordController/getSubLotData',
        {
          processCode,
          formType: 1,
          lotId,
          processId: this.processId,
        }
      )
      this.subLotData = (resGetSubLotData.data || []).map((item) => ({
        ...item,
        recipeCode: batch?.recipeCode,
      }))
      this.getRemark()
    },
    async getRemark() {
      const params = {
        ['productModelId']: this.lotInfo.routerxLot$productId,
        ['processId']: this.lotInfo.routerxProcessConfig$id,
        lotId: this.lotInfo.routerxLot$currentLotCode,
        routeId: this.lotInfo.routerxRouterConfig$id,
      }
      let stationRemarkRes = await currencyApi.currencyGet('BizStationController/getRemark', params)
      const params1 = {
        ['lotId.EQ']: this.lotInfo.routerxLot$currentLotCode,
      }
      let lotRemarkRes = await currencyApi
        .currencyPost('GeneralController/selectList?pageKey=80c6d06f', params1)
      this.$refs['remarkComponent']?.valueSet({
        stationRemarkList: stationRemarkRes.data || [],
        lotRemarkList: lotRemarkRes.data || [],
      })
    },
    handleRouteChange(val) {
      this.$refs?.previewFlow?.clickNode('show_' + val)
    },
    handleRowClick(row) {
      let measureList = this.originalMeasureList.filter((item) => item.subLotId == row.currentLotCode)
      let processList = this.originalProcessList.filter((item) => item.subLotId == row.currentLotCode)
      this.$refs['measureParamComponent']?.valueSet(measureList)
      this.$refs['processParamComponent']?.valueSet(processList)
    },
    resetData() {
      this.activeName = null
      this.flowData = {
        nodeList: [],
        lineList: [],
      }
      this.processId = null
      this.routes = []
      this.subLotData = []
      this.color = '#fff'
      this.lotInfo = {}
      this.$refs?.previewFlow?.clearClickNode()
    },
    async fetchData() {
      if (!this.searchForm['lotCode']) return this.$message.warning('请输入批次编码')
      this.resetData()
      const res = await currencyApi.currencyGet(`BizLotController/lot/pageV1?pageSize=1&page=1`, {
        ...this.searchForm,
        status: '50,70,100',
      })
      const list = []
      if (res.data && res.data.records) {
        res.data.records.forEach((element) => {
          list.push({
            id: element.id,
            carrierCode: element.carrierCode,
            equipmentCode: element.equipmentCode,
            equipmentId: element.equipmentId,
            equipmentName: element.eqpPageItemRespVo?.eqpName,
            routerxLot$id: element.id,
            routerxLot$productId: element.productModel?.id,
            productCode: element.productModel?.productCode,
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
          })
        })
      }

      if (list.length == 0) return this.$message.warning('未查询到当前批次编码的数据')

      this.lotInfo = list[0]
      this.searchForm['lotCode'] = this.lotInfo.routerxLot$currentLotCode

      this.color =
        this.ERecordColorList.find((item) => item.name == this.lotInfo?.dopants)?.value || '#fff'

      const params = { parentId: this.lotInfo['routerxLot$id'], ['status']: 50 }
      this.getTableInfo(params)

      currencyApi
        .currencyGet('BizERecordController/getProductionData', {
          productId: this.lotInfo.routerxLot$productId,
        })
        .then((res) => {
          this.productData = res.data || {}
        })

      currencyApi
        .currencyPost('BizERecordController/getRouteData', this.lotInfo?.originalData || {})
        .then((res) => {
          this.routes = res.data || []

          let lastPassedIndex = this.routes.findLastIndex((item) => item.passed == 1)
          let nodeList = this.routes.map((item, index) => {
            let columnIndex = Math.floor(index / flowColumnNum)

            let isOdd = columnIndex % 2 == 0
            let left =
              (isOdd
                ? (index % flowColumnNum) * flowCoulumnInterval
                : (flowColumnNum - 1 - (index % flowColumnNum)) * flowCoulumnInterval) + 'px'

            let top = columnIndex * flowRowInterval + 'px'
            return {
              ...item,
              left,
              top,
              viewOnly: true,
              lastPassed: index == lastPassedIndex,
            }
          })

          let lineList = []
          this.routes.forEach((item, index) => {
            let nextItem = this.routes[index + 1]
            if (nextItem)
              lineList.push({
                from: item.id,
                to: nextItem.id,
              })
          })

          this.flowData = {
            nodeList,
            lineList,
          }
        })
    },
  },
}
</script>

<style lang="scss" scoped>
.measurement-input {
  padding-bottom: 20px;
  .batch-border {
    min-width: 100%;
    border: 1px solid #333; /* 粗边框 */
    border-radius: 8px; /* 圆角 */
    position: relative;
  }

  legend {
    font-weight: bold;
    padding: 0 10px;
    font-size: 20px;
    color: #444;
  }
}
.flow-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .tags {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  margin-bottom: 20px;
}
</style>
