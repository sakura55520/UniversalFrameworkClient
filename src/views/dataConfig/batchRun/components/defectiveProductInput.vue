<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    fullscreen
  >
    <div class="measurement-input">
      <el-form ref="formRef" :model="saveFromData" :inline="true">
        <el-row>
          <el-col>
            <StationComponent :lotInfo="lotInfo"></StationComponent>
          </el-col>
          <fieldset class="batch-border">
            <legend>{{$t('messages.batchInfo')}}</legend>
            <el-form-item :label="$t('messages.LotCode_i18')" prop="lotId">
              <el-input
                disabled
                v-model="saveFromData['lotId']"
                style="width: 150px"
                size="large"
                clearable
              />
            </el-form-item>
            <el-form-item :label="$t('messages.productNo')" prop="productCode">
              <el-input
                disabled
                v-model="saveFromData['productCode']"
                style="width: 150px"
                size="large"
                clearable
              />
            </el-form-item>
            <el-form-item :label="$t('messages.current_productName')" prop="productName">
              <el-input
                disabled
                v-model="saveFromData['productName']"
                style="width: 350px"
                size="large"
                clearable
              />
            </el-form-item>
            <div class="container">
              <!-- 左边显示 -->
              <div class="leftContainer">
                <!-- table1 -->
                <div class="leftTableOneContain">
                  <div class="headerContain">{{$t('messages.SourceFilmBasket_i18')}}</div>
                  <!-- 表格 -->
                  <el-table
                    :data="tableDataOne"
                    @row-click="sourceTableRowClick"
                    style="width: 100%"
                    highlight-current-row
                    :row-class-name="tableRowClassName"
                    max-height="300"
                  >
                    <!-- <el-table-column prop="" label="Port ID" width="100" /> -->
                    <el-table-column prop="carrierCode" :label="$t('messages.SourceFilmBasket_i18')" min-width="120" />
                    <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="180" />
                    <el-table-column
                      prop="okCnt"
                      :formatter="calcQualifiedCoutn"
                      :label="$t('messages.QualityProduct_i18')"
                      min-width="80"
                    />
                    <el-table-column
                      prop="ngCnt"
                      :formatter="calcUnqualifiedCoutn"
                      :label="$t('messages.defectiveProduct_i18')"
                      min-width="100"
                    />
                  </el-table>
                </div>
                <!-- table2 -->
                <div class="leftTableTwoContain">
                  <div class="headerContain">
                    <div>
                      <el-button type="primary" class="innerBtn" @click="setAllBad(2)"
                        >{{$t('messages.batchDefect_i18')}}</el-button
                      >
                    </div>
                    <div>
                      <el-button type="primary" class="innerBtn" @click="setAllBad(9)"
                        >{{$t('messages.BatchLoss_i18')}}</el-button
                      >
                    </div>
                  </div>
                  <el-table
                    ref="tableDataTwoRef"
                    :data="tableDataTwo"
                    @selection-change="selectionChange"
                    :row-style="rowStyle"
                    style="width: 100%"
                    max-height="300"
                  >
                    <el-table-column
                      type="selection"
                      width="30"
                      :selectable="tableTwoCheckBoxInit"
                      fixed
                    />
                    <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" width="70" />
                    <el-table-column prop="level" :label="$t('messages.Type_i18')" min-width="110">
                      <template #default="scope">
                        <el-select
                          size="small"
                          v-model="scope.row.level"
                          :disabled="!Boolean(scope.row.waferCode) || scope.row.disabled"
                          @change="(e) => changeLevel(e, scope.row)"
                          class="inputStyle"
                        >
                          <el-option
                            v-for="(item, index) in newSortLevelMap"
                            :label="item.name"
                            :disabled="item.disabled"
                            :key="index"
                            :value="parseInt(item.value)"
                          />
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="150" />
                    <el-table-column prop="ngCode" :label="$t('messages.BadCode_i18')" min-width="180">
                      <template #default="scope">
                        <el-select filterable v-model="scope.row.ngCode" class="inputStyle">
                          <el-option
                            v-for="(item, index) in badnessCodeMap.filter(
                              (el) => el.ngType == scope.row.level
                            ) || []"
                            :label="item.name"
                            :key="index"
                            :value="item.code"
                          />
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column prop="ngRemark" :label="$t('messages.Remark_i18')" min-width="180">
                      <template #default="scope">
                        <el-input v-model="scope.row.ngRemark" :disabled="scope.row.level === 1" class="inputStyle"/>
                      </template>
                    </el-table-column>
                    <el-table-column :label="$t('messages.MarkingCode_i18')" prop="extra.lotMarkCode" min-width="100" />
                  </el-table>
                </div>
              </div>
              <!-- 中间操作 -->
              <!-- <div class="middleContain">
                <div class="btnContain">
                  <el-button type="primary" :disabled="lotButtonDisabled" class="innerBtn" @click="goToTargetTable"
                    >&gt;&gt;</el-button
                  >
                  <el-button type="primary" class="innerBtn" @click="goToSourceTable"
                    >&lt;&lt;</el-button
                  >
                </div>
              </div> -->
              <!-- 右边显示 -->
              <!-- <div class="rightContain">
                <div class="rightTableOneContain">
                  <div class="headerContain">{{$t('messages.TargetFilmBasket_i18')}}</div>
                  <div class="targetTableDataCheck">
                    <el-table
                      :data="tableDataThree"
                      @row-click="targetTableRowClick"
                      style="width: 100%"
                      highlight-current-row
                      max-height="300"
                      @selection-change="handleSelectionChange">
                      <el-table-column type="selection" width="110" fixed />
                      <el-table-column prop="carrierCode" :label="$t('messages.TargetFilmBasket_i18')" min-width="120" />
                      <el-table-column prop="count" :label="$t('messages.numberPieces_i18')" />
                      <el-table-column :label="$t('messages.current__operate')" fixed="right" min-width="80">
                        <template #default="scope">
                          <el-button
                            link
                            type="primary"
                            size="small"
                            @click="deleteBucketItem(scope.row, scope.$index)"
                            >{{$t('messages.sys_button_Delete')}}</el-button
                          >
                        </template>
                      </el-table-column>
                    </el-table>
                  </div>
                  <div class="headerContain">
                    <el-button type="primary" @click="addBasket" :disabled="lotButtonDisabled">{{$t('messages.AddBasketPieces_i18')}}</el-button>
                  </div>
                </div>
                <div class="rightTableTwoContain">
                  <div class="headerContain">
                    <el-button type="primary" @click="moveData('down')">{{$t('messages.MoveDown_i18')}}</el-button>
                    <el-button type="primary" @click="moveData('up')">{{$t('messages.MoveUp_i18')}}</el-button>
                  </div>
                  <el-table
                    ref="tableDataFourRef"
                    :data="tableDataFour"
                    @selection-change="tableFourselectionChange"
                    style="width: 100%"
                    max-height="300"
                  >
                    <el-table-column type="selection" width="55" fixed />
                    <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" width="100" />
                    <el-table-column prop="level" :label="$t('messages.Type_i18')" width="120">
                      <template #default="scope">
                        <el-select
                          size="small"
                          v-model="scope.row.level"
                          class="inputStyle"
                          disabled
                        >
                          <el-option
                            v-for="(item, index) in newSortLevelMap"
                            :label="item.name"
                            :key="index"
                            :value="parseInt(item.value)"
                          />
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="220" />
                    <el-table-column prop="sourceSubLotCode" :label="$t('messages.SourceSublotID_i18')" min-width="180" />
                    <el-table-column prop="sourceSlotNo" :label="$t('messages.SourceSlotNoNo_i18')" min-width="180" />
                  </el-table>
                </div>
              </div> -->
              <el-dialog
                v-model="dialogVisible"
                :title="$t('messages.CarrierID_i18')"
                width="500"
                :before-close="handleClose"
              >
                <el-form
                  :model="targetTableInfo"
                  label-width="auto"
                  style="max-width: 600px"
                  @submit.native.prevent
                >
                  <!-- <el-form-item label="portID">
                    <el-input v-model="targetTableInfo.portId" />
                  </el-form-item> -->
                  <el-form-item :label="$t('messages.CarrierID_i18')">
                    <el-input v-model="targetTableInfo.carrierCode" />
                  </el-form-item>
                </el-form>
                <template #footer>
                  <div class="dialog-footer">
                    <el-button @click="handleClose">{{$t('messages.common_cancel')}}</el-button>
                    <el-button type="primary" @click="submitBasketInfo"> {{$t('messages.common_confirm')}} </el-button>
                  </div>
                </template>
              </el-dialog>
              <el-dialog v-model="ngCodeDialogVisible" :title="$t('messages.DefectiveProductInputText_i18')" width="500">
                <el-form :model="temp" label-width="auto" style="max-width: 600px">
                  <el-form-item :label="$t('messages.BadCause_i18')" prop="ngCode">
                    <el-select v-model="temp.ngCode" clearable style="width: 300px" filterable>
                      <el-option
                        :label="item.name"
                        :value="item.code"
                        v-for="item in badnessCodeMap.filter((item) => item.ngType == temp.level)"
                        :key="item.id"
                      ></el-option>
                    </el-select>
                  </el-form-item>
                </el-form>
                <template #footer>
                  <div class="dialog-footer">
                    <el-button @click="ngCodeDialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
                    <el-button type="primary" @click="setBad"> {{$t('messages.common_confirm')}} </el-button>
                  </div>
                </template>
              </el-dialog>
            </div>
          </fieldset>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configForm()"> {{$t('messages.common_confirm')}} </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import StationComponent from './stationComponent'
