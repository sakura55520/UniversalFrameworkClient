<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    fullscreen>
    <div class="measurement-input">
      <el-form ref="formRef" :model="saveFromData" :inline="true">
        <el-row>
          <el-col>
            <StationComponent :lotInfo="lotInfo"></StationComponent>
          </el-col>
          <fieldset class="batch-border">
            <legend>{{$t('messages.batchInfo')}}</legend>
            <el-form-item :label="$t('messages.LotCode_i18')" prop="lotId">
                <el-input disabled v-model="saveFromData['lotId']" style="width:150px" size="large" clearable/>
            </el-form-item>
            <el-form-item :label="$t('messages.productNo')" prop="productCode">
                <el-input disabled v-model="saveFromData['productCode']" style="width:150px" size="large" clearable/>
            </el-form-item>
            <el-form-item :label="$t('messages.current_productName')" prop="productName">
                <el-input disabled v-model="saveFromData['productName']" style="width:350px" size="large" clearable/>
            </el-form-item>
            <div>{{$t('messages.ReprintRule4_i18')}}{{ maxNum }}{{$t('messages.ReprintRule1_i18')}}</div>
            <div style="margin-bottom: 5px">
              {{$t('messages.CurrentlySelectedBatch_i18')}}:
              {{ multipleSelection.map((item, index) => `${index + 1}.${item.lotCode?.code}`).join('、') }}
            </div>
            <el-col :span="24">
              <el-table
                  ref="tableRef"
                  :data="tableData"
                  auto-fit-column
                  border
                  stripe
                  fit
                  height="200px"
                  style="width: 100%;"
                  @row-click="rowClick"
                  highlight-current-row
                  @selection-change="handleSelectionChange">
                  <el-table-column type="selection" width="55"/>
                  <el-table-column type="index" width="60"/>
                  <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="100"/>
                  <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="lotCode.code" min-width="180"/>
                  <el-table-column :label="$t('messages.TotalNumberFilms_i18')" prop="cnt" width="140"/>
                  <el-table-column :label="$t('messages.NumberDefectiveProduct_i18')" prop="ngCnt" width="100"/>
                  <!-- <el-table-column label="lot ID" prop="lotId" width="140"/> -->
                  <!-- <el-table-column label="user lot ID" prop="userLotId" width="100"/> -->
                  <!-- <el-table-column label="产品" prop="prodId" width="100"/> -->
                  <el-table-column :label="$t('messages.routerType_i18')" prop="currentRoute.name" width="120"/>
                  <el-table-column :label="$t('messages.PathVersion_i18')" prop="currentRoute.version" width="140"/>
              </el-table>
            </el-col>
          </fieldset>
          <fieldset class="batch-border">
            <legend >{{type == 1 ? $t('messages.measdata_model_menu') : $t('messages.peocessParamModel_menu')}}</legend>
            <div v-if="showMeasureDataImport" class="batch-btn">
              <upload-csv
                :buttonText="$t('messages.ImportMeasurementData_i18')"
                :action="uploadUrl"
                :callback="fetchMeasurementData"
                :lotId="lotInfo.id"
                :subLotIds="lotIds"
              />
            </div>
            <el-col :span="24">
              <el-table :key="filterlSublotId" :data="measurementTableData" border style="width: 100%" max-height="400">
                <!-- 固定列 -->
                <el-table-column prop="subLotId" :label="$t('messages.SubBatchNo_i18')" align="center" />
                <el-table-column prop="carrierId" :label="$t('messages.CarrierID_i18')" align="center" />
                <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" align="center" />
                <el-table-column prop="waferId" :label="$t('messages.WaferID_i18')" align="center" />

                <!-- 动态列组 -->
                <template v-for="(header, index) in dynamicHeaders" :key="index">
                  <el-table-column :label="`${header.paramName}(${header.unit || '-'})`" align="center">
                    <!-- 参数值 -->
                    <el-table-column :label="$t('messages.ParameterValue_i18')" align="center" min-width="170">
                      <template #default="scope">
                        <div style="display: flex;align-items: center" class="param-value">
                          <!-- <el-tooltip v-model="scope.row.paramList[index].showTooltip" :disabled="!scope.row.paramList[index].showTooltip" :content="scope.row.paramList[index].tooltip" placement="bottom">
                            <el-input :id="`input-${index}-${scope.$index}`" @keyup="(e) => handleKeyup(e, index, scope.$index)" :style="{ '--textColor': scope.row.paramList[index]?.result == 'error' ? 'red' : '' }" v-model="scope.row.paramList[index].value" @change="checkValue(scope.$index,index)" :disabled="scope.row.paramList[index].collectionMethod !== 1"/>
                            </el-tooltip> -->
                            <div>
                              <el-button link type="primary" v-if="scope.row.paramList[index].showTooltip">{{ scope.row.paramList[index].tooltip }}</el-button>
                              <el-input :id="`input-${index}-${scope.$index}`" :class="scope.row.paramList[index]?.result == 'error' ? 'error-input' : ''" @keyup="(e) => handleKeyup(e, index, scope.$index)" v-model="scope.row.paramList[index].value" @change="checkValue(scope.$index,index)" :readonly="newShowMeasureDataImport"/>
                            </div>
                          <el-button type="primary" style="margin-left: 5px;" @click="()=>{valueDialog = true,rowIndex = scope.$index,headerIndex = index}" :disabled="newShowMeasureDataImport">+</el-button>
                          <el-tooltip>
                            <template #content>
                              <div>{{$t('messages.MeasurementPosition_i18')}}：{{ scope.row.paramList[index]?.location || '-' }}</div>
                              <div>{{$t('messages.DataType_i18')}}：{{ scope.row.paramList[index]?.dataTypeName || '-' }}</div>
                              <div>{{$t('messages.upperAndLowerLimits_i18')}}：{{ scope.row.paramList[index]?.minValue }} ~ {{ scope.row.paramList[index]?.maxValue }}</div>
                              <div>{{$t('messages.JudgmentResult_i18')}}：{{ scope.row.paramList[index]?.result || '-' }}</div>
                            </template>
                            <el-icon style="margin-left: 5px" :size="18"><Warning /></el-icon>
                          </el-tooltip>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table-column>
                </template>
              </el-table>
            </el-col>
          </fieldset>
        </el-row>
      </el-form>
    </div>

    <el-dialog v-model="valueDialog" append-to-body modal-append-to-body :title="`${$t('messages.Settings_i18')}${type == 1 ? $t('messages.Measurement_i18') : $t('messages.Workmanship_i18')}${$t('messages.ParameterValue_i18')}`" width="750px">
      <el-form :model="valueParam" ref="valueParam" inline :rules="rule" label-width="40px">
        <el-form-item :label="$t('messages.PositiveAndNegative_i18')" prop="symbol" label-width="60px">
          <el-select  v-model="valueParam.symbol" style="width: 100px">
            <el-option :label="$t('messages.Positive_i18')" value="+"></el-option>
            <el-option :label="$t('messages.Negative_i18')" value="-"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.Degree_i18')" prop="hour">
          <el-input-number :controls="false" :precision="0" v-model="valueParam.hour" style="width: 100px"/>
        </el-form-item>
        <el-form-item :label="$t('messages.Divide_i18')" prop="minute">
          <el-input-number :controls="false" v-model="valueParam.minute" style="width: 100px"/>
        </el-form-item>
        <el-form-item :label="$t('messages.Second_i18')" prop="second">
          <el-input-number :controls="false" v-model="valueParam.second" style="width: 100px"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="valueDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configValue()">
          {{ $t('messages.common_confirm') }}
        </el-button>
      </template>
    </el-dialog>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configForm()">
          {{ $t('messages.common_confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import StationComponent from './stationComponent'
import UploadCsv from '@/components/File/UploadCsv'
import { getSelecteDatas } from '@/utils/select'
export default {
  name: "MeasurementInput",
  components:{
    StationComponent,
    UploadCsv
  },
  props:{
    visible: {
      type: Boolean
    },
    type:{
      type:String
    },
    title:{
      type:String
    },
    lotInfo:{
      type:Object,
      default:()=>{return {}}
    }
  },
  data() {
    return {
      saveFromData:{},
      tableData:[],
      valueDialog:false,
      valueParam:{
        hour:undefined,
        minute:undefined,
        second:undefined,
        symbol:undefined,
      },
      rowIndex:undefined,
      headerIndex:undefined,
      measurementTableData:[],
      resultTypeMap: {
        'success': 'success',
        'warn': 'warning',
        'error': 'danger'
      },
      lotId:undefined,
      selectTableData:{},
      rule:{
        symbol: [
          { required: true, message: this.$t('messages.current_required'), trigger: 'blur' }
        ],
        hour: [
          { required: true, message: this.$t('messages.current_required'), trigger: 'blur' },
          { type: 'number', min: 0, max: 359, message: this.$t('messages.measurementInputText_i18'), trigger: 'blur' }
        ],
        minute: [
          { required: true, message: this.$t('messages.current_required'), trigger: 'blur' },
          { type: 'number', min: 0, max: 59, message: this.$t('messages.measurementInputText1_i18'), trigger: 'blur' }
        ],
        second: [
          { required: true, message: this.$t('messages.current_required'), trigger: 'blur' },
          { type: 'number', min: 0, max: 59, message: this.$t('messages.measurementInputText2_i18'), trigger: 'blur' }
        ]
      },
      measureDataImportList: [],
      multipleSelection: [],
      exponentialList: [],
    };
  },
  computed: {
    visibleDialog: {
      get() {
        return this.visible;
      },
      set(value) {
        this.$emit('update:visible', value);
      }
    },
    // 计算动态表头
    dynamicHeaders() {
      if (this.measurementTableData.length === 0) return []
      return this.measurementTableData[0].paramList
    },
    uploadUrl() {
      return import.meta.env.VITE_BASE_API + 'BizStationController/importMeasureData?id=' + this.lotInfo.id;
    },
    showMeasureDataImport() {
      const mathced = this.measureDataImportList.find(item => item.name == this.lotInfo.routerxProcessConfig$code)
      if(mathced && this.type == 1) return true
      else return false
    },
    newShowMeasureDataImport() {
      const mathced = this.measureDataImportList.find(item => item.name == this.lotInfo.routerxProcessConfig$code)
      if(mathced && !mathced.description.includes('import') && this.type == 1) return true
      else return false
    },
    lotIds() {
      return this.multipleSelection.map(item => item.id)
    },
    maxNum() {
      const mathced = this.measureDataImportList.find(item => item.name == this.lotInfo.routerxProcessConfig$code)
      return Number(mathced?.valueType || 0)
    },
    exponentialNumber() {
      if(this.exponentialList.length === 0) return undefined
      return Number(this.exponentialList[0].value) || undefined
    }
  },
  mounted(){
    getSelecteDatas('measureDataImport', this.measureDataImportList)
    getSelecteDatas('exponential', this.exponentialList)
    this.init()
  },
  methods: {
    // 处理表格选择变化
    configValue(){
      this.$refs.valueParam.validate(valid => {
        if (valid) {
          const { symbol, hour, minute, second } = this.valueParam
          const value =  hour + minute / 60 + second / 60 / 60
          this.measurementTableData[this.rowIndex].paramList[this.headerIndex].value = (symbol === '+' ? '' : '-') + value.toFixed(3)
          this.checkValue(this.rowIndex, this.headerIndex)
          this.valueParam = {
            hour: undefined,
            minute: undefined,
            second: undefined,
            symbol: undefined
          }
          this.valueDialog = false
        }
        else {
          const el = document.querySelectorAll('.el-form-item.is-error')?.[0];
          el && el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      })
    },
    //获取状态
    getStatus(){
      this.dynamicHeaders.forEach((header, index) => {
        this.measurementTableData.forEach((row, rowIndex) => {
          this.checkValue(rowIndex, index)
        })
      })
    },
    configForm(){
      let list = []
      const keys = Object.keys(this.selectTableData)
      if(keys.length === 0){
        list = this.measurementTableData
      }else{
        if(!keys.includes(this.lotId + '')){
          list = this.measurementTableData
        }
        for(const key in this.selectTableData){
          if(key == this.lotId){
            list = list.concat(this.measurementTableData)
          }else{
            list = list.concat(this.selectTableData[key])
          }
        }
      }
      currencyApi.currencyPost('BizStationController/saveRawProcessMeasureParam',list).then(res=>{
        this.$message.success(this.$t('messages.sys_$message_success_save'))
        this.visibleDialog = false
        this.$emit('fetchData')
      })
    },
    init(){
      currencyApi.currencyPost('BizLotController/subLot/list',{"parentId":this.lotInfo['routerxLot$id'],"ids":this.lotInfo.subLotIds,['status']:50}).then(res=>{
        res.data.forEach(item => {
          item.lotId = this.lotInfo.routerxLot$currentLotCode
          item.routeId = this.lotInfo.routerxLot$id
          item.eapId = this.lotInfo.equipmentId
          item.selctTableList=[]
          item.cnt = item.waferStatistics.cnt
          item.ngCnt = item.waferStatistics.ngCnt
        })
        this.tableData = res.data
      })
      this.saveFromData.lotId = this.lotInfo.routerxLot$currentLotCode
      this.saveFromData.productId = this.lotInfo.routerxLot$productId
      this.saveFromData.productCode = this.lotInfo.productCode
      this.saveFromData.productName = this.lotInfo.productName
    },
    //行点击
    rowClick(row){
      if(this.lotId){
          this.selectTableData[this.lotId] = this.measurementTableData
        }
        this.lotId = row.id
        const tableList = this.selectTableData[row.id]
        if(tableList && tableList.length > 0){
          this.measurementTableData = tableList
          return
        }
        const param = {
          lotId:this.lotInfo.id,
          processCode : this.lotInfo.routerxProcessConfig$code,
          type : this.type,
          routeId : this.lotInfo.routerxRouterConfig$id,
          eqpId:this.lotInfo.equipmentId,
          lotCode:this.lotInfo.routerxLot$currentLotCode,
          productId : this.lotInfo.routerxLot$productId,
          subLotId:row.lotCode.code,
          carrierId:row.carrierCode,
          wafers:row.wafers || []
        }
        // execute('GroovyActionlet_waferMeasureParam','1.3.0',param).then(res => {
        //   this.measurementTableData = res.data
        // })
      currencyApi.currencyPost('BizStationController/getLotParam',param).then(res=>{
        this.measurementTableData = res.data.map(item => {
          return {
            ...item,
            processId:this.lotInfo.routerxProcessConfig$Id,
            processCode:this.lotInfo.routerxProcessConfig$code,
            processName:this.lotInfo.routerxProcessConfig$name,
            lotId:this.lotInfo.routerxLot$currentLotCode,
            eqpId:this.lotInfo.equipmentId,
            eqpCode:this.lotInfo.equipmentCode,
          }
        })
        this.$nextTick(()=>{
          this.getStatus()
        })
      })
    },
    // checkValue(tableIndex, headerIndex) {
    //   let result = "success"
    //   const { value, minValue, maxValue, dataTypeName } = this.measurementTableData[tableIndex].paramList[headerIndex]
    //   if(Number(value) > Number(maxValue) || Number(value) < Number(minValue))
    //     result = "error"
    //   if(value != undefined && dataTypeName == 'int' && (!Number.isInteger(Number(value)) || value[0] == '.' || value[value.length -1] == '.')) {
    //     this.measurementTableData[tableIndex].paramList[headerIndex].value = null
    //     result = ""
    //     this.$message.warning(`${this.$t('messages.measurementInputText3_i18')}${dataTypeName}，${this.$t('messages.measurementInputText4_i18')}`)
    //   }
    //   if(value != undefined && (dataTypeName == 'float' || dataTypeName == 'double') && (isNaN(Number(value)) || value[0] == '.' || value[value.length -1] == '.')) {
    //     this.measurementTableData[tableIndex].paramList[headerIndex].value = null
    //     result = ""
    //     this.$message.warning(`${this.$t('messages.measurementInputText3_i18')}${dataTypeName}，${this.$t('messages.measurementInputText5_i18')}`)
    //   }
    //   if(this.measurementTableData[tableIndex].paramList[headerIndex].value && (this.measurementTableData[tableIndex].paramList[headerIndex].value >= 10000 || this.measurementTableData[tableIndex].paramList[headerIndex].value <= -10000)){
    //     this.measurementTableData[tableIndex].paramList[headerIndex].tooltip = Number(this.measurementTableData[tableIndex].paramList[headerIndex].value).toPrecision(this.exponentialNumber)
    //     this.measurementTableData[tableIndex].paramList[headerIndex].showTooltip = true
    //   }else{
    //     this.measurementTableData[tableIndex].paramList[headerIndex].tooltip = undefined
    //     this.measurementTableData[tableIndex].paramList[headerIndex].showTooltip = false
    //   }
    //   this.measurementTableData[tableIndex].paramList[headerIndex].result = result
    // },
    checkValue(tableIndex, headerIndex) {
      let result = "success"
      const { value, minValue, maxValue, dataTypeName } = this.measurementTableData[tableIndex].paramList[headerIndex]
      if(value){
        let minBol = false
        let maxBol = false
        if((minValue || minValue === 0)){
          minBol = Number(value) < Number(minValue)
        }
        if((maxValue || maxValue === 0)){
          maxBol = Number(value) > Number(maxValue)
        }
        if(minBol || maxBol)
          result = "error"
      }else{
        result = '-'
      }
      if(value != undefined && dataTypeName == 'int' && (!Number.isInteger(Number(value)) || value[0] == '.' || value[value.length -1] == '.')) {
        this.measurementTableData[tableIndex].paramList[headerIndex].value = null
        result = "-"
        this.$message.warning(`${this.$t('messages.measurementInputText3_i18')}${dataTypeName}，${this.$t('messages.measurementInputText4_i18')}`)
      }
      if(value != undefined && (dataTypeName == 'float' || dataTypeName == 'double') && (isNaN(Number(value)) || value[0] == '.' || value[value.length -1] == '.')) {
        this.measurementTableData[tableIndex].paramList[headerIndex].value = null
        result = "-"
        this.$message.warning(`${this.$t('messages.measurementInputText3_i18')}${dataTypeName}，${this.$t('messages.measurementInputText5_i18')}`)
      }
      if(this.measurementTableData[tableIndex].paramList[headerIndex].value && this.measurementTableData[tableIndex].paramList[headerIndex].value >= 10000){
        this.measurementTableData[tableIndex].paramList[headerIndex].tooltip = Number(this.measurementTableData[tableIndex].paramList[headerIndex].value).toPrecision(this.exponentialNumber)
        this.measurementTableData[tableIndex].paramList[headerIndex].showTooltip = true
      }else{
        this.measurementTableData[tableIndex].paramList[headerIndex].tooltip = undefined
        this.measurementTableData[tableIndex].paramList[headerIndex].showTooltip = false
      }
      this.measurementTableData[tableIndex].paramList[headerIndex].result = result
    },
    handleKeyup(e, x, y) {
      if (e.keyCode === 39) {
        let dom = document.getElementById(`input-${x + 1}-${y}`);
        dom && dom.focus();
      }
      if (e.keyCode === 37) {
        let dom = document.getElementById(`input-${x - 1}-${y}`);
        dom && dom.focus();
      }
      if (e.keyCode === 38) {
        let dom = document.getElementById(`input-${x}-${y - 1}`);
        dom && dom.focus();
      }
      if (e.keyCode === 40) {
        let dom = document.getElementById(`input-${x}-${y + 1}`);
        dom && dom.focus();
      }
    },
    fetchMeasurementData() {
      this.selectTableData = {}
      if(!this.lotId) {
        this.measurementTableData = []
        return
      }
      const row = this.tableData.find(item => item.id == this.lotId)
      const param = {
        lotId:this.lotInfo.id,
        processCode : this.lotInfo.routerxProcessConfig$code,
        type : this.type,
        routeId : this.lotInfo.routerxRouterConfig$id,
        eqpId:this.lotInfo.equipmentId,
        lotCode:this.lotInfo.routerxLot$currentLotCode,
        productId : this.lotInfo.routerxLot$productId,
        subLotId:row.lotCode.code,
        carrierId:row.carrierCode,
        wafers:row.wafers || []
      }
      currencyApi.currencyPost('BizStationController/getLotParam',param).then(res=>{
        this.measurementTableData = res.data.map(item => {
          return {
            ...item,
            processId:this.lotInfo.routerxProcessConfig$Id,
            processCode:this.lotInfo.routerxProcessConfig$code,
            processName:this.lotInfo.routerxProcessConfig$name,
            lotId:this.lotInfo.routerxLot$currentLotCode,
            eqpId:this.lotInfo.equipmentId,
            eqpCode:this.lotInfo.equipmentCode,
          }
        })
        this.selectTableData[this.lotId] = this.measurementTableData
        this.$nextTick(()=>{
          this.getStatus()
        })
      })
    },
    handleSelectionChange(val) {
      if(val.length > this.maxNum) {
        return this.$refs.tableRef.toggleRowSelection(val[val.length - 1], false); 
      }
      this.multipleSelection = val
    },
  },
};
</script>

<style lang="scss" scoped>
  :deep(.error-input) {
    input {
      color: red !important;
      border-color: red !important;
    }
  }
.measurement-input {
  .batch-border {
    min-width: 100%;
    border: 1px solid #333;       /* 粗边框 */
    border-radius: 8px;           /* 圆角 */
    position: relative;
  }

  legend {
    font-weight: bold;
    padding: 0 10px;
    font-size: 20px;
    color: #444;
  }
}

.batch-btn {
  width: 100%;
  text-align: right;
  margin: 10px 0px;
}
</style>
