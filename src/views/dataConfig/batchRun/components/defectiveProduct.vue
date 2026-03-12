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
            <el-col :span="24">
              <el-table
                  :data="tableDataOne"
                  auto-fit-column
                  border
                  stripe
                  fit
                  height="200px"
                  style="width: 100%;"
                  highlight-current-row>
                  <el-table-column type="index" width="60"/>
                  <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="100"/>
                  <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="lotCode.code" min-width="180"/>
                  <el-table-column :label="$t('messages.TotalNumberFilms_i18')" prop="cnt" width="140"/>
                  <el-table-column :label="$t('messages.NumberDefectiveProduct_i18')" prop="ngCnt" width="100"/>
                  <el-table-column prop="holdStatus" :label="$t('messages.BatchStatus_i18')" min-width="100px">
                    <template #default="{row}">
                      {{ lotStatusMap.find(item => item.value === row.holdStatus)?.name }}
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('messages.routerType_i18')" prop="currentRoute.name" width="120"/>
                  <el-table-column :label="$t('messages.PathVersion_i18')" prop="currentRoute.version" width="140"/>
              </el-table>
            </el-col>
          </fieldset>
          <fieldset class="batch-border">
            <legend >{{ $t('messages.DefectiveProductInfoInput_i18') }}</legend>
            <div class="container">
              <div class="leftContainer">
                <div class="leftTableOneContain">
                  <div class="headerContain">
                    <div>{{$t('messages.BasketList_i18')}}</div>
                    <el-button type="primary" link @click="addBasket">
                      <el-icon><Plus></Plus></el-icon>
                    </el-button>
                  </div>
                  <el-table
                    :data="tableDataOne"
                    @row-click="sourceTableRowClick"
                    highlight-current-row
                    :row-class-name="tableRowClassName"
                    max-height="300">
                    <el-table-column prop="carrierCode" :label="$t('messages.CradleID_i18')" min-width="120" />
                    <el-table-column prop="lotCode.code" :label="$t('messages.SubBatchNo_i18')" min-width="180" />
                    <el-table-column prop="okCnt" :formatter="calcQualifiedCoutn" :label="$t('messages.QualityProduct_i18')" min-width="80"/>
                    <el-table-column prop="ngCnt" :formatter="calcUnqualifiedCoutn" :label="$t('messages.defectiveProduct_i18')" min-width="100"/>
                  </el-table>
                </div>
                <div class="leftTableTwoContain">
                  <div class="headerContain" style="justify-content: flex-end;">
                    <div>
                      <el-button type="primary" :disabled="tableDataTwo.length === 0 || tableDataTwo.filter(item => item.waferCode)?.length === 25" link @click="addLossWafer"><el-icon><Plus></Plus></el-icon></el-button>
                      <el-button type="primary" :disabled="sourceSelectedData.length === 0" @click="setGood">{{$t('messages.BatchGood_i18')}}</el-button>
                    </div>
                  </div>
                  <el-table
                    ref="tableDataTwoRef"
                    :data="tableDataTwo"
                    @selection-change="selectionChange"
                    max-height="300">
                    <el-table-column type="selection" width="55" :selectable="tableTwoCheckBoxInit" fixed/>
                    <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" width="100" />
                    <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="220" />
                    <el-table-column prop="level" :label="$t('messages.Type_i18')" width="120">
                      <template #default="scope">
                        <el-select
                          size="small"
                          v-model="scope.row.level"
                          :disabled="!Boolean(scope.row.waferCode)"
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
                  </el-table>
                </div>
              </div>
            </div>
          </fieldset>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configForm()">
          {{$t('messages.common_confirm')}}
        </el-button>
      </div>
    </template>
    <el-dialog v-model="dialogVisible" :title="$t('messages.LostWafer_i18')" width="800">
      <el-form :model="seachForm" label-width="auto" inline>
        <el-form-item :label="$t('messages.WaferID_i18')" prop="ngCode">
          <el-input v-model="seachForm.waferCode" style="width: 140px;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.SourceSublotID_i18')" prop="ngCode">
          <el-input v-model="seachForm.childLotCode" style="width: 140px;"/>
        </el-form-item>
        <el-form-item class="form-seach-button">
          <el-button type="primary" @click="fatchLossList">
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
      </el-form>
      <el-table
          :data="waferList"
          auto-fit-column
          border
          stripe
          fit
          height="540"
          style="width: 100%;"
          @selection-change="lossSelectionChange"
          highlight-current-row>
          <el-table-column type="index" width="55"/>
          <el-table-column type="selection" width="55"/>
          <el-table-column :label="$t('messages.WaferID_i18')" prop="waferCode" min-width="100"/>
          <el-table-column :label="$t('messages.SourceSublotID_i18')" prop="lotCode" min-width="120"/>
          <el-table-column :label="$t('messages.SourceSlotNoNo_i18')" prop="parentLotCode" width="140"/>
          <el-table-column :label="$t('messages.modelConfig$CarrierChangeLog$cc_semi_mvp$carrier_change_log$carrier_code')" prop="carrierCode" width="100"/>
      </el-table>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="primary" :disabled="selectLossWafer.length === 0" @click="setWafer"> {{$t('messages.common_confirm')}} </el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog v-model="addCarrierDialogVisible" :title="$t('messages.CarrierID_i18')" append-to-body width="500" :before-close="handleClose">
      <el-form  label-width="auto" style="max-width: 600px">
        <el-form-item :title="$t('messages.BasketCode_i18')">
          <el-input v-model="carrierCode"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="addCarrierDialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="primary" @click="addCarrier"> {{ $t('messages.common_confirm') }} </el-button>
        </div>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import StationComponent from './stationComponent'
 import { getSelecteDatas } from '@/utils/select' //字典接口