import { getSelecteDatas } from '@/utils/select' //字典接口
import { ElMessageBox } from 'element-plus'

const defaultTargetTableInfo = {
  portId: '',
  carrierCode: '',
  count: 0,
}
const defaultTargetDataItem = {
  slotNo: '',
  level: '',
  waferCode: '',
  sourceSubLotCode: '',
  sourceSlotNo: '',
}

export default {
  name: 'DefectiveProductInput',
  components: {
    StationComponent,
  },
  props: {
    visible: {
      type: Boolean,
    },
    lotButtonDisabled: {
      type: Boolean,
    },
    type: {
      type: String,
    },
    title: {
      type: String,
    },
    lotInfo: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      saveFromData: {},
      tableDataOne: [],
      tableDataTwo: [],
      tableDataThree: [],
      tableDataFour: [],
      lotId: undefined,
      sortLevelMap: [],
      dialogVisible: false,
      temp: {},
      sourceSelectedData: [],
      dialogVisible: false,
      targetTableInfo: JSON.parse(JSON.stringify(defaultTargetTableInfo)),
      badnessCodeMap: [],
      sourceBasket: null, // 当前选择的源头片篮信息
      targetBasket: null, // 当前选择的目标片篮信息
      tableFourSelectedData: [], // 目标选中的篮位信息
      sourceData: [],
      targetData: [],
      ngCodeDialogVisible: false,
      temp: {},
      loading: false,
      targetSelectedData: [],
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
    newSortLevelMap() {
      const list = JSON.parse(JSON.stringify(this.sortLevelMap))
      list.forEach((element) => {
        if (this.type === 1 && element.value == 1) {
          element.disabled = true
        }
        if (this.type === 2 && element.value != 1) {
          element.disabled = true
        }
      })
      return list
    },
  },
  watch: {
    tableDataFour: {
      handler() {
        if (this.targetBasket) {
          const temp = this.tableDataFour.filter((el) => el.waferCode)
          this.targetBasket.count = temp.length
        }
      },
      deep: true,
      immediate: true,
    },
  },
  mounted() {
    this.targetBasket = null
    if (this.lotInfo) {
      const keys = Object.keys(this.lotInfo)
      if (keys.length) {
        try {
          this.saveFromData = {
            ...this.saveFromData,
            lotId: this.lotInfo.routerxLot$currentLotCode,
            productId: this.lotInfo.routerxLot$productId,
            totalSlice: this.lotInfo.routerxLot$cnt,
            goodQuantity: this.lotInfo.routerxLot$okCnt,
            defectiveQuantity: this.lotInfo.routerxLot$ngCnt,
          }
        } catch (error) {
          console.log(error)
        }
      }
    }
    currencyApi
      .currencyGet('/BizLotController/listReasonByProcess', {
        type: 3,
        processCode: this.lotInfo?.routerxProcessConfig$code,
      })
      .then((res) => {
        this.badnessCodeMap = res.data || []
      })
    this.init()
    getSelecteDatas('sortLevel', this.sortLevelMap)
  },
  methods: {
    async configForm() {
      let valid = await this.valueRule()
      if (!valid) return
      await this.$confirm(this.$t('messages.SaveTip_i18'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning',
      })
      let data = {
        lotId: this.lotInfo.routerxLot$id,
        sourceWafers: this.sourceData.map((el) => {
          return {
            subLotCode: el.subLotCode,
            carrierCode: el.carrierCode,
            portId: '',
            id: el.id,
            wafers: (el.wafers || []).map((item) => ({
              ...item,
              lotCode: this.lotInfo.routerxLot$currentLotCode,
              subLotCode: el.subLotCode,
              level: item.level || 1,
            })),
          }
        }),
        targetWafers: this.targetData.map((el) => {
          return {
            carrierCode: el.carrierCode,
            portId: '',
            count: el.count,
            id: el.id,
            wafers: (el.wafers || []).map((item) => ({
              ...item,
              lotCode: this.lotInfo.routerxLot$currentLotCode,
              subLotCode: item.sourceSubLotCode,
              level: item.level || 1,
            })),
            isCreateParentLot: this.targetSelectedData.find(
              (item) => item.carrierCode == el.carrierCode
            )
              ? true
              : false,
          }
        }),
      }

      currencyApi.currencyPost(`/BizLotController/newDefectiveProduct`, data).then((res) => {
        if(res.data.length == 0) {
          this.$message.success(this.$t('messages.sys_$message_success_save'))
          this.visibleDialog = false
          this.$emit('fetchData')
          return
        }
        let message = `<div>${this.$t('messages.RemoveParentBatch_i18')}：</div>`;
        (res.data || []).forEach((item, index) => {
          message += `<div>【${index + 1}】${this.$t('messages.ParentBatchNumber_i18')}：${item.lotCode}</div>`
          message += `<div>【${index + 1}】${this.$t('messages.SubbatchNumber_i18')}：${(item.subLotCodes || []).join('、')}</div>`
        })
        ElMessageBox.alert(message, this.$t('messages.tip'), {
          confirmButtonText: this.$t('messages.common_confirm'),
          dangerouslyUseHTMLString: true,
          callback: () => {
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.visibleDialog = false
            this.$emit('fetchData')
          },
        })
      })
    },
    init() {
      currencyApi.currencyPost('BizLotController/subLot/list', {
        parentId: this.lotInfo['routerxLot$id'],
        ids: this.lotInfo.subLotIds,
      }).then((res) => {
        (res.data || []).forEach((item) => {
          item.subLotCode = item.lotCode.code
          item.carrierCode = item.carrierCode
          item.cnt = item.waferStatistics.cnt
          item.ngCnt = item.waferStatistics.ngCnt
          item.wafers = JSON.parse(JSON.stringify(item.wafers || []))
        })
        this.tableDataOne = res.data
      })
      this.saveFromData.lotId = this.lotInfo.routerxLot$currentLotCode
      this.saveFromData.productId = this.lotInfo.routerxLot$productId
      this.saveFromData.productCode = this.lotInfo.productCode
      this.saveFromData.productName = this.lotInfo.productName
    },
    deleteBucketItem(row, index) {
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.pageConfig_warning'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning',
      })
        .then(() => {
          if (row && row.wafers) {
            const temp = row.wafers.find((item) => item.sourceSubLotCode)
            if (temp) {
              return this.$message.warning(this.$t('messages.DefectiveProductInputText1_i18'))
            } else {
              this.tableDataFour = []
              this.tableDataThree.splice(index, 1)
              this.$message.success(this.$t('messages.deleteSuccess'))
            }
          }
        })
        .catch(() => {
          this.$message.info(this.$t('messages.deleteCancelled'))
        })
    },
    async valueRule() {
      this.sourceData = JSON.parse(JSON.stringify(this.tableDataOne))
      this.targetData = JSON.parse(JSON.stringify(this.tableDataThree))
      for (let index = 0; index < this.sourceData.length; index++) {
        if (
          this.sourceData[index].wafers.some(
            (item) => item.level && item.level != '1' && item.waferCode && !item.ngCode
          )
        ) {
          this.$message.warning(this.$t('messages.DefectiveProductInputText2_i18'))
          return false
        }
        this.sourceData[index].wafers = this.sourceData[index].wafers.filter(
          (item) => item.waferCode
        )
      }
      // 整理目标数据，剔除空槽位
      this.targetData.forEach((el) => {
        el.wafers = el.wafers.filter((item) => item.waferCode)
      })
      // 提示合格数和不合格数
      const countObj = {
        disqualification: 0,
        qualification: 0,
      }
      this.tableDataOne.forEach((el) => {
        const okList = (el.wafers || []).filter((v) => (v.level == '1' || !v.level) && v.waferCode)
        const okCnt = okList && okList.length ? okList.length : 0
        const ngList = (el.wafers || []).filter((v) => (v.level == '2' || v.level == '3') && v.waferCode)
        const ngCnt = ngList && ngList.length ? ngList.length : 0
        countObj.qualification += okCnt
        countObj.disqualification += ngCnt
      })
      this.tableDataThree.forEach((el) => {
        const levelType = el.wafers.find((item) => item.level)
        console.log('levelType', levelType)
        if (levelType) {
          if (levelType.level == 1) {
            countObj.qualification += el.count
          } else {
            countObj.disqualification += el.count
          }
        }
      })
      this.$message(`${this.$t('messages.QualifiedQuantity_i18')}:${countObj.qualification}, ${this.$t('messages.NonconformingQuantity_i18')}:${countObj.disqualification}`)
      console.log('submitData', this.tableDataOne, this.targetData, this.tableDataFour)
      return true
    },
    async getTargetWafer() {
      if(!this.targetTableInfo.carrierCode) return this.$message.warning(this.$t('messages.CreateLocalLotRule5_i18'))
      this.targetTableInfo.carrierCode = this.targetTableInfo.carrierCode.toLocaleUpperCase()
      if (this.tableDataThree.some((item) => item.carrierCode == this.targetTableInfo.carrierCode))
        return this.$message.warning(this.$t('messages.CreateLocalLotRule6_i18'))
      let res = await currencyApi.currencyGet('BizLotController/getWafersByCarrierCode', {
        carrierCode: this.targetTableInfo.carrierCode,
      })
      if (res.data.length > 0) return this.$message.error(this.$t('messages.CreateLocalLotRule7_i18'))

      let resCheck = await currencyApi.currencyGet('BizStationController/checkCarrierUsable', {
        carrierCodes: this.targetTableInfo.carrierCode,
      })
      if (resCheck.code != 200) return this.$message.error(this.$t('messages.CreateLocalLotRule7_i18'))

      this.targetTableInfo.wafers = []
      const requestData = res.data || []
      for (let index = 1; index <= 25; index++) {
        const temp = requestData.find((el) => parseInt(el.slotNo) == index)
        if (temp) {
          // 需要修改
          this.targetTableInfo.wafers[index - 1] = temp
        } else {
          this.targetTableInfo.wafers.push({
            ...defaultTargetDataItem,
            slotNo: index,
          })
        }
      }
      // 列表反转
      this.targetTableInfo.wafers.reverse()

      const temp = this.tableDataThree.find(
        (el) => el.carrierCode == this.targetTableInfo.carrierCode
      )
      if (!temp) {
        const isExistInSource = this.tableDataOne.find(
          (el) => el.carrierCode == this.targetTableInfo.carrierCode
        )
        if (!isExistInSource) {
          this.tableDataThree.push(JSON.parse(JSON.stringify(this.targetTableInfo)))
          this.handleClose()
        } else {
          this.$message.warning(this.$t('messages.DefectiveProductInputText3_i18'))
        }
      } else {
        this.$message.warning(this.$t('messages.DefectiveProductInputText4_i18'))
      }
    },
    changeLevel(e, row) {
      row.ngCode = ''
      row.badnessCodeMap = this.badnessCodeMap.filter((el) => el.ngType == row.level)
    },
    // 计算源良品
    calcQualifiedCoutn(row, column, value, index) {
      const temp = (row.wafers || []).filter((el) => (el.level == '1' || !el.level) && el.waferCode)
      return temp && temp.length ? temp.length : 0
    },
    // 计算源不良品
    calcUnqualifiedCoutn(row, column, value, index) {
      const temp = (row.wafers || []).filter(
        (el) => (el.level == '2' || el.level == '3') && el.waferCode
      )
      return temp && temp.length ? temp.length : 0
    },
    sourceTableRowClick(row, column, event) {
      this.loading = true
      setTimeout(
        () => {
          this.sourceBasket = row
          // 此处不可注释，需要将tableTwo的内存地址和tableOne的绑定
          this.tableDataTwo = row.wafers
          // 填充25个,并设置默认good
          const cloneDeepWafers = JSON.parse(JSON.stringify(row.wafers))
          for (let i = 1; i <= 25; i++) {
            // const slotNo = i < 10 ? `0${i}` : i
            const slotNo = i
            const temp = cloneDeepWafers.find((el) => el.slotNo == slotNo)
            if (temp) {
              if (temp.level && temp.level == '9' && !temp.handle) temp.disabled = true
              temp.handle = true
              if(!temp.level && temp.waferCode) temp.level = 1
              this.tableDataTwo[i - 1] = JSON.parse(JSON.stringify(temp))
            } else {
              this.tableDataTwo[i - 1] = {
                slotNo: slotNo,
                level: '',
                waferCode: '',
                ngCode: '',
                extra:{}
              }
            }
          }
          // 列表反转
          this.tableDataTwo.reverse()
          const waferCodeList = this.tableDataTwo.map(item => item.waferCode).filter(item => item)
          currencyApi.currencyPost('MarkGenCodeRecordController/listWaferCodeRecords', waferCodeList).then((res) => {
            this.tableDataTwo.forEach((item) => {
              const matched = res.data.find((ele) => item.waferCode == ele.waferCode)
              if (matched) { 
                if(!item.extra)item.extra = {}
                item.extra.lotMarkCode = matched ? (matched.confirmCode || matched.code) : ''
              }
            })
          })

          setTimeout(() => {
            this.loading = false
          })
        },
        this.isMobile ? 1000 : 0
      )
    },
    targetTableRowClick(row, column, event) {
      console.log('targetInfo', row)
      this.loading = true
      setTimeout(
        () => {
          this.tableDataFour = row.wafers
          this.targetBasket = row

          setTimeout(() => {
            this.loading = false
          })
        },
        this.isMobile ? 1000 : 0
      )
    },
    // 增加片篮
    addBasket() {
      const temp = JSON.parse(JSON.stringify(defaultTargetTableInfo))
      const tableItemData = {
        ...temp,
        wafers: this.formatterTargetTable(),
      }
      this.targetTableInfo = tableItemData
      this.dialogVisible = true
    },
    submitBasketInfo() {
      this.getTargetWafer()
    },
    // 表格二全选
    tableTwoRowSelectAll(selection) {
      console.log('tableTwoRowSelectAll', selection)
      if (!selection || selection.length === 0) {
        // 将所全选取消之后，level依然可以填写
        this.tableDataTwo.forEach((ele) => {
          if (ele && ele.waferCode) {
            ele.levelDisabled = false
          }
        })
        return
      }
      const temp = [...new Set(selection.map((el) => el.level))]
      if (temp.length > 1) {
        this.$refs.tableDataTwoRef.clearSelection()
        return this.$message.warning(this.$t('messages.DefectiveProductInputText5_i18'))
      }

      this.tableDataTwo.forEach((ele, index) => {
        if (selection.some((item) => item.slotNo == ele.slotNo))
          this.tableDataTwo[index].levelDisabled = true
        else this.tableDataTwo[index].levelDisabled = false
      })
    },
    tableTwoRowSelect(selection, row) {
      console.log('tableTwoRowSelect', selection, row)
      row.levelDisabled = !row.levelDisabled
    },
    selectionChange(val) {
      this.sourceSelectedData = val
    },
    tableFourselectionChange(val) {
      this.tableFourSelectedData = val || []
    },
    //去目标片篮
    goToTargetTable() {
      if (
        this.sourceSelectedData.some((item) => item.level != '1' && item.waferCode && !item.ngCode)
      ) {
        return this.$message.warning(this.$t('messages.DefectiveProductInputText6_i18'))
      }
      if (!this.targetBasket) return this.$message.warning(this.$t('messages.UnpackInputRule7_i18'))
      console.log('this.tableFourSelectedData', this.tableFourSelectedData, this.sourceSelectedData)

      // 判断片数是否为空
      if (this.sourceSelectedData?.length == 0) return this.$message.warning(this.$t('messages.UnpackInputRule14_i18'))

      // 判断等级是否不同
      const levels = [...new Set(this.sourceSelectedData.map((el) => el.level))]
      if (levels.length > 1) {
        return this.$message.warning(this.$t('messages.DefectiveProductInputText5_i18'))
      }

      // 判断等级是否未选
      const unLevelData = this.sourceSelectedData.find((el) => !el.level)
      if (unLevelData) return this.$message.warning(this.$t('messages.DefectiveProductInputText7_i18'))

      // 判断等级是否选了loss
      const lossLevelData = this.sourceSelectedData.find((el) => el.level == '9')
      if (lossLevelData) return this.$message.warning(this.$t('messages.DefectiveProductInputText8_i18'))

      // 判断选择的目标槽位是否为空
      const isEmptyPosition = this.tableFourSelectedData.find((el) => el.waferCode)
      if (isEmptyPosition) {
        return this.$message.warning(this.$t('messages.UnpackInputRule9_i18'))
      }
      // 如果选择目标栏位，判断是否相等
      if (
        this.tableFourSelectedData &&
        this.tableFourSelectedData.length !== 0 &&
        this.tableFourSelectedData.length !== this.sourceSelectedData.length
      ) {
        this.$message.warning(this.$t('messages.UnpackInputRule10_i18'))
        return
      }
      // 计算目标栏中是否有足量的片篮可以容纳所选
      const temp = this.tableDataFour.filter((item) => !item.waferCode)
      if (this.sourceSelectedData.length > temp.length) {
        this.$message.warning(this.$t('messages.UnpackInputRule11_i18'))
        return
      }
      // 将源数据放入目标片篮
      console.log('this.sourceSelectedData', this.sourceSelectedData)
      // 先判断选中的数据是否和目标片篮中存储的类型一致
      const selectedItem = this.sourceSelectedData[0]
      // 需要lotId时使用
      // 需打开
      // const tableFourItemStandardItem =  this.tableDataFour.find((item) => item.level &&  item.lotId)
      // 需关闭
      const tableFourItemStandardItem = this.tableDataFour.find((item) => item.level)
      // 需打开
      // if (selectedItem.level == tableFourItemStandardItem.level && selectedItem.lotId == tableFourItemStandardItem.lotId) {
      // 需关闭
      if (!tableFourItemStandardItem || selectedItem.level == tableFourItemStandardItem.level) {
        // 如果选择了目标槽位
        if (this.tableFourSelectedData && this.tableFourSelectedData.length !== 0) {
          for (let index = 0; index < this.tableFourSelectedData.length; index++) {
            const targetIndex = this.tableDataFour.findIndex(
              (item) => item.slotNo == this.tableFourSelectedData[index].slotNo
            )
            if (targetIndex !== -1) {
              this.combindData(
                this.tableDataFour[targetIndex],
                this.sourceSelectedData[index],
                this.sourceBasket
              )
              this.removeTableTwoData(this.sourceSelectedData[index])
            } else {
              this.$message.warning(this.$t('messages.UnpackInputRule12_i18'))
            }
          }
          this.$refs.tableDataFourRef.clearSelection()
        } else {
          //没有选择目标槽位
          for (let index = 0; index < this.sourceSelectedData.length; index++) {
            const emptyItemIndex = this.tableDataFour.findIndex((item) => !item.waferCode)
            if (emptyItemIndex !== -1) {
              this.combindData(
                this.tableDataFour[emptyItemIndex],
                this.sourceSelectedData[index],
                this.sourceBasket
              )
              this.removeTableTwoData(this.sourceSelectedData[index])
            }
          }
          this.$refs.tableDataFourRef.clearSelection()
        }
      } else {
        this.$message.warning(this.$t('messages.DefectiveProductInputText9_i18'))
      }
    },
    // 合并源和目标数据
    combindData(targetData, sourceData, otherData) {
      const cloneSourceData = JSON.parse(JSON.stringify(sourceData))
      delete cloneSourceData.slotNo
      Object.assign(targetData, cloneSourceData, {
        sourceSubLotCode: otherData.subLotCode,
        sourceSlotNo: sourceData.slotNo,
      })
    },
    // 删除源片篮数据
    removeTableTwoData(row) {
      if (!row || (!row.slotNo && row.slotNo != 0)) return this.$message.warning(this.$t('messages.UnpackInputRule13_i18'))
      const Index = this.tableDataTwo.findIndex((item) => item.slotNo == row.slotNo)
      if (Index != -1) {
        this.tableDataTwo[Index] = {
          slotNo: row.slotNo,
          level: '',
          waferCode: '',
          ngCode: '',
        }
      }
    },
    // 移动数据
    moveData(direction = 'down') {
      if (!this.tableFourSelectedData || this.tableFourSelectedData.length == 0) {
        return this.$message.warning(this.$t('messages.UnpackInputRule14_i18'))
      } else if (this.tableFourSelectedData.length !== 1) {
        return this.$message.warning(this.$t('messages.UnpackInputRule15_i18'))
      } else {
        const currentData = this.tableFourSelectedData[0]
        const currentIndex = this.tableDataFour.findIndex(
          (item) => item.slotNo == currentData.slotNo
        )
        if (currentIndex == -1) {
          return this.$message.warning(this.$t('messages.UnpackInputRule17_i18'))
        }
        if (direction === 'up') {
          if (currentIndex == 0) {
            return this.$message.warning(this.$t('messages.UnpackInputRule18_i18'))
          } else {
            const tempUpData = JSON.parse(JSON.stringify(this.tableDataFour[currentIndex - 1]))
            const tempCurrentData = JSON.parse(JSON.stringify(currentData))
            this.tableDataFour[currentIndex - 1] = {
              ...tempCurrentData,
              slotNo: tempUpData.slotNo,
            }
            this.tableDataFour[currentIndex] = {
              ...tempUpData,
              slotNo: tempCurrentData.slotNo,
            }
          }
        } else if (direction === 'down') {
          if (currentIndex == this.tableDataFour.length - 1) {
            return this.$message.warning(this.$t('messages.UnpackInputRule19_i18'))
          } else {
            const tempDownData = JSON.parse(JSON.stringify(this.tableDataFour[currentIndex + 1]))
            const tempCurrentData = JSON.parse(JSON.stringify(currentData))
            this.tableDataFour[currentIndex + 1] = {
              ...tempCurrentData,
              slotNo: tempDownData.slotNo,
            }
            this.tableDataFour[currentIndex] = {
              ...tempDownData,
              slotNo: tempCurrentData.slotNo,
            }
          }
        }
      }
    },
    // 去原始片篮
    goToSourceTable() {
      if (!this.tableFourSelectedData || this.tableFourSelectedData.length == 0)
        return this.$message.warning(this.$t('messages.UnpackInputRule14_i18'))
      // 判断选择的是否有多来源的数据
      const temp = this.tableFourSelectedData.map((el) => el.sourceSubLotCode)
      const uniqueMap = [...new Set(temp)]
      if (uniqueMap.length > 1) return this.$message.warning(this.$t('messages.UnpackInputRule22_i18'))
      if (this.sourceBasket && this.sourceBasket.subLotCode !== uniqueMap[0]) {
        this.$message.warning(this.$t('messages.UnpackInputRule23_i18'))
      } else {
        this.tableFourSelectedData.forEach((el) => {
          const Index = this.tableDataTwo.findIndex(
            (item) => parseInt(item.slotNo) == parseInt(el.sourceSlotNo)
          )
          if (Index !== -1) {
            this.tableDataTwo[Index] = {
              ...this.tableDataTwo[Index],
              ...el,
              slotNo: el.sourceSlotNo,
              level: el.level,
              waferCode: el.waferCode,
              ngCode: el.ngCode,
              levelDisabled: false,
            }
            // 清空当前的数据
            el.level = ''
            el.waferCode = ''
            el.ngCode = ''
            el.sourceSlotNo = ''
            el.sourceSubLotCode = ''
            // 清空表格4选择
            this.$refs.tableDataFourRef.clearSelection()
          }
        })
      }
    },
    handleClose() {
      this.dialogVisible = false
    },
    tableTwoCheckBoxInit(row, index) {
      // 9 在字典中为LOSS状态的片子
      if (!row.waferCode) {
        return false
      }
      return true
    },
    // tableTwoCheckBoxInit(row, index) {
    //   // 9 在字典中为LOSS状态的片子
    //   if (!row.waferCode || !row.level || row.level == '9') {
    //     return false
    //   } else if (this.sourceSelectedData && this.sourceSelectedData.length !== 0) {
    //     // 后期需要判断lotId时，使用这个判断逻辑
    //     // 需打开
    //     // if (row.level !== this.sourceSelectedData[0].level || row.lotId !== this.sourceSelectedData[0].lotId) {
    //     // 需关闭
    //     if (row.level !== this.sourceSelectedData[0].level) {
    //       return false
    //     } else {
    //       return true
    //     }
    //   } else if ((row.level || row.level == 0) && this.targetBasket) {
    //     return true
    //   } else {
    //     return false
    //   }
    // },
    // 批量设置良好
    setAllGood() {
      this.sourceSelectedData.forEach((item) => {
        item.level = 1
        item.ngCode = ''
      })
    },
    setAllBad(level) {
      this.temp = {
        level,
        ngCode: this.badnessCodeMap.filter((el) => el.ngType == level)?.[0]?.code,
      }
      this.ngCodeDialogVisible = true
    },
    setBad() {
      this.sourceSelectedData.forEach((item) => {
        if (item.waferCode && item.disabled !== true) {
          item.level = this.temp.level
          item.ngCode = this.temp.ngCode
        }
      })
      this.ngCodeDialogVisible = false
    },
    // 格式化目标表格
    formatterTargetTable() {
      const temp = []
      for (let i = 1; i <= 25; i++) {
        // const slotNo = i < 10 ? `0${i}` : i
        const slotNo = i
        temp.push({
          slotNo: slotNo,
          level: '',
          waferCode: '',
          ngCode: '',
        })
      }
      return temp
    },
    tableRowClassName({ row, rowIndex }) {
      if (row.wafers?.length > 0 && (row.wafers || []).every((item) => !item.waferCode)) {
        return 'empty-row'
      }
      return ''
    },
    handleSelectionChange(val) {
      this.targetSelectedData = val
    },
    rowStyle({row}){
      if(row.level){
        if(row.level == 2)return 'background:rgba(250, 212, 0, 0.14)'
        if(row.level == 9)return 'background:rgba(28, 28, 27, 0.14)'
        if(row.level == 3)return 'background:rgba(19, 165, 206, 0.14)'
      }
      return ''
    }
  },
}
</script>

