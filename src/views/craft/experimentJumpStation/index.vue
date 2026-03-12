<template>
  <div class="admin-table-wrap">
    <el-form :model="saveForm" ref="saveForm" :rules="rule" label-width="80px" @keyup.enter.native="getLotList">
      <el-form-item :label="$t('messages.LotCode_i18')">
        <div style="display: flex">
          <el-input clearable v-model="currentLotCode" style="width: 200px; margin-right: 20px" />
          <el-button type="primary" @click="getLotList"><el-icon><Search /></el-icon>{{$t('messages.current_search')}}</el-button>
        </div>
      </el-form-item>
      <el-form-item :label="$t('messages.ProductionBatchList_i18')">
        <el-table
          style="width: 100%"
          :data="lotList"
          border
          ref="multipleTable"
          max-height="400"
          stripe
          fit
          highlight-current-row
          @selection-change="handleSelectionChange"
          class="admin_table"
        >
          <el-table-column type="index" width="50" />
          <el-table-column type="selection" width="55" v-if="!isSwitch"/>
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
          <el-table-column prop="productModel.productName" :label="$t('messages.current_productName')" min-width="150" />
          <el-table-column prop="productModel.productCode" :label="$t('messages.productNo')" min-width="100" />
          <!-- <el-table-column prop="productModel.version" :label="$t('messages.productVersion_i18')" min-width="90" /> -->
          <el-table-column prop="extra.blockId" :label="$t('messages.BlockID_i18')" min-width="180" />
          <el-table-column prop="waferStatistics.cnt" :label="$t('messages.TotalNumberFilms_i18')" min-width="70" />
          <el-table-column prop="waferStatistics.okCnt" :label="$t('messages.QualifiedQuantity_i18')" min-width="70" />
          <el-table-column prop="waferStatistics.ngCnt" :label="$t('messages.NumberDefectiveProduct_i18')" min-width="90" />
          <el-table-column prop="currentProcess.recipe?.code" :label="$t('messages.FormulaCode_i18')" min-width="90" />
          <el-table-column prop="gmtCreate" :label="$t('messages.OpeningTimeBatch_i18')" min-width="140" />
          <el-table-column prop="gmtUpdate" :label="$t('messages.UpdateTime_i18')" width="140" />
        </el-table>
      </el-form-item>
      <el-form-item :label="$t('messages.Process_Route')" prop="routeId">
        <el-select
          clearable
          v-model="routeId"
          @change="getStationList"
          style="width: 200px"
          disabled>
          <el-option
            v-for="(item, index) in lotList"
            :key="index"
            :label="item.currentRoute.routeName"
            :value="item.currentRoute.id"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('messages.jumpStation_station')" prop="toProcess">
        <el-table
          style="width: 100%"
          :data="stationList"
          border
          max-height="400"
          stripe
          fit
          highlight-current-row
          class="admin_table">
          <el-table-column width="60">
            <template #default="{ row,$index }">
              <el-radio v-model="saveForm.toProcess" :disabled="disabledIndex === -1 ? true : $index > disabledIndex" :label="row">
                <span class="el-radio__label"> </span>
              </el-radio>
            </template>
          </el-table-column>
          <el-table-column type="index" width="60" />
          <el-table-column prop="code" :label="$t('messages.SiteCode_i18')" min-width="200px" />
          <el-table-column prop="name" :label="$t('messages.current_siteName')" min-width="200px" />
          <el-table-column prop="version" :label="$t('messages.current_version')" min-width="100px" />
        </el-table>
      </el-form-item>
      <el-form-item :label="$t('messages.jumpStation_stationStatus')" prop="processStatus">
        <el-radio-group v-model="saveForm.processStatus">
          <el-radio v-for="item in newProcessStatusMap" :key="item.id" :value="item.value">{{
            item.description
          }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-button style="float: right; margin-right: 20px" type="success" @click="submitData">{{
        $t('messages.sys_button_Confirm')
      }}</el-button>
    </el-form>
  </div>
</template>
<script>
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/dataConfig/currencyApi'
import { Search } from '@element-plus/icons-vue'
export default {
  name: 'jumpStation',
  components: { Search },
  data() {
    return {
      processStatusMap: [],
      skipStationSwitchMap: [],
      currentLotCode: undefined,
      routeId: undefined,
      saveForm: {
        lotBOList: undefined,
        toProcess: undefined,
        processStatus: undefined,
      },
      rule: {
        lotBOList: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
        toProcess: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
        processStatus: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
      },
      lotInfo: {},
      lotList: [],
      stationList: [],
    }
  },
  mounted() {
    this.resetData()
    //站点状态
    getSelecteDatas('processStatus', this.processStatusMap)
    getSelecteDatas('skipStationSwitch', this.skipStationSwitchMap)
  },
  computed: {
    newProcessStatusMap() {
      return this.isSwitch ? this.processStatusMap.filter((item) => item.value == 0) : this.processStatusMap
    },
    isSwitch(){
      const data = this.skipStationSwitchMap.find(item => item.name === 'isSwitch')
      return data ? data.value == 1 : false
    },
    disabledIndex(){
      const trueI = this.stationList.findIndex(item => item.canSkip)
      if(trueI === -1) return trueI
      return this.stationList.findIndex(item => !item.canSkip)
    }
  },
  methods: {
    async getStationList(val) {
      const res = await currencyApi.currencyPost(`routerx/station/getSkipProcess`, {
        lotCode: this.currentLotCode,
        productCode:this.lotInfo.productModel?.productCode,
        productVersion:this.lotInfo.productModel?.productVersion
      })
      this.stationList = res.data?.processes || []
    },
    resetData() {
      this.routeId = undefined
      this.lotInfo = {}
      this.lotList = []
      this.stationList = []
      this.saveForm = {
        lotBOList: [],
        toProcess: undefined,
        processStatus: undefined,
      }
      this.$nextTick(() => {
        this.$refs['saveForm'].clearValidate()
      })
    },
    async getLotList() {
      if (!this.currentLotCode) return this.$message.warning(this.$t('messages.JumpStationRule_i18'))
      this.resetData()
      const res = await currencyApi.currencyGet(`BizLotController/lot/pageV1?pageSize=1&page=1`, {
        lotCode: this.currentLotCode,
      })
      const list = []
      if (res.data && res.data.records) {
        res.data.records.forEach((element) => {
          list.push(element)
        })
      }

      if (list.length == 0) return this.$message.warning(this.$t('messages.JumpStationRule1_i18'))

      this.lotInfo = list[0]
      this.currentLotCode = this.lotInfo.lotCode.code

      let resSubLot = await currencyApi.currencyGet('BizLotController/subLot/list', {
        parentId: this.lotInfo.id,
      })
      resSubLot.data.forEach((element) => {
        list.push(element)
      })
      this.lotList = list
      if(this.isSwitch){
        this.saveForm.lotBOList = list
        this.saveForm.processStatus = '0'
      }
      this.routeId = this.lotInfo?.currentRoute?.id
      this.getStationList(this.routeId)
    },
    submitData() {
      if (!this.saveForm.lotBOList) return this.$message.warning(this.$t('messages.PleaseSelectBatchData_i18'))
      this.$refs['saveForm'].validate(async (valid) => {
        if (valid) {
          currencyApi
            .currencyPost('/routerx/station/lotSwitchProcess', this.saveForm)
            .then((res) => {
              this.$message.success(this.$t('messages.JumpStationRule2_i18'))
              this.getLotList()
            })
        }
      })
    },
    handleSelectionChange(val) {
      this.saveForm.lotBOList = val
    },
  },
}
</script>