export default {
  name: "DefectiveProduct",
  components:{
    StationComponent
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
    },
    lotStatusMap:{
      type:Array,
      default:()=>{return []}
    },
  },
  data() {
    return {
      saveFromData:{},
      seachForm:{},
      tableDataOne:[],
      tableDataTwo:[],
      waferList:[],
      selectLossWafer:[],
      carrierCode:undefined,
      sourceSelectedData:[],
      sortLevelMap:[],
      dialogVisible: false,
      addCarrierDialogVisible: false,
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
    newSortLevelMap(){
      const list = JSON.parse(JSON.stringify(this.sortLevelMap))
      list.forEach(element => {
        if(this.type === 1 && element.value == 1){
          element.disabled = true
        }
        if(this.type === 2 && element.value != 1){
          element.disabled = true
        }
      });
      return list
    }
  },
  mounted(){
    this.init()
    getSelecteDatas('sortLevel',this.sortLevelMap)
  },
  methods: {
    configForm(){
      let list = []
      this.tableDataOne.forEach(element => { 
        const newWafers = element.wafers.filter(item => item.waferCode)
        list = list.concat(newWafers)
        // list = list.concat(element.wafers)
      });
      currencyApi.currencyPost(`/BizLotController/rejectCancel`,{wafers:list,lotId:this.lotInfo['routerxLot$id']}).then(res=>{
        this.$message.success(this.$t('messages.sys_$message_success_save'))
        this.visibleDialog = false
        this.$emit('fetchData')
      })
    },
    init(){
      currencyApi.currencyPost('BizLotController/subLot/list',{"parentId":this.lotInfo['routerxLot$id'],"ids":this.lotInfo.subLotIds}).then(res=>{
        (res.data || []).forEach(item => {
          item.lotId = this.lotInfo.routerxLot$currentLotCode
          item.selctTableList=[]
          item.cnt = item.waferStatistics.cnt
          item.ngCnt = item.waferStatistics.ngCnt
        })
        this.tableDataOne = res.data
      })
      this.saveFromData.lotId = this.lotInfo.routerxLot$currentLotCode
      this.saveFromData.productId = this.lotInfo.routerxLot$productId
      this.saveFromData.productCode = this.lotInfo.productCode
      this.saveFromData.productName = this.lotInfo.productName
    },
    //设置新的wafer
    setWafer(){
      //如果选择的片子已经存在到其他片篮中，则清空上次添加的数据
      const seleteWaferCodeList = this.selectLossWafer.map(item => item.waferCode)
      this.tableDataOne.forEach(element => {
        element.wafers.forEach((item,i) => {
          if (seleteWaferCodeList.includes(item.waferCode)) {
            element.wafers[i] = {
              slotNo: item.slotNo
            }
          }
        })
      });
      // 找到所有waferCode为空的位置
      const emptySlots = [];
      for (let i = 0; i < this.tableDataTwo.length; i++) {
        if (!this.tableDataTwo[i].waferCode) {
          emptySlots.push(i);
        }
      }
      // 检查是否有足够的空位
      if (emptySlots.length < this.selectLossWafer.length) {
        this.$message.warning(this.$t('messages.NotEnoughEmptySlots_i18'));
        return;
      }
      const copySselectLossWafer = JSON.parse(JSON.stringify(this.selectLossWafer))
      emptySlots.forEach(i => {
        if(copySselectLossWafer.length > 0){
          const wafer = copySselectLossWafer.shift();
          const {parentLotCode,lotCode} = wafer
          wafer.level = 1
          wafer.carrierCode = this.sourceBasket.carrierCode
          wafer.lotCode = parentLotCode
          wafer.subLotCode = lotCode
          wafer.newChange = true
          wafer.lotId = this.lotInfo['routerxLot$id']
          wafer.subLotId = this.sourceBasket.lotCode?.lotId
          wafer.slotNo = i + 1
          this.sourceBasket.wafers[i] = wafer
        }
      });
      this.dialogVisible = false;
    },
    //选中wafer列表
    lossSelectionChange(val){
      this.selectLossWafer = val || []
    },
    //增加选中loss
    addLossWafer(){
      this.dialogVisible = true
      this.seachForm = {}
      this.fatchLossList()
    },
    //获取可选择wafer列表
    fatchLossList(){
      currencyApi.currencyGet('OperationLotWaferNg/getLossWafersInProcess',{parentLotCode:this.saveFromData.lotId,processCode:this.lotInfo.routerxProcessConfig$code,...this.seachForm}).then(res=>{
        this.waferList = res.data
      })
    },
    resetData(){
      this.seachForm = {}
      this.fatchLossList()
    },
    //批量设置合格
    setGood(){
      this.sourceSelectedData.forEach(element => {
        if(element.level != 1){
          element.level = 1
          element.newChange = true
          element.ngCode = ''
        }
      });
      this.sourceSelectedData = []
      this.$refs.tableDataTwoRef.clearSelection();
    },
    changeLevel(e, row) {
      row.ngCode = ''
      row.newChange = true
    },
    //唤醒增加片篮弹框
    addBasket(){
      this.addCarrierDialogVisible = true
      this.carrierCode = ''
      this.carrierCode = undefined
    },
    //验证片篮是否可用
    addCarrier(){
      const data = this.tableDataOne.find(item => item.carrierCode === this.carrierCode)
      if(data)return this.$message.warning(this.$t('messages.DefectiveProductInputText4_i18'))
      if(!this.carrierCode)return this.$message.warning(this.$t('messages.CreateLocalLotRule5_i18'))
      currencyApi.currencyPost('GeneralController/selectPage?rows=10&page=1&pageKey=e9d19481',{'subStatus.EQ': 0,'status.EQ':2,'code.EQ':this.carrierCode}).then(res=>{
        if(!res.data || res.data.length == 0)return this.$message.warning(this.$t('messages.BasketNotAvailable_i18'))
        this.tableDataOne.push({
          carrierCode: this.carrierCode,
          wafers:[]
        })
        this.addCarrierDialogVisible = false
      })
    },
    //判断是否可以勾选
    tableTwoCheckBoxInit(row, index) {
      if (!row.waferCode) {
        return false
      }
      return true
    },
    //选中表格列
    selectionChange(val) {
      this.sourceSelectedData = val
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
    tableRowClassName({ row, rowIndex }) {
      if (row.wafers?.length > 0 && (row.wafers || []).every((item) => !item.waferCode)) {
        return 'empty-row'
      }
      return ''
    },
    // 源数据表格点击事件
    sourceTableRowClick(row, column, event) {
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
          if (temp.level && temp.level != '1' && !temp.handle) temp.disabled = true
          temp.handle = true
          if(!temp.level && temp.waferCode) temp.level = 1
          this.tableDataTwo[i - 1] = JSON.parse(JSON.stringify(temp))
        } else {
          this.tableDataTwo[i - 1] = {
            slotNo: slotNo,
            level: '',
            waferCode: '',
            ngCode: '',
          }
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.measurement-input {
  .batch-border {
    width: 100%;
    border: 1px solid #333;       /* 粗边框 */
    border-radius: 8px;           /* 圆角 */
    position: relative;
    .container {
      .headerContain {
        justify-content: space-between;
        height: 50px;
        display: flex;
        column-gap: 10px;
        align-items: center;
        flex-wrap: wrap;
        margin: 10px 0;
      }
      .leftContainer {
        display: flex;
        flex-direction: row;
        flex-wrap: wrap;
        width: 100%;
        .leftTableOneContain {
          width: calc(50% - 10px);
          margin-right: 10px;
        }
        .leftTableTwoContain {
          width: 50%;
        }
      }
    }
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