<style lang="scss" scoped>
.measurement-input {
  min-width: 100% !important;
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

.btn-group {
  margin-bottom: 10px;
  text-align: right;
  width: 100%;
}
</style>
<style lang="less" scoped>
.container {
  width: 100%;
  display: flex;
  .headerContain {
    height: 50px;
    display: flex;
    column-gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }
  @media (max-width: 1300px) {
    .headerContain {
      height: 75px;
      margin-bottom: 5px;
    }
  }
  .leftContainer {
    display: flex;
    // 减去中间的按钮宽度和间距的一半
    // width: calc((100% - 30px) / 2);
    width: 100%;
    .leftTableOneContain {
      width: calc(40% - 10px);
      margin-right: 10px;
    }
    .leftTableTwoContain {
      width: 60%;
    }
  }
  .middleContain {
    width: 5%;
    margin: 0 5px;
    height: 400px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    .btnContain {
      height: 100px;
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      .innerBtn {
        width: 100%;
        margin: 0;
      }
    }
  }
  .rightContain {
    // width: calc((100% - 30px) / 2);
    width: 47.5%;
    display: flex;
    .rightTableOneContain {
      width: calc(50% - 10px);
      margin-right: 10px;
    }
    .rightTableTwoContain {
      width: 50%;
    }
  }
  .el-table .el-table__cell {
    padding: 0;
  }
}

.empty-row {
  background-color: #e2e5ea !important;
}

.btn-lines {
  display: flex;
  justify-content: flex-end;
  margin: 5px 0px;
}

.btn-move {
  width: 100%;
  text-align: center;
  margin: 10px 0px;
}

.rightTableOneContain {
  .targetTableDataCheck {
    /deep/ .el-table__header .el-checkbox:after {
      padding-left: 5px;
      content: '是否拆父批';
      color: '#909399';
    }
  }
}
</style>
<style scoped>
.inputStyle {
  font-size: 16px;
  color: red;
}
</style>
